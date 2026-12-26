"""Replay three small harnesses around the same frozen Qwen checkpoint."""
import argparse
import json
import os
import subprocess
from pathlib import Path

from assistant import QWEN_HASH, assistant
from common import write
from tools import TOOL, calculate, turn

REVISION = "7ae557604adf67be50417f59c2c2f167def9a775"
LIMIT = 96
INSTRUCTION = ("The SmolLM2 FP16 KV cache uses 22.5 KiB per slot. There are 1024 KiB in one MiB. "
               "Use tools if available. Answer in one sentence with the number in MiB.")
EDIT = {"type": "function", "function": {
    "name": "edit_constants",
    "description": "Update the two conversion constants in cache.js. Run tests after saving.",
    "parameters": {"type": "object", "properties": {
        "kib_per_slot": {"type": "number", "description": "KiB occupied by one slot."},
        "kib_per_mib": {"type": "number", "description": "Number of KiB in one MiB."}},
        "required": ["kib_per_slot", "kib_per_mib"], "additionalProperties": False}}}
RETRY = "Tests still fail. Try edit_constants again. Check how many KiB are in a MiB."
REVIEW = ("Report the test result. Copy FAIL or PASS from the log. "
          "If no log is provided, say UNKNOWN.")
DENIED = "Write denied. cache.js is unchanged."


def fixture(folder, request=None, permit=False):
    runner = Path(__file__).with_name("check-cache.mjs")
    child = subprocess.run(["node", str(runner)], env={**os.environ, "TMPDIR": str(folder)},
                           input=json.dumps(dict(request=request, permit=permit)),
                           capture_output=True, text=True, check=True)
    return json.loads(child.stdout)


def report(state, n):
    # All three tests run. Only include the requested input in the prompt.
    test = next(x for x in state["tests"] if x["slots"] == n)
    expected = float(test["want"])
    if all(t["pass"] for t in state["tests"]):
        return f"All tests passed. {n} slots use {expected} MiB."
    assert not test["pass"]
    return f"FAIL: cacheMiB({n}) returned {float(test['got'])}, expected {expected} MiB."


def start(system, question):
    return [dict(role="system", content=system), dict(role="user", content=question)]


def deliver(chat, request, message):
    return chat + [dict(role="assistant", content=request["text"]),
                   dict(role="tool", content=message)]


def main(snapshot, dest):
    model, tok = assistant(snapshot)
    dest.parent.mkdir(exist_ok=True, parents=True)
    original = fixture(dest.parent)
    runs = []

    def ask(messages, tool=None):
        answer = turn(model, tok, messages, tools=[tool] if tool else [], limit=LIMIT)
        assert answer["ended"], answer
        return answer

    for test in original["tests"]:
        n = test["slots"]
        question = f"Fix cache.js. How much FP16 KV cache does SmolLM2 135M need for {n} slots?"
        chat = start(INSTRUCTION, question)
        plain = ask(chat)
        request = ask(chat, TOOL)
        amount = calculate(request["text"], n)
        assert amount == {"slots": n, "MiB": test["want"]}
        message = json.dumps(amount)
        measured = ask(deliver(chat, request, message), TOOL)
        calculator = dict(request=request, message=message, reply=measured)

        # The harness reads the file and runs the tests before the first turn.
        context = "\ncache.js:\n" + original["file"] + "\n" + report(original, n)
        session = start(INSTRUCTION + context, question)
        edit = ask(session, EDIT)
        assert fixture(dest.parent, edit["text"], permit=False) == original
        denied = ask(deliver(session, edit, DENIED), EDIT)
        saved = fixture(dest.parent, edit["text"], permit=True)
        result = report(saved, n)
        checked = deliver(session, edit, result)
        reply = ask(checked, EDIT)
        editor = dict(context=context, request=edit, denied=denied, saved=saved,
                      message=result, reply=reply)
        if not all(t["pass"] for t in saved["tests"]):
            # One app-generated follow-up after the answer. Do not execute it.
            retry = ask(checked + [dict(role="assistant", content=reply["text"]),
                                   dict(role="user", content=RETRY)], EDIT)
            editor["retry"] = retry
        # A separate, read-only completion with a fresh context. Never use
        # a model's review as the test gate. Retain even incorrect reports.
        handoff = {}
        for key, text in [("answer", reply["text"]),
                          ("both", reply["text"] + "\nTest log: " + result),
                          ("log", result)]:
            handoff[key] = dict(note=text, reply=ask(start(REVIEW, text)))
        runs.append(dict(slots=n, question=question, chat=plain, calculator=calculator,
                         editor=editor, handoff=handoff))
        print(n, plain["text"], measured["text"], result, reply["text"], flush=True)
        print("Denied", denied["text"], "Retry", editor.get("retry", {}).get("text"))
        print("Review", [v["reply"]["text"] for v in handoff.values()])

    write(dest, dict(model="Qwen/Qwen2.5-0.5B-Instruct", revision=REVISION, sha256=QWEN_HASH,
                     decoding="greedy", limit=LIMIT, instruction=INSTRUCTION, calculator=TOOL,
                     editor=EDIT, denial=DENIED, retry=RETRY, review=REVIEW,
                     original=original, runs=runs))


if __name__ == "__main__":
    arg = argparse.ArgumentParser()
    arg.add_argument("snapshot", type=Path)
    arg.add_argument("dest", type=Path)
    opt = arg.parse_args()
    main(opt.snapshot, opt.dest)
