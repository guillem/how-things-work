# Routing questions about a local model

This is a small teaching experiment for How Things Work. The questions are original
examples written for the site. They are not traffic logs. The four destinations
are published lessons. **Other** means none of those four fits. Each destination
has a fixed tip so a correct completion can be checked exactly.

## Protocol chosen before training

Use the original SmolLM2-135M-Instruct revision in [questions.json](questions.json)
with its chat template and bfloat16 weights. Greedy generation stops at the end
marker or 32 new tokens, whichever comes first. Keep the end reason. Save every
test answer, including truncated and malformed replies.

- **Training.** Eight pairs per label, with two phrasings of each scenario kept
  together. All 80 examples have an answer. For the few-shot comparison take
  the first training example of each label, in file order.
- **Development.** Ten additional questions, two per label. Use them to pick
  a checkpoint. The running example about running out of memory after a download
  is a separate demonstration. We tried it on the original model while planning
  the lessons. It never counts towards the scores.
- **Final test.** Three other scenarios per label. Keep these 15 questions out
  of training, prompt examples and checkpoint selection. Their subjects overlap
  with the lessons by design. We cannot rule out exposure during pretraining.
- **Comparisons.** Try the bare question, the system instruction, then the
  instruction with five worked examples. For the paired before/after comparison
  use the instruction alone, including the same role markers, at both checkpoints.
  The bare question never asks for a label. Show it as context for the task.
- **Scoring.** The first word, ignoring case and surrounding whitespace, must
  be the expected label. Score the format separately. It requires a capitalized
  known label, space, vertical bar, space, a nonempty single-line tip and an end
  marker inside the budget. A third check compares the entire answer to the
  reference. These tests do not establish that a tip is true or useful.
- **Training.** Optimize mean cross-entropy over reply tokens including the end
  marker, excluding prompts and padding. Use rank 8 updates on query and value
  projections in all 30 layers, scale 2, no dropout. Shuffle the 80 examples
  with a fixed seed, train in batches of four with AdamW (learning rate 0.0005,
  weight decay 0.01). Check development loss before training and after epochs
  1, 2, 4, 8 and 12. Among the five trained checkpoints, take the earliest
  with the lowest average development loss per target token. Also show the
  untrained result. Keep the test questions sealed until the choice is fixed.
- **Quantized comparison.** Repeat with frozen four-bit affine projections in
  MLX, one scale and offset for each group of 64 values. Keep the embedding
  and norms in their original format. This is a QLoRA-style variant. The paper
  also describes NF4, double quantization and paged optimizers.

This experiment tests a tiny routing task with hand-written data. It cannot
establish that one strategy generally outperforms another. The short replies
teach the model a convention. They do not update a knowledge base.
