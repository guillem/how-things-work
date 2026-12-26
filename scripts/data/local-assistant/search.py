"""Compute search and pairwise relevance scores using the two published ONNX models."""
import argparse
import json
from pathlib import Path

import numpy as np
import onnxruntime as rt
from tokenizers import Tokenizer

rt.disable_telemetry_events()


class Encoder:
    def __init__(self, path):
        settings = rt.SessionOptions()
        settings.intra_op_num_threads = 2
        self.model = rt.InferenceSession(str(path / "onnx/model.onnx"), settings,
                                         providers=["CPUExecutionProvider"])
        self.tok = Tokenizer.from_file(str(path / "tokenizer.json")).compile()

    def run(self, first, second=None):
        pair = first if second is None else (first, second)
        tokens = self.tok.encode(pair, padding=None, truncation=None)
        assert len(tokens.ids) < 256 and all(tokens.attention_mask)
        fields = {"input_ids": tokens.ids, "attention_mask": tokens.attention_mask,
                  "token_type_ids": tokens.type_ids}
        inputs = {k: np.array([v], dtype=np.int64) for k, v in fields.items()}
        return self.model.run(None, inputs)[0][0]

    def embed(self, text):
        # Unpadded single-sequence inference. Include every unmasked token.
        vector = self.run(text).mean(axis=0)
        assert vector.shape == (384,)
        return vector / np.linalg.norm(vector)


def measure(encoder, reranker, passages, questions):
    search = Encoder(encoder)
    compare = Encoder(reranker)
    vectors = np.stack([search.embed(p["text"]) for p in passages])
    assert np.allclose(np.linalg.norm(vectors, axis=1), 1)
    output = []
    for question in questions:
        scores = vectors @ search.embed(question)
        # Keep every real pair so the reader can resize the shortlist.
        rerank = [compare.run(question, p["text"]).item() for p in passages]
        rows = [dict(id=p["id"], similarity=round(float(s), 7), logit=round(r, 7))
                for p, s, r in zip(passages, scores, rerank)]
        ranked = sorted(rows, key=lambda x: -x["similarity"])
        print(question)
        print("  ".join(f"{r['id']} {r['similarity']:.3f}/{r['logit']:.2f}"
                        for r in ranked))
        output.append(dict(question=question, scores=rows))
    return output


if __name__ == "__main__":
    arg = argparse.ArgumentParser()
    for key in ("encoder", "reranker", "passages", "questions", "dest"):
        arg.add_argument(key, type=Path)
    args = arg.parse_args()
    sources = json.loads(args.passages.read_text())
    queries = json.loads(args.questions.read_text())
    records = measure(args.encoder, args.reranker, sources, queries)
    args.dest.write_text(json.dumps(records, ensure_ascii=False, indent=2, allow_nan=False) + "\n")
