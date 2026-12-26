"""Inspect the two pinned SmolLM2 files. See docs/DATA-SOURCES.md for the byte ranges.
All input is local. No model code is imported or executed.
"""
from collections import Counter
import json
from math import prod
from pathlib import Path
import struct
import sys


def directory(file):
    """The little-endian v3 directory used by the linked GGUF."""
    def read(fmt):
        return struct.unpack("<" + fmt, file.read(struct.calcsize("<" + fmt)))[0]

    def string():
        return file.read(read("Q")).decode("utf-8")

    def value(kind):
        if kind == 8:
            return string()
        if kind == 9:
            elem = read("I")
            for _ in range(read("Q")):
                value(elem)
            return None
        return read("B b H h I i f ? - - Q q d".split()[kind])

    assert file.read(4) == b"GGUF" and read("I") == 3
    count, pairs = read("Q"), read("Q")
    meta = {}
    for _ in range(pairs):
        key = string()
        meta[key] = value(read("I"))
    tensors = {}
    for _ in range(count):
        name = string()
        dimensions = [read("Q") for _ in range(read("I"))]
        tensors[name] = (dimensions[::-1], read("I"), read("Q"))
    alignment = meta.get("general.alignment", 32)
    return meta, tensors, file.tell() + (-file.tell()) % alignment


def inspect(gguf, header, row, check=None):
    with open(header, "rb") as f:
        size, = struct.unpack("<Q", f.read(8))
        st = json.loads(f.read(size))
    st.pop("__metadata__", None)
    print("Safetensors data starts at", 8 + size, "bytes")
    print("Tensors", len(st), "weights", sum(prod(v["shape"]) for v in st.values()))
    for name in sorted(st, key=lambda n: st[n]["data_offsets"][0]):
        if not name.startswith("model.layers.") or name.startswith("model.layers.0."):
            print(name, st[name])
    with open(gguf, "rb") as f:
        meta, tensors, start = directory(f)
        print("GGUF data starts at", start, "bytes")
        print("Tensors", len(tensors), "types", Counter(v[1] for v in tensors.values()))
        print("Weights by type", {k: sum(prod(d) for d,t,_ in tensors.values() if t == k)
                                  for k in sorted({v[1] for v in tensors.values()})})
        print("GGUF model settings", {k: v for k,v in meta.items() if k.startswith("llama.")})
        for name, info in sorted(tensors.items(), key=lambda p:p[1][2]):
            if not name.startswith("blk.") or name.startswith("blk.0."):
                print(name, info)
        if check:
            # Compare every computed address with the actual checkpoint tables.
            entries = json.loads(Path(check).read_text())
            types = {0: "F32", 2: "Q4_0", 3: "Q4_1", 8: "Q8_0"}
            assert {r["name"] for r in entries["gguf"]} == tensors.keys()
            assert {r["name"] for r in entries["safetensors"]} == st.keys()
            for kind, records in entries.items():
                for r in records:
                    name = r["name"]
                    if kind == "gguf":
                        shape, dtype, offset = tensors[name]
                        assert r["type"] == types[dtype] and r["offset"] == start + offset, name
                    else:
                        shape = st[name]["shape"]
                        offset, end = st[name]["data_offsets"]
                        assert r["type"] == st[name]["dtype"] and r["offset"] == 8 + size + offset, name
                        assert r["bytes"] == end - offset, name
                    assert [r["rows"], r["cols"]] == ([1] + shape if len(shape) == 1 else shape), name
                print("Verified", len(records), "tensors in", kind)
        data, kind, offset = tensors["blk.0.attn_q.weight"]
        assert kind == 2 and data == [576, 576]
        # The first row is unchanged by the rotary head interleaving permutation.
        f.seek(start + offset)
        print("Q4_0 query row at", f.tell())
        for _ in range(2):
            block = f.read(18)
            scale, = struct.unpack("<e", block[:2])
            print(block.hex(), "scale", scale)
            print("decoded", [scale * (((x >> shift) & 15) - 8)
                              for shift in (0, 4) for x in block[2:]])
    sample = Path(row).read_bytes()
    assert len(sample) == 128
    print("Original BF16 query row", sample.hex())
    print([struct.unpack("<f", b"\x00\x00" + word)[0] for word, in struct.iter_unpack("2s", sample)])


if __name__ == "__main__":
    inspect(*sys.argv[1:])
