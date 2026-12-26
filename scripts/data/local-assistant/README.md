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

## Reproduce the recordings

I recorded these runs on an Apple M6 using Python 3.15.3, MLX 0.33.0,
MLX LM 0.32.2, Transformers 5.26.0 and NumPy 2.5.5. They need no account or
API key. The website ships small records of the experiment. No weights need
to be installed to view it.

Set `WORK` to an empty scratch directory on an external drive. Run these
commands from the project root using an environment with the packages above and
the Hugging Face CLI. Use the same model snapshot for all runs.

```sh
: "${WORK:?Set WORK to an external scratch directory}"
export TMPDIR="$WORK" HF_HOME="$WORK/hf" XDG_CACHE_HOME="$WORK/cache"
export PYTHONDONTWRITEBYTECODE=1 TOKENIZERS_PARALLELISM=false
REV=12fd25f77366fa6b3b4b768ec3050bf629380bac
hf download HuggingFaceTB/SmolLM2-135M-Instruct \
  config.json generation_config.json model.safetensors tokenizer.json \
  tokenizer_config.json special_tokens_map.json --revision "$REV"
SNAP="$HF_HOME/hub/models--HuggingFaceTB--SmolLM2-135M-Instruct/snapshots/$REV"
export HF_HUB_OFFLINE=1 TRANSFORMERS_OFFLINE=1
HERE=scripts/data/local-assistant
python3 "$HERE/train.py" "$SNAP" "$WORK/adapter"
python3 "$HERE/train.py" "$SNAP" "$WORK/qadapter" --four-bit
python3 "$HERE/record.py" "$SNAP" "$WORK" "$WORK/results"
```

`common.py` verifies the original weights by SHA-256. A batch supplies the
correct prefix of each reply at every position. The final prompt position
predicts the first answer token. The last visible answer token predicts the end
marker. Right padding contributes no loss. The full output projection and the
subset used for training are checked against each other on a mixed batch.

`train.py` records all six measurements, writes only the small adapters and
chooses a checkpoint before generating final answers. `record.py` verifies the
selection and replays all 16 inputs with the original model and each adaptation.
Disabling the regular adapter must recover the original 16 replies. The small
matrix samples in `factors.json` are in input-by-output order so a row vector can
multiply the matrices from the left. The saved updates include the scale.

The shipped JSON is formatted with Prettier. Compare parsed numbers and strings
when checking a new run. Hardware and library changes can change rounding or
even the winning token. Keep the recordings together and report any differences
before updating the lessons. Never commit model files or checkpoint directories.

## Try your own question

After running `train.py`, keep the same external scratch directory and the
offline environment above. The comparison needs the model snapshot and one
training run. You can skip the recording and memory-profiling steps.

```sh
python3 "$HERE/try_question.py" "$SNAP" "$WORK"
```

Type a question at the prompt. Write down which lesson you expect first.
The [script](try_question.py) sends the same instruction, question and role
markers to the original model, the one-pass adapter and the selected
adapter. It uses greedy decoding and the same 32-token allowance as the
lesson. It displays the replies without writing any new data or updating
the test. Read the tip too. Is it a useful first step?

To compare the two training runs on one new question, try the following
after training both adapters.

```sh
QUESTION='The model fits until I ask for a longer conversation. What should I check?'
python3 "$HERE/try_question.py" "$SNAP" "$WORK" "$QUESTION"
python3 "$HERE/try_question.py" "$SNAP" "$WORK" "$QUESTION" --four-bit
```

On our machine, each prompt used 94 tokens. Both original models reached
the 32-token limit. Both one-pass adapters chose Files. At the selected
checkpoint the regular run chose Chat and the four-bit run chose Bits.
We would first investigate the memory budget of the KV cache. This new
question came after the experiment. It does not change any reported score.

## Profile training separately

After the steps above, run the following in the same environment.

```sh
python3 "$HERE/measure.py" "$SNAP" "$WORK" "$WORK/results/memory.json"
```

This starts a fresh process for each of five repetitions of six cases. All
processes run on the same device. Each loads its model, completes a warm-up,
synchronizes, clears cached buffers and resets the MLX peak counter. The
inference run generates the demo again with the selected adapter. A training
run measures the second optimizer step. For four chats the first eight
examples in the seeded shuffle form two batches. For one chat we take just
the first example of each of those batches. Both measured batches have 102
input positions per chat. The script checks the real array sizes and measures
a sample activation separately. It also checks all 64 packed values against
MLX dequantization. Peak readings can vary across repetitions.

## Find passages and generate answers

The next recordings use eight short passages taken directly from existing
lessons. The model tests compare them with the current source text. The four
queries are teaching examples chosen to illustrate the rankings we observed.

Continue in the same external scratch directory. The retrieval run uses a
separate Python 3.13 environment with `numpy==2.5.5`, `tokenizers==1.0.1`
and `onnxruntime==1.32.0`. Set `SEARCH_PY` to that environment’s Python.
The generation commands use the original MLX environment.

```sh
unset HF_HUB_OFFLINE TRANSFORMERS_OFFLINE
ENC=1110a243fdf4706b3f48f1d95db1a4f5529b4d41
CROSS=233902d25c440f23af6f7d6e94d2946bac0bee0a
QA=7ae557604adf67be50417f59c2c2f167def9a775
hf download sentence-transformers/all-MiniLM-L6-v2 tokenizer.json onnx/model.onnx \
  1_Pooling/config.json --revision "$ENC"
hf download cross-encoder/ms-marco-MiniLM-L6-v2 tokenizer.json onnx/model.onnx \
  --revision "$CROSS"
hf download Qwen/Qwen2.5-0.5B-Instruct config.json generation_config.json \
  model.safetensors tokenizer.json tokenizer_config.json --revision "$QA"
export HF_HUB_OFFLINE=1 TRANSFORMERS_OFFLINE=1
E="$HF_HOME/hub/models--sentence-transformers--all-MiniLM-L6-v2/snapshots/$ENC"
R="$HF_HOME/hub/models--cross-encoder--ms-marco-MiniLM-L6-v2/snapshots/$CROSS"
Q="$HF_HOME/hub/models--Qwen--Qwen2.5-0.5B-Instruct/snapshots/$QA"
PASSAGES=src/lib/local-assistant/passages.json
"$SEARCH_PY" "$HERE/search.py" "$E" "$R" "$PASSAGES" "$HERE/retrieval.json" \
  "$WORK/results/search.json"
python3 "$HERE/retrieve.py" "$SNAP" "$Q" "$PASSAGES" "$WORK/results/search.json" \
  "$WORK/results/retrieved.json"
```

The first system instruction requests the amount before the citation. The
second puts the ID first. The lesson keeps the two responses separate.
Each generation stops at the end marker or a limit of 32 new tokens.
The edited context is a deliberate error in the experimental prompt only.

## Constrain a reply

Use the same Qwen snapshot and five sentences from the passages above.

```sh
python3 "$HERE/structured.py" "$Q" "$PASSAGES" "$WORK/results/structured.json"
```

The six prompts each run three times. The first run uses greedy decoding.
For the second, we take the cartesian product of the four IDs and the five
sentences in compact JSON, tokenize each string and append the end marker.
After every prefix we allow only the next tokens on matching paths. The
third run adds a single path for an empty quote and the ID Other. Each run
has the same limit of 96 tokens. For the first constrained answer, we also
keep the highest scoring token before masking at every prefix. That prefix
includes earlier forced choices, so those preferences need not concatenate
to the unconstrained reply.

## Ask for a calculation

Use the same Qwen snapshot and Node 26 from this project.

```sh
python3 "$HERE/tools.py" "$Q" "$WORK/results/tools.json"
```

Pass the function definition to Qwen’s own chat template and take the
most likely token at each step, up to 96. Each of five first turns goes
to the same TypeScript handler as the browser lesson. The requested slot
count travels separately from the generated text. The handler checks that
the two agree before it can call the local memory model. Only three of
the five pass. Feed each successful result back as a tool message. For
the first one, also try a separate turn with a deliberate error message.
The saved record contains all nine model responses. The interface labels
the simulated repeats, altered requests and app messages separately.

## Compare agent harnesses

Continue with the same `Q` snapshot, offline environment, Node 26 and
external `WORK` folder from the tool experiment.

```sh
python3 "$HERE/harness.py" "$Q" "$WORK/results/harness.json"
python3 "$HERE/harness.py" "$Q" "$WORK/results/second.json"
cmp "$WORK/results/harness.json" "$WORK/results/second.json"
```

Compare the parsed JSON with the [lesson recording](../../../src/routes/agent-harnesses/recordings.json).
Prettier changes whitespace. These two examples of partial repairs and one
successful repair are teaching cases selected after trying prompts. They
are unsuitable for scoring agents or estimating typical success rates.

Each run starts with the same two-part job for 1,024, 4,096 or 8,192 slots.
The shared instruction gives both conversion factors. All three harnesses
use Qwen’s own template, greedy decoding and at most 96 new tokens per call.
Input counts include template markers. Output counts include the end marker.

- Chat gets just the instruction and question.
- The calculator offers the same checked tool as the preceding lesson. It
  feeds back the real result and gives Qwen another turn.
- The coding harness reads a deliberately faulty copy of `cache.js`, runs
  three tests and adds the source and one failure to the system message.
  It offers a different tool to set the two constants. One branch denies
  the write. The other applies it and sends back the test result. In both
  branches we ask Qwen what to say next. On failure we also try one
  app-written follow-up in the user role. Both retries duplicate the edit.
  We stop before a second write.

[Node](check-cache.mjs) creates a private directory under the output folder
for each file check. The model supplies two numbers in a JSON call.
The [editor](../../../src/routes/agent-harnesses/workshop.ts) validates them
and inserts them into a fixed template. Only the fixture runs. The model
cannot supply a filename, function body or command. The recorder compares
results from the actual JS file to those calculated by the page, then
removes its own temporary directory. The downloaded recording retains the
source, tool definitions and results.

Finally, a fresh call to the same model reviews the approved run. We send
the previous answer, the answer with the test message or the test message
alone. These are three deliberately assembled handoffs. The reviewer has
no tools, shared conversation or authority over whether the tests pass.
The file checks remain authoritative.

### Run the file checks without a model

You can test the actual proposed edit on any machine with the checkout
and Node 26. Start in the project root. This command picks the recorded
request for the 4,096-slot question. The test runner creates a temporary
file, calls it with all three inputs, prints the source and results and
removes its own temporary copy.

```sh
export TMPDIR="$(node scripts/project-temp.mjs)"
node -e '
  const { runs } = require("./src/routes/agent-harnesses/recordings.json");
  const { editor } = runs.find(r => r.slots === 4096);
  console.log(JSON.stringify({ request: editor.request.text, permit: true }));
' | node scripts/data/local-assistant/check-cache.mjs
```

Read the middle result. The file returns 92.16 MiB instead of the expected 90. Change `permit` to `false` to leave the original in place, which gives
102.4 MiB. Then try `8192` with permission enabled. The edit selected by
that conversation passes all three tests, including the 4,096-slot one.
