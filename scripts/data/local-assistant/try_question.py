"""Use the local training run to try a fresh question without changing the saved test."""
import argparse
import json
from pathlib import Path

from common import attach, base, complete, digest, encode, messages, restore
from record import checkpoint


def compare(snapshot, work, question, four_bit=False):
    if not question.strip():
        raise ValueError("Please enter a question.")
    folder = work / ("qadapter" if four_bit else "adapter")
    chosen, pick, history = checkpoint(folder)
    first = next(row for row in history if row["epoch"] == 1)
    first_path = folder / "epoch-1.safetensors"
    if digest(first_path) != first["sha256"]:
        raise ValueError("The one-pass adapter does not match this training run.")

    model, tok = base(snapshot, four_bit)
    model.eval()
    chat = messages(question)
    window = json.loads((snapshot / "config.json").read_text())["max_position_embeddings"]
    if len(encode(tok, chat)) + 32 > window:
        raise ValueError("Use a shorter question to leave room for the 32-token reply.")

    rows = [(0, complete(model, tok, chat))]
    attach(model)
    for epoch, path in [(1, first_path), (pick["epoch"], chosen)]:
        if epoch != rows[-1][0]:
            restore(model, path)
            rows.append((epoch, complete(model, tok, chat)))
    return rows


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("snapshot", type=Path, help="Local SmolLM2-135M-Instruct snapshot")
    parser.add_argument("work", type=Path, help="Directory holding the trained adapters")
    parser.add_argument("question", nargs="?", help="Leave out to type it at the prompt")
    parser.add_argument("--four-bit", action="store_true", help="Use the quantized run")
    args = parser.parse_args()
    prompt = input("Question? ") if args.question is None else args.question
    try:
        replies = compare(args.snapshot, args.work, prompt, args.four_bit)
    except (ValueError, FileNotFoundError) as error:
        parser.error(str(error))

    print("Four-bit base" if args.four_bit else "Original base")
    print("Same prompt for every run ·", replies[0][1]["input"], "input tokens")
    for epoch, reply in replies:
        name = "Before" if not epoch else f"After {epoch} pass" + ("es" if epoch != 1 else "")
        if epoch == replies[-1][0]:
            name += " (selected)"
        stop = "end marker" if reply["ended"] else "length limit"
        print(f"\n{name} · {reply['chosen']} tokens · {stop}")
        print(reply["text"])
