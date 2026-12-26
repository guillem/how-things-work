"""Record the fixed examples for the two local chat lessons. Run with the pinned GGUF.

Uses a short-lived authenticated loopback llama-server, no remote inference. The
first argument must be a local file. Pipe stdout to a scratch file for comparison.
"""
import json
from pathlib import Path
import secrets
import socket
import subprocess
import sys
import time
from urllib import request, error

model = Path(sys.argv[1]).resolve(strict=True)
assert model.is_file()
key = secrets.token_urlsafe(24)
client = request.build_opener(request.ProxyHandler({}))
pieces = {1: "<|im_start|>", 2: "<|im_end|>"}
cue = "<|im_start|>assistant\n"


def fetch(endpoint, **body):
    headers = {"Content-Type": "application/json", "Authorization": "Bearer " + key}
    data = json.dumps(body).encode() if body else None
    req = request.Request(base + endpoint, data=data, headers=headers)
    with client.open(req, timeout=60) as res:
        return json.load(res)


def remember(token, text):
    if token not in (1, 2):
        assert pieces.setdefault(token, text) == text
    return token


def encode(text, special=True):
    result = fetch("tokenize", content=text, parse_special=special,
                   add_special=True, with_pieces=True)
    ids = [remember(t["id"], t["piece"]) for t in result["tokens"]]
    assert "".join(pieces[i] for i in ids) == text
    return ids


def run(prompt, messages=None, scores=False):
    ids = encode(prompt)
    reply = fetch("completion", prompt=prompt, n_predict=16, n_probs=3, return_tokens=True,
                  temperature=0, seed=42, cache_prompt=False, post_sampling_probs=False)
    assert reply["tokens_evaluated"] == len(ids)
    assert reply["stop_type"] in ("eos", "limit")
    sampled = reply["tokens"]
    entries = reply["completion_probabilities"]
    assert sampled == [remember(r["id"], r["token"]) for r in entries]
    assert reply["content"] == "".join(pieces[i] for i in sampled if i not in (1, 2))
    if messages is not None:
        chat = fetch("v1/chat/completions", messages=messages, temperature=0, seed=42,
                     max_tokens=16, cache_prompt=False)
        assert chat["choices"][0]["message"]["content"] == reply["content"]
        assert chat["usage"]["prompt_tokens"] == len(ids)
    trace = dict(prompt=ids, sampled=sampled, stop=reply["stop_type"])
    if scores:
        # Keep the three highest log probabilities before the greedy decision.
        trace["top"] = [[[remember(t["id"], t["token"]), round(t["logprob"], 6)]
                         for t in r["top_logprobs"]] for r in entries]
        assert [row[0][0] for row in trace["top"]] == sampled
    return trace


def user(text):
    return {"role": "user", "content": text}


def verify_runs(data):
    """Compare every output ceiling and warm-cache transition in the last lesson."""
    for country in ("france", "japan"):
        record = data[country]["chat"]
        for limit in range(1, 17):
            trial = fetch("completion", prompt=record["prompt"], n_predict=limit, seed=42,
                          temperature=0, cache_prompt=False, return_tokens=True)
            assert trial["tokens"] == record["sampled"][:limit]
            assert trial["stop_type"] == ("eos" if trial["tokens"][-1] == 2 else "limit")
    for country, reuse in (("france", 0), ("japan", 29), ("france", 29), ("france", 36)):
        record = data[country]["chat"]
        trial = fetch("completion", prompt=record["prompt"], n_predict=16, seed=42,
                      temperature=0, cache_prompt=reuse > 0, return_tokens=True)
        assert trial["tokens"] == record["sampled"]
        assert trial["timings"]["cache_n"] == reuse
        assert trial["timings"]["prompt_n"] == len(record["prompt"]) - reuse


def capture():
    data = {}
    for country in ("France", "Japan"):
        question = "What is the capital of " + country + "?"
        messages = [user(question)]
        brief = [{"role": "system", "content": "Answer briefly."}] + messages
        prompt = fetch("apply-template", messages=messages)["prompt"]
        assert prompt.endswith(cue)
        data[country.lower()] = {
            "raw": run(question),
            "chat": run(prompt, messages, scores=True),
            "brief": run(fetch("apply-template", messages=brief)["prompt"], brief),
            "noCue": run(prompt[:-len(cue)]),
            "literal": encode(prompt, special=False)
        }

    followup = user("And France?")
    previous = [user("What is the capital of Japan?"),
                {"role": "assistant", "content": "The capital of Japan is Tokyo."}]
    for name, messages in (("alone", [followup]), ("history", previous + [followup])):
        data[name] = run(fetch("apply-template", messages=messages)["prompt"], messages)
    if "--verify-runs" in sys.argv[2:]:
        verify_runs(data)
    print(json.dumps(dict(pieces=pieces, **data), ensure_ascii=False))


if __name__ == "__main__":
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        port = sock.getsockname()[1]
    base = f"http://127.0.0.1:{port}/"
    command = ["llama-server", "-m", str(model), "--offline", "--host", "127.0.0.1",
               "--port", str(port), "--api-key", key, "--no-ui", "--log-verbosity", "4",
               "--device", "none", "-ngl", "0", "-t", "4", "-c", "1024", "-np", "1",
               # Only reuse the last slot. Don't restore an older, better-matching prompt.
               "--cache-ram", "0"]
    with subprocess.Popen(command, stdout=sys.stderr) as server:
        try:
            for _ in range(300):
                if server.poll() is not None:
                    raise RuntimeError("The llama.cpp server exited before loading the model.")
                try:
                    if fetch("health")["status"] == "ok":
                        break
                except error.URLError:
                    time.sleep(.1)
            else:
                raise RuntimeError("The local model did not start.")
            capture()
        finally:
            server.terminate()
            try:
                server.wait(10)
            except subprocess.TimeoutExpired:
                server.kill()
