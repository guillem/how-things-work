"""Reproduce the two memory profiles using just the GGUF directories and Hub file sizes."""
import json
from pathlib import Path
import sys
from weights import directory


def profile(path, size):
    with open(path, "rb") as f:
        meta, tensors, start = directory(f)
    arch = meta["general.architecture"]

    def setting(key):
        return meta[arch + "." + key]

    layers = [0] * setting("block_count")
    starts = sorted((offset + start, name) for name, (_, _, offset) in tensors.items())
    starts.append((size, None))
    other = {}
    assert starts[0][0] == start
    for (offset, name), (end, _) in zip(starts, starts[1:]):
        assert end > offset
        if name.startswith("blk."):
            layers[int(name.split(".")[1])] += end - offset
        else:
            other[name] = end - offset
    width = setting("embedding_length") // setting("attention.head_count")
    assert start + sum(other.values()) + sum(layers) == size
    print(arch, "header", start, "bytes, outside layers", other)
    return dict(file=size, context=setting("context_length"), headWidth=width,
                kvHeads=setting("attention.head_count_kv"), layers=layers, header=start)


if __name__ == "__main__":
    smol, qwen, *check = sys.argv[1:]
    budgets = dict(smol=profile(smol, 91_893_088), qwen=profile(qwen, 4_683_074_240))
    print(json.dumps(budgets))
    if check:
        recorded = json.loads(Path(check[0]).read_text())
        for model, data in budgets.items():
            for name, value in data.items():
                assert value == recorded[model][name], (model, name)
            print(model, "matches on all", len(data["layers"]), "layers")
