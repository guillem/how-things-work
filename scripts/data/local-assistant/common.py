"""Shared recipe for the local assistant recordings. Runs offline on a local snapshot."""
from __future__ import annotations

import hashlib
import json
from pathlib import Path

import mlx.core as mx
import mlx.nn as nn
from mlx.utils import tree_flatten
from mlx_lm import load
from mlx_lm.generate import generate_step
from mlx_lm.tuner.lora import LoRALinear

ROOT = Path(__file__).parent
PLAN = json.loads((ROOT / "questions.json").read_text())
LABELS = PLAN["labels"]
SEED = PLAN["seed"]
EPOCHS = (1, 2, 4, 8, 12)
RANK = 8
SCALE = 2.0
HASH = "5af571cbf074e6d21a03528d2330792e532ca608f24ac70a143f6b369968ab8c"


def digest(path):
    with open(path, "rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()


def write(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2, allow_nan=False) + "\n")


def reference(label):
    return label + " | " + LABELS[label]["tip"]


def questions(split):
    for label, rows in LABELS.items():
        for group in rows[split]:
            for question in group if isinstance(group, list) else [group]:
                yield question, label


def messages(question, style="instruction"):
    result = [] if style == "bare" else [{"role": "system", "content": PLAN["system"]}]
    if style == "examples":
        for name, row in LABELS.items():
            result.append({"role": "user", "content": row["train"][0][0]})
            result.append({"role": "assistant", "content": reference(name)})
    return result + [{"role": "user", "content": question}]


def encode(tok, chat):
    text = tok.apply_chat_template(chat, tokenize=False, add_generation_prompt=True)
    return tok.encode(text, add_special_tokens=False)


def example(tok, question, label):
    chat = messages(question)
    prompt = encode(tok, chat)
    reply = reference(label)
    target = tok.encode(reply, add_special_tokens=False) + [tok.eos_token_id]
    full = tok.apply_chat_template(chat + [{"role": "assistant", "content": reply}],
                                   tokenize=False, add_generation_prompt=False)
    assert prompt + target == tok.encode(full.rstrip("\n"), add_special_tokens=False)
    return prompt, target


def base(path, quantized=False):
    assert digest(path / "model.safetensors") == HASH
    model, tok = load(path)
    assert model.args.tie_word_embeddings and len(model.layers) == 30
    assert sum(x.size for _, x in tree_flatten(model.parameters())) == 134515008
    assert model.layers[0].self_attn.q_proj.weight.dtype == mx.bfloat16
    if quantized:
        nn.quantize(model, group_size=64, bits=4, mode="affine",
                    class_predicate=lambda name, module: isinstance(module, nn.Linear))
        mx.eval(model.parameters())
    model.freeze()
    return model, tok


def attach(model):
    mx.random.seed(SEED)
    for layer in model.layers:
        attn = layer.self_attn
        for key in ["q_proj", "v_proj"]:
            adapter = LoRALinear.from_base(getattr(attn, key), r=RANK, scale=SCALE)
            setattr(attn, key, adapter)
    mx.eval(model.parameters())
    trainable = tree_flatten(model.trainable_parameters())
    assert len(trainable) == 120
    assert all(n.endswith(("lora_a", "lora_b")) and x.dtype == mx.float32
               for n, x in trainable)
    assert sum(x.size for _, x in trainable) == 460800


def restore(model, path):
    weights = mx.load(str(path))
    assert set(weights) == {n for n, _ in tree_flatten(model.trainable_parameters())}
    model.load_weights(list(weights.items()), strict=False)
    model.eval()
    mx.eval(model.parameters())


def complete(model, tok, chat, limit=32):
    prompt = encode(tok, chat)
    ids = []
    end = False
    for i, _ in generate_step(mx.array(prompt), model, max_tokens=limit):
        if i in tok.eos_token_ids:
            end = True
            break
        ids.append(i)
    return {"text": tok.decode(ids, skip_special_tokens=False),
            "ended": end, "input": len(prompt), "chosen": len(ids) + int(end)}


def batch(rows):
    # Right padding comes strictly after the last input. A causal decoder cannot see it.
    longest = max(len(p) + len(y) - 1 for p, y in rows)
    width = max(len(y) for _, y in rows)
    inputs, positions, targets = [], [], []
    for p, y in rows:
        seq = p + y[:-1]
        inputs.append(seq + [0] * (longest - len(seq)))
        # The last prompt position predicts the FIRST target. EOS is a real target.
        positions.append(list(range(len(p) - 1, len(seq))) + [0] * (width - len(y)))
        targets.append(y + [0] * (width - len(y)))
    mask = [[i < len(y) for i in range(width)] for _, y in rows]
    return tuple(map(mx.array, [inputs, positions, targets, mask]))


def token_losses(model, inputs, positions, targets, mask):
    # Same tied output projection as model(inputs), evaluated just at answer positions.
    hidden = model.model(inputs)
    selected = mx.take_along_axis(hidden, positions[:, :, None], axis=1)
    logits = model.model.embed_tokens.as_linear(selected).astype(mx.float32)
    return nn.losses.cross_entropy(logits, targets) * mask


def loss(model, inputs, positions, targets, mask):
    return mx.sum(token_losses(model, inputs, positions, targets, mask)) / mask.sum()
