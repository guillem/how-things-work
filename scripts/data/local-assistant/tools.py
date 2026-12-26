"""Record actual requests and responses around the browser lesson's calculator."""
import argparse
import subprocess
from common import write
from pathlib import Path
import json
import mlx.core as mx
from mlx_lm.generate import generate_step
from assistant import assistant

TOOL = {"type": "function", "function": {
    "name": "cache_size",
    "description": "Calculate the SmolLM2 135M FP16 KV cache size in MiB for one sequence.",
    "parameters": {"type": "object", "properties": {
        "slots": {"type": "integer", "minimum": 1, "maximum": 8192,
                  "description": "Number of context slots to reserve."}},
        "required": ["slots"], "additionalProperties": False}}}
SYSTEM = ("Use cache_size for KV cache questions. If slots are missing, ask how many. "
          "Once you have a result, answer briefly in MiB. Never guess a number.")


def turn(model, tok, chat, *, tools=(TOOL,), limit=96):
    text = tok.apply_chat_template(chat, tokenize=False, tools=list(tools) or None, add_generation_prompt=True)
    prompt = tok.encode(text, add_special_tokens=False)
    ids = []
    end = False
    for i, _ in generate_step(mx.array(prompt), model, max_tokens=limit):
        if i in tok.eos_token_ids:
            end = True
            break
        ids.append(i)
    return {"text": tok.decode(ids, skip_special_tokens=False), "ended": end,
            "input": len(prompt), "chosen": len(ids) + int(end)}


def calculate(text, expected):
    # Only the fixed driver is code. The completion is JSON data on stdin.
    driver = """
        import {readFileSync} from 'node:fs';
        import {calculate} from './src/routes/tool-calling/tool.ts';
        const {text,expected}=JSON.parse(readFileSync(0,'utf8'));
        console.log(JSON.stringify(calculate(text,expected)));
    """
    child = subprocess.run(["node", "--input-type=module", "-e", driver],
                           input=json.dumps(dict(text=text, expected=expected)),
                           cwd=Path(__file__).resolve().parents[3],
                           capture_output=True, text=True, check=True)
    return json.loads(child.stdout)


def main(snapshot, dest):
    model, tok = assistant(snapshot)
    rows = []
    for slots in [1024, 4096, 8192, None, 9600]:
        part = f" for {slots} slots" if slots is not None else ""
        question = f"How much FP16 KV cache does SmolLM2 135M need{part}?"
        chat = [{"role": "system", "content": SYSTEM}, {"role": "user", "content": question}]
        call = turn(model, tok, chat)
        assert call["ended"]
        result = calculate(call["text"], slots)
        row = dict(slots=slots, question=question, call=call, result=result)
        if "error" not in result:
            chat.append({"role": "assistant", "content": call["text"]})
            row["message"] = json.dumps(result)
            row["answer"] = turn(model, tok, chat + [
                {"role": "tool", "content": row["message"]}])
            if slots == 1024:
                row["failure"] = json.dumps({"error": "Calculator unavailable"})
                row["afterError"] = turn(model, tok, chat + [
                    {"role": "tool", "content": row["failure"]}])
        print(row, flush=True)
        rows.append(row)
    write(dest, {"system": SYSTEM, "tool": TOOL, "rows": rows})


if __name__ == "__main__":
    arg = argparse.ArgumentParser()
    arg.add_argument("snapshot", type=Path)
    arg.add_argument("dest", type=Path)
    opt = arg.parse_args()
    main(opt.snapshot, opt.dest)
