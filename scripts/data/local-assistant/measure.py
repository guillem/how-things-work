"""Measure warm inference and one optimizer update in separate MLX processes."""
import argparse
import gc
import json
import random
import subprocess
import sys
from pathlib import Path

import mlx.core as mx
import mlx.nn as nn
import mlx.optimizers as optim
from mlx.utils import tree_flatten

from common import (
    PLAN, SEED, attach, base, batch, complete, example, loss, messages,
    questions, restore, write,
)
from record import checkpoint


def size(tree):
    return sum(a.nbytes for _, a in tree_flatten(tree) if isinstance(a, mx.array))


def group(snapshot, proj):
    # First 64 inputs to the first output of the last layer's query projection.
    original = mx.load(str(snapshot / "model.safetensors"))
    raw = original["model.layers.29.self_attn.q_proj.weight"][0, :64].tolist()
    w = proj.weight[:1, :8]
    s = proj.scales[:1, :1].astype(mx.float32)
    b = proj.biases[:1, :1].astype(mx.float32)
    assert w.dtype == mx.uint32
    expanded = mx.dequantize(w, s, b, group_size=64, bits=4, mode="affine")
    words, scale, bias = w[0].tolist(), s.item(), b.item()
    for i, value in enumerate(expanded[0].tolist()):
        code = (words[i // 8] >> (4 * (i % 8))) & 15
        assert value == scale * code + bias
    return dict(raw=raw, words=words, scale=scale, bias=bias,
                expanded=expanded[0].tolist())


def inventory(model, four_bit):
    sizes = dict(codes=0, scales=0, offsets=0, unchanged=0)
    count = 0
    for name, a in tree_flatten(model.parameters()):
        field = "unchanged"
        if "_proj." in name:
            field = {"weight": "codes", "scales": "scales",
                     "biases": "offsets"}[name.split(".")[-1]]
            if field == "codes":
                count += 1
                assert a.dtype == (mx.uint32 if four_bit else mx.bfloat16)
            else:
                assert a.dtype == mx.bfloat16
        sizes[field] += a.nbytes
    assert count == 210 and sum(sizes.values()) == size(model.parameters())
    return sizes


def begin():
    mx.synchronize()
    gc.collect()
    mx.clear_cache()
    initial = mx.get_active_memory()
    mx.reset_peak_memory()
    return initial


def measure(snapshot, work, four_bit, count):
    model, tok = base(snapshot, four_bit)
    frozen = inventory(model, four_bit)
    attach(model)
    adapter = size(model.trainable_parameters())
    if not count:
        selected, info, _ = checkpoint(work / ("qadapter" if four_bit else "adapter"))
        restore(model, selected)
        chat = messages(PLAN["demo"])
        assert complete(model, tok, chat) == info["demo"]
        initial = begin()
        reply = complete(model, tok, chat)
        mx.synchronize()
        peak = mx.get_peak_memory()
        assert reply == info["demo"]
        return dict(frozen=frozen, adapter=adapter, initial=initial, peak=peak,
                    prompt=reply["input"], generated=reply["chosen"])

    # Use the first two real batches in shuffled order. The smaller case
    # takes just the first row of each. The first update populates AdamW's state.
    rows = list(questions("train"))
    random.Random(SEED).shuffle(rows)
    calc = nn.value_and_grad(model, loss)
    optimizer = optim.AdamW(learning_rate=0.0005, weight_decay=0.01)
    model.train()

    def update(data):
        value, grads = calc(model, *data)
        optimizer.update(model, grads)
        mx.eval(model.parameters(), optimizer.state, value, grads)
        return value, grads

    def inputs(offset):
        return batch([example(tok, q, k) for q, k in rows[offset:offset+count]])

    update(inputs(0))
    data = inputs(4)
    mx.eval(data)
    initial = begin()
    value, grads = update(data)
    mx.synchronize()
    peak = mx.get_peak_memory()
    assert mx.isfinite(value).item() and size(grads) == adapter
    # An illustration of the size of one activation array. Do this after
    # measuring. It is not a trace of everything retained by backpropagation.
    hidden = model.model.embed_tokens(data[0])
    assert hidden.dtype == mx.bfloat16
    return dict(peak=peak, initial=initial, gradients=size(grads),
                optimizer=size(optimizer.state), slots=data[0].shape[1],
                batch=count, hidden=hidden.nbytes)


def collect(snapshot, work, dest):
    result = {}
    for kind in ("original", "four"):
        values = {}
        for case, count in (("reply", 0), ("one", 1), ("four", 4)):
            cmd = [sys.executable, __file__, str(snapshot), str(work), str(dest),
                   "--case", kind, str(count)]
            samples = [json.loads(subprocess.check_output(cmd, text=True)) for _ in range(5)]
            peaks = [s.pop("peak") for s in samples]
            initial = [s.pop("initial") for s in samples]
            assert all(sample == samples[0] for sample in samples)
            values[case] = dict(samples[0], peaks=peaks, initial=initial)
        result[kind] = values
        print(kind, values, flush=True)
    model, _ = base(snapshot, True)
    result["group"] = group(snapshot, model.layers[-1].self_attn.q_proj)
    print("Scale", result["group"]["scale"], "offset", result["group"]["bias"])
    write(dest, result)


if __name__ == "__main__":
    arg = argparse.ArgumentParser()
    for key in ("snapshot", "work", "dest"):
        arg.add_argument(key, type=Path)
    arg.add_argument("--case", nargs=2)
    args = arg.parse_args()
    if args.case:
        mode, batch_size = args.case
        print(json.dumps(measure(args.snapshot, args.work, mode == "four", int(batch_size))))
    else:
        collect(args.snapshot, args.work, args.dest)
