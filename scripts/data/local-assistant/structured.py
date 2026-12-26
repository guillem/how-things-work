"""Greedy generation with and without a finite set of legal JSON token sequences."""
import argparse
import json
from pathlib import Path

import mlx.core as mx
from mlx_lm.generate import generate_step

from assistant import assistant
from common import complete, encode, write

TASKS = [
    ("How much memory does SmolLM2 need for a 1,024-slot FP16 cache?", "M1"),
    ("How much does its cache grow per token at two bytes per number?", "M2"),
    ("How many bytes does a Q4_0 block of 32 weights need with its scale?", "B1"),
    ("How many slots does the prompt use with history on?", "C1"),
    ("What pins a model snapshot if the publisher changes the default branch?", "F2"),
    ("Which train should I take to the coast?", None),
]
SYSTEM = (
    "Answer with a single JSON object with exactly two string fields: lesson and quote. "
    "Use the lesson ID and copy one exact sentence that answers the question. "
    "If none fits, use Other and an empty quote."
)


def allowed(tok, labels, quotes, abstain):
    # Encode complete alternatives, avoiding assumptions about token boundaries.
    pairs = [(label, quote) for label in labels for quote in quotes]
    if abstain:
        pairs.append(("Other", ""))
    paths = []
    for lesson, quote in pairs:
        answer = json.dumps(dict(lesson=lesson, quote=quote), ensure_ascii=False,
                            separators=(",", ":"))
        ids = tok.encode(answer, add_special_tokens=False)
        assert tok.decode(ids, skip_special_tokens=False) == answer
        paths.append(ids + [tok.eos_token_id])
    return paths


def constrained(model, tok, chat, alternatives, detail):
    prompt = encode(tok, chat)
    trace = []
    stops = tok.eos_token_ids

    def restrict(tokens, logits):
        prefix = tokens[len(prompt):].tolist()
        # The generator may compute one look-ahead step before yielding EOS.
        if prefix and prefix[-1] in stops:
            return logits
        possible = [path for path in alternatives if path[:len(prefix)] == prefix]
        choices = sorted({path[len(prefix)] for path in possible})
        assert choices
        if detail:
            best = mx.argmax(logits[0]).item()
            trace.append(dict(free=best, allowed=choices, remaining=len(possible)))
        masked = mx.full_like(logits, -float("inf"))
        masked[:, choices] = logits[:, choices]
        return masked

    produced = []
    for i, _ in generate_step(mx.array(prompt), model, max_tokens=96,
                              logits_processors=[restrict]):
        produced.append(i)
        if i in stops:
            break
    assert produced in alternatives
    result = dict(text=tok.decode(produced[:-1], skip_special_tokens=False),
                  input=len(prompt), chosen=len(produced), ended=True)
    if detail:
        assert len(produced) == len(trace)
        seen = set()
        for row, token in zip(trace, produced):
            row["token"] = token
            assert token in row["allowed"]
            seen.update(row["allowed"])
            seen.add(row["free"])
        pieces = {i: ("END" if i in stops else tok.decode([i], skip_special_tokens=False))
                  for i in sorted(seen)}
        assert "".join(pieces[i] for i in produced[:-1]) == result["text"]
        result.update(trace=trace, pieces=pieces)
    return result


def main(snapshot, passages, dest):
    model, tok = assistant(snapshot)
    source = json.loads(passages.read_text())
    pick = {"M1": 1, "M2": 1, "B1": 0, "C1": 1, "F2": 0}
    quotes = [dict(id=p["id"], lesson=p["lesson"],
                   quote=(p["text"].split(". ")[pick[p["id"]]].rstrip(".") + "."))
              for p in source if p["id"] in pick]
    labels = list(dict.fromkeys(q["lesson"] for q in quotes))
    sentences = [q["quote"] for q in quotes]
    assert len(labels) == 4 and len(set(sentences)) == 5
    prompt = "\n".join(f"{q['lesson']}: {q['quote']}" for q in quotes)
    closed = allowed(tok, labels, sentences, False)
    open_set = allowed(tok, labels, sentences, True)
    records = []
    for i, (q, target) in enumerate(TASKS):
        chat = [{"role": "system", "content": SYSTEM},
                {"role": "user", "content": prompt + "\n\nQuestion: " + q}]
        free = complete(model, tok, chat, limit=96)
        strict = constrained(model, tok, chat, closed, i == 0)
        decline = constrained(model, tok, chat, open_set, False)
        assert free["input"] == strict["input"] == decline["input"]
        print(target, "free", repr(free["text"]), "strict", strict["text"],
              "decline", decline["text"], flush=True)
        records.append(dict(question=q, target=target, free=free, strict=strict, decline=decline))
    write(dest, dict(system=SYSTEM, quotes=quotes, records=records))


if __name__ == "__main__":
    arg = argparse.ArgumentParser()
    for key in ("snapshot", "passages", "dest"):
        arg.add_argument(key, type=Path)
    opt = arg.parse_args()
    main(opt.snapshot, opt.passages, opt.dest)
