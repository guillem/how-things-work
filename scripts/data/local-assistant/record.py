"""Generate all comparisons after training. No hand-selected successes."""
import argparse
import json
import random
from pathlib import Path

import mlx.core as mx

from common import (
    LABELS, PLAN, SEED, attach, base, batch, complete, digest, example,
    messages, questions, reference, restore, token_losses, write,
)


def checkpoint(folder):
    log = json.loads((folder / "learning.json").read_text())
    pick = json.loads((folder / "selection.json").read_text())
    assert pick == min(log[1:], key=lambda row: row["dev"])
    saved = folder / f"epoch-{pick['epoch']}.safetensors"
    assert digest(saved) == pick["sha256"]
    return saved, pick, log


def tiles(layer):
    # The stored dense projection W is [out, in]. MLX applies x Wᵀ + 2 x A B.
    a, b = layer.lora_a, layer.lora_b
    w = layer.linear.weight.astype(mx.float32)
    return dict(a=a[:6].tolist(), b=b[:, :6].tolist(), w=w[:6, :6].T.tolist(),
                delta=(layer.scale * (a @ b))[:6, :6].tolist())


def example_losses(model, tok):
    records = []
    for label, item in LABELS.items():
        question = item["train"][0][0]
        p, y = example(tok, question, label)
        pieces = [tok.decode([i], skip_special_tokens=False) for i in y]
        assert "".join(pieces[:-1]) == reference(label)
        values = token_losses(model, *batch([(p, y)]))[0].tolist()
        records.append(dict(question=question, label=label, prompt=len(p), pieces=pieces,
                            loss=[round(v, 7) for v in values]))
    return records


def replay(model, tok, rows, style):
    return [complete(model, tok, messages(q, style)) for q, _ in rows]


def record(snapshot, work, dest):
    dest.mkdir(exist_ok=True, parents=True)
    full = checkpoint(work / "adapter")
    small = checkpoint(work / "qadapter")
    seen = [q for split in ("train", "dev", "test") for q, _ in questions(split)]
    assert len(seen) == len(set(seen)) == 105 and PLAN["demo"] not in seen
    test = list(questions("test"))
    random.Random(SEED).shuffle(test)
    rows = [(PLAN["demo"], "Memory")] + test
    assert len(rows) == 16

    model, tok = base(snapshot)
    model.eval()
    shots = messages(PLAN["demo"], "examples")[1:-1]
    methods = {style: replay(model, tok, rows, style)
               for style in ["bare", "instruction", "examples"]}
    assert methods["instruction"][0] == full[2][0]["demo"]
    write(dest / "prompts.json", {
        "system": PLAN["system"], "shots": [s["content"] for s in shots],
        "tips": {name: v["tip"] for name, v in LABELS.items()},
        "items": [dict(question=q, label=k, **{s: m[i] for s, m in methods.items()})
                  for i, (q, k) in enumerate(rows)],
    })

    before = example_losses(model, tok)
    attach(model)
    restore(model, full[0])
    after = example_losses(model, tok)
    tuned = replay(model, tok, rows, "instruction")
    assert tuned[0] == full[1]["demo"]
    write(dest / "tuning.json", {
        "epoch": full[1]["epoch"], "curve": full[2], "answers": tuned,
        "training": [dict(x, after=y["loss"]) for x, y in zip(before, after)],
    })
    last = model.layers[-1].self_attn
    write(dest / "factors.json", {
        "query": tiles(last.q_proj), "value": tiles(last.v_proj),
    })
    for block in model.layers:
        block.self_attn.q_proj.scale = block.self_attn.v_proj.scale = 0
    assert replay(model, tok, rows, "instruction") == methods["instruction"]
    print("All 16 outputs matched the unmodified model with adapter scale zero.")

    model, tok = base(snapshot, True)
    model.eval()
    original_four = replay(model, tok, rows, "instruction")
    attach(model)
    restore(model, small[0])
    tuned_four = replay(model, tok, rows, "instruction")
    assert original_four[0] == small[2][0]["demo"]
    assert tuned_four[0] == small[1]["demo"]
    write(dest / "four-bit.json", {
        "epoch": small[1]["epoch"], "curve": small[2],
        "before": original_four, "answers": tuned_four,
    })
    for i, (q, k) in enumerate(rows):
        print(i, k, q, "-->", methods["instruction"][i]["text"][:24],
              "->", tuned[i]["text"], "| 4-bit:", tuned_four[i]["text"][:12])


if __name__ == "__main__":
    arg = argparse.ArgumentParser()
    for name in ("snapshot", "work", "dest"):
        arg.add_argument(name, type=Path)
    args = arg.parse_args()
    record(args.snapshot, args.work, args.dest)
