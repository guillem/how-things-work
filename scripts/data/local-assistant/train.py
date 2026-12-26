"""Train two independent adapters. Checkpoint selection never evaluates test answers."""
import argparse
import random
from pathlib import Path

import mlx.core as mx
import mlx.nn as nn
import mlx.optimizers as optim
from mlx.utils import tree_flatten

from common import (
    EPOCHS, PLAN, SEED, attach, base, batch, complete, digest, example,
    loss, messages, questions, token_losses, write,
)


def average(model, data):
    total = count = 0
    for i in range(0, len(data), 4):
        b = batch(data[i:i + 4])
        total += mx.sum(token_losses(model, *b)).item()
        count += b[-1].sum().item()
    return total / count


def main(snapshot, out, four_bit):
    out.mkdir(exist_ok=True, parents=True)
    model, tok = base(snapshot, four_bit)
    model.eval()
    sample = messages(PLAN["demo"])
    before = complete(model, tok, sample)
    attach(model)
    assert complete(model, tok, sample) == before
    train, dev = [[example(tok, q, label) for q, label in questions(split)]
                  for split in ("train", "dev")]
    assert len(train) == 80 and len(dev) == 10
    # Independently check the shift and mask against the full vocabulary projection.
    b = batch([train[0], train[20], train[40], train[60]])
    ref = mx.take_along_axis(model(b[0]), b[1][:, :, None], axis=1)
    standard = nn.losses.cross_entropy(ref.astype(mx.float32), b[2]) * b[3]
    assert mx.allclose(standard, token_losses(model, *b), atol=1e-4).item()
    del standard, ref
    calc = nn.value_and_grad(model, loss)
    optimizer = optim.AdamW(learning_rate=0.0005, weight_decay=0.01)
    rng = random.Random(SEED)
    log = []

    def measure(epoch):
        model.eval()
        row = dict(epoch=epoch, train=average(model, train), dev=average(model, dev),
                   demo=complete(model, tok, sample))
        log.append(row)
        print(row, flush=True)
        if epoch:
            file = out / f"epoch-{epoch}.safetensors"
            mx.save_safetensors(str(file), dict(tree_flatten(model.trainable_parameters())))
            row["sha256"] = digest(file)
        write(out / "learning.json", log)

    measure(0)
    for epoch in range(1, max(EPOCHS) + 1):
        model.train()
        order = list(train)
        rng.shuffle(order)
        for i in range(0, len(order), 4):
            value, grads = calc(model, *batch(order[i:i + 4]))
            optimizer.update(model, grads)
            mx.eval(model.parameters(), optimizer.state, value)
            if not mx.isfinite(value).item():
                raise ValueError(f"Nonfinite loss at epoch {epoch}, row {i}")
        if epoch in EPOCHS:
            measure(epoch)
    pick = min(log[1:], key=lambda row: row["dev"])
    print("Selected", pick["epoch"], "peak bytes during run", mx.get_peak_memory())
    write(out / "selection.json", pick)


if __name__ == "__main__":
    arg = argparse.ArgumentParser()
    arg.add_argument("snapshot", type=Path)
    arg.add_argument("output", type=Path)
    arg.add_argument("--four-bit", action="store_true")
    args = arg.parse_args()
    main(args.snapshot, args.output, args.four_bit)
