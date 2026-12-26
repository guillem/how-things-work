"""Record the answer to one query with intact, incomplete or deliberately edited evidence."""
import argparse
import json
from pathlib import Path

from common import base, complete, write
from assistant import assistant

VALUE_FIRST = (
    "Answer with the number in MiB followed by the passage ID in brackets. "
    "Use only the supplied passages. If the answer in MiB is missing, say 'Not given'."
)

ID_FIRST = (
    "Find the passage that answers the question. Reply with its ID first, then the exact "
    "value in MiB. For example: [X3] 8 MiB. If no passage gives an answer in MiB, "
    "reply only 'Not given'."
)

def record(model, tok, system, passages, search):
    source = {p["id"]: p["text"] for p in json.loads(passages.read_text())}
    example = json.loads(search.read_text())[0]
    question = example["question"]
    top = sorted(example["scores"], key=lambda s: -s["similarity"])[:3]
    ranked = sorted(top, key=lambda s: -s["logit"])
    assert [s["id"] for s in ranked[:2]] == ["M1", "M2"]
    replies = {}
    for mode, ids in (("normal", ["M1", "M2"]), ("only", ["M1"]),
                      ("missing", ["M2"]), ("edited", ["M1", "M2"])):
        context = "\n".join(f"[{k}] {source[k]}" for k in ids)
        if mode == "edited":
            context = context.replace("22.5 MiB", "31.5 MiB")
        user = f"{context}\n\nQuestion: {question}"
        messages = [{"role": "system", "content": system}, {"role": "user", "content": user}]
        result = complete(model, tok, messages)
        print(mode, result, flush=True)
        replies[mode] = dict(context=context, **result)
    return dict(system=system, question=question, replies=replies)


if __name__ == "__main__":
    arg = argparse.ArgumentParser()
    for key in ("smol", "qwen", "passages", "search", "dest"):
        arg.add_argument(key, type=Path)
    opt = arg.parse_args()
    src = (opt.passages, opt.search)
    model, tok = base(opt.smol)
    model.eval()
    small = record(model, tok, VALUE_FIRST, *src)
    model, tok = assistant(opt.qwen)
    write(opt.dest, dict(small=small, value=record(model, tok, VALUE_FIRST, *src),
                         cite=record(model, tok, ID_FIRST, *src)))
