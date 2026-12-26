"""Use the pinned public Qwen2.5-0.5B-Instruct snapshot locally."""
from common import digest
from mlx_lm import load

QWEN_HASH = "fdf756fa7fcbe7404d5c60e26bff1a0c8b8aa1f72ced49e7dd0210fe288fb7fe"


def assistant(snapshot):
    assert digest(snapshot / "model.safetensors") == QWEN_HASH
    model, tok = load(snapshot)
    model.eval()
    return model, tok
