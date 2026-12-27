# What happens when you run a model?

You downloaded a 91.9 MB file. Why can a long conversation take more memory than
the whole download? Why can a complete sentence be an unfinished reply?

Try these three experiments in the [language-model path](https://guillem.github.io/how-things-work/?path=language-models).
The links open the relevant steps. No installation or model download is needed.
Leave the controls at their defaults unless the experiment asks you to change them.

## Choose a route

Choose a route below or open [How a language model works](https://guillem.github.io/how-things-work/?path=language-models)
and select **Essentials** or expand **Short routes by goal**.
The times below include the opening chat. The last step of that chat also
offers a way forward, with the time or steps left from there.

| Route                                                                                                 | Length                           | What to try                                                                                                                                      |
| ----------------------------------------------------------------------------------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| [Essentials](https://guillem.github.io/how-things-work/?path=language-models&route=essentials)        | 22 lessons, 100 steps            | Follow a prediction from training to a working assistant. Open **Go deeper** for the maths or **Full lesson at this step** for every experiment. |
| [Understand a chat](https://guillem.github.io/how-things-work/?path=language-models&route=chat)       | 29 min                           | Ask “And France?” twice. Which information changed?                                                                                              |
| [Run it locally](https://guillem.github.io/how-things-work/?path=language-models&route=run)           | 1 h 17 min                       | Find a model file, budget its memory and explain why the reply stopped.                                                                          |
| [Change replies](https://guillem.github.io/how-things-work/?path=language-models&route=change)        | 35 min                           | Compare the original prompt, a prompt with examples and a trained adapter on the same 15 questions.                                              |
| [Build an assistant](https://guillem.github.io/how-things-work/?path=language-models&route=assistant) | 1 h 17 min                       | Look up evidence, check a quotation, call a calculator and test the edited file.                                                                 |
| [All lessons](https://guillem.github.io/how-things-work/?path=language-models)                        | 31 lessons, 247 steps, 8 h 5 min | Explore the full sequence, including positional encoding, scaling, preference learning and speculative decoding.                                 |

In Essentials, try answering **What changed, and what stayed fixed?** before
opening the comparison in each lesson. Open **Go deeper** to see a derivation.
When a diagram has
introductory labels, its formulas reappear without moving the controls.
Close the explanation to return to the shorter version.

Essentials has 24 predictions and 15 hands-on exercises. Look for
**Your turn**. Try a goal with the controls above it and select
**Check my work**. Changing the experiment clears the verdict.
**Show hint** gives a starting point. You can move on at any time.

Try [reserving more cache space](https://guillem.github.io/how-things-work/local-model-memory/?route=essentials#context)
without using more of it. Then [repair the calculator](https://guillem.github.io/how-things-work/agent-harnesses/?route=essentials#tests)
and check whether its unit labels agree with the numbers.

Use the five buttons under **How a reply forms** to revisit the same SmolLM2
recording. The ID for “ Japan” tells the program which row to fetch. The
576 numbers in that row help the model process the question. A percentage
on the final list tells us how likely a possible next token is. When you
reach GPT-2, follow “␣animal” through three views.

| What does the number describe? | What to try                                                                                                                      |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| An address                     | Start with **The animal**. GPT-2 reads row 5044 for “␣animal”. Keep just “animal” without the space. Which row does it read now? |
| One head’s mix                 | Change the token asking from “it” to “was”. The share from “animal” drops from 92.2% to 71.2%.                                   |
| The next piece of text         | Finish the sentence about the animal. GPT-2 gives a line break about a 31% chance after the period.                              |

Try **Eiffel Tower** on the next-token chart. London leads Paris, 8.1% to
6.9%. Would choosing the most likely token answer the geography question correctly?

## What changes when the words stay the same?

Open the [Shakespeare experiment](https://guillem.github.io/how-things-work/ngram-text-models/?route=essentials#limits).
Choose **First word**. The play reads `BAPTISTA:`, a line break and `G`. Guess the
next letter before moving the slider. Is the trained model always better?

<details>
<summary>Compare three characters in the same held-out line</summary>

| Gap             | Actual next character | Matches continuing that way | Before practice | 100 steps | 3,000 steps |
| --------------- | --------------------- | --------------------------: | --------------: | --------: | ----------: |
| After the colon | Line break            |                      6 of 6 |            1.3% |     85.8% |       97.4% |
| First word      | `o`                   |                      0 of 3 |            1.7% |     27.6% |       70.5% |
| Name            | `S`                   |                      6 of 6 |            1.7% |      3.6% |        0.5% |

The three matches for the first word all continue with “Gentlemen”. This
line starts “Good”. The model changed its weights by practising on other
lines. Its guess for `o` improved, while the one for `S` eventually got
worse. The average penalty over many examples is what matters for training.
Compare the same gaps at characters 9, 11 and 5 in **Training a tiny language
model**. Open **How we compared them** to jump there with the same letter
and training step already selected. [How the measurements were made](DATA-SOURCES.md#one-line-two-predictors).

Now remove a message from the opening conversation. This time the model’s
weights stayed fixed. The app changed the text it supplied.

</details>

In **Gradient descent**, return to the 21 dots from the imaginary trail.
Move the point on the right and remember the line and its loss. On the next
step, lower **Raise the map** to **Flat**, then lift it slowly. Each point
stands for one possible line. Its height represents how much that line
misses the dots. Can you change the view while keeping the loss fixed?

When you reach **One step of gradient descent** in the tiny model lesson,
pick out the speaker in the first practice batch. Which passage is only
a test? Switch from **Before practice** to **After 100 updates**. How could
the model get better at predicting a line break on a passage it never
practised on? [Compare the two readings](DATA-SOURCES.md#two-speakers-one-training-run).

## 1. Quantization · What fits in a byte?

Start with the 91.9 MB SmolLM2 Q4_0 file. Compare it with the original
269.1 MB weights. Both have 272 tables. Pick the first query table and
follow row 0, column 4 into **Weight quantization**. Compare the four-bit
practice ruler with the code the file actually uses. Why can a weight land
exactly on the practice ruler and still lose precision in the file?

Open [two weights in one byte](https://guillem.github.io/how-things-work/weight-quantization/#nibbles).
Move **Column in the actual file** from 4 to 20. Both positions point to `0x80`.
Which four bits does each one use? On the next step, compare the unpacked weights
with their originals.

<details>
<summary>Check the numbers</summary>

The low half gives column 4 code 0. The high half gives column 20 code 8.
In this Q4_0 block, subtract eight from the code and multiply by the shared scale.
Column 4 changes from 1.171875 to 1.091796875. Column 20 changes from
−0.0224609375 to zero. Quantization saves space by rounding numbers.
Unpacking the codes cannot restore all the original values.

[Check the file size](https://guillem.github.io/how-things-work/weight-quantization/#cost).
Each group of 32 weights uses 16 bytes for codes and two more for the scale.
Some parts use higher precision. With the header included, this download comes
to 5.47 bits per weight on average.

</details>

## 2. KV caches · What grows as you chat?

Compare the [download cache](https://guillem.github.io/how-things-work/model-downloads/#cache)
with the [key-value cache](https://guillem.github.io/how-things-work/kv-cache-inference/#keep).
One lets you open a model offline. The other saves work inside attention.

Open [the memory budget](https://guillem.github.io/how-things-work/local-model-memory/?route=essentials#context).
Keep SmolLM2 and FP16. Reserve 45 MiB with only 11.25 MiB filled.
Which control did you leave alone? Now try 8,192 slots.

<details>
<summary>Check the filled and reserved memory</summary>

Every attention layer saves keys to help later tokens decide where to look and
values to supply information from those positions. The keys and values for the
first 512 tokens still use 11.25 MiB. Move **Context slots** from 1,024 to
2,048 to 8,192, keeping **Tokens already processed** at 512. The reservation
grows from 22.5 to 45 to 180 MiB. The file stays at
91.9 MB. Four-bit weights and a 16-bit KV cache can coexist.

[Compare a tiny model with and without caching](https://guillem.github.io/how-things-work/kv-cache-inference/#same).
It writes the same 58 characters both ways. Now try
[the previous prompt control](https://guillem.github.io/how-things-work/local-inference/#prefill).
After switching countries, the server can reuse the first 29 of 37 input positions.
With the same prompt it reuses 36 and processes the last one again to get the next
prediction. These counts come from the particular server configuration in the lesson.

</details>

## 3. Looping · What repeats, and what stops it?

Open [the decode loop](https://guillem.github.io/how-things-work/local-inference/#decode).
Move **Prediction number** from 1 to 2. Which token joins the cache?
Then set [Maximum new tokens](https://guillem.github.io/how-things-work/local-inference/#stop)
to 7 for France and Japan. Both answers end in a period. Raise the limit to 8.

<details>
<summary>Check what the model did after the period</summary>

Reading the 37 input tokens produces the first choice, “The”. Feeding that token
back through the model adds its keys and values at position 38. The next choice
is “␣capital”, where ␣ stands for a space. The same calculation runs again for
each new token. The learned weights stay fixed.

At seven tokens both runs hit their limit. At eight, the Japan run chooses an
invisible end marker. The France run writes “ It” and hits the new limit.
Punctuation alone cannot tell you why a reply stopped.

**Why might the words repeat too?** In [GPT-2’s greedy run](https://guillem.github.io/how-things-work/language-models/#greedy),
choose “Once upon a time”. Watch “a place of chaos” come back. Each choice changes
the input for the next one. If the same phrase keeps winning, the output gets
stuck. [Compare three sampled runs](https://guillem.github.io/how-things-work/language-models/#compare)
to see where a different token changes the story.

</details>

**Optional terminal run.** In a Mac or Linux terminal, or in WSL on Windows,
open a writable folder on your chosen drive. Check `hf version` and
`llama-cli --help`. Expect a version and a help page. The
[hf guide](https://huggingface.co/docs/huggingface_hub/guides/cli) and
[llama.cpp project](https://github.com/ggml-org/llama.cpp) cover installation.
Use that same folder for the [preview](https://guillem.github.io/how-things-work/model-downloads/#preview),
the [online save](https://guillem.github.io/how-things-work/model-downloads/#transfer)
and the [offline run](https://guillem.github.io/how-things-work/local-inference/#stop).
The preview leaves the weights on the Hub. Saving downloads Q4_0 under
`hf-cache` if it’s missing. If the run can’t find it, check the folder
and repeat the save online.
The [source notes](DATA-SOURCES.md#local-language-models--2026-12-26) document the
files and recorded replies.

## What did the model learn?

In the [language-model path](https://guillem.github.io/how-things-work/?path=language-models),
open [the first conversation](https://guillem.github.io/how-things-work/how-chatbots-answer/#context).
Try “And France?” with and without the earlier conversation. Did the model learn something new,
or did the app supply a missing clue?

Jump to **Teaching a task**. Try to route “I downloaded the model, so why
does it still run out of memory?” to one of four help pages. There is also
an **Other** option. Write down your choice before you look at the replies.

The help desk runs start with the original SmolLM2 weights. In Essentials,
reveal the tuned reply and compare it with test 15, about opening a saved
file on a plane. The wording is identical. Which reader gets a useful
answer? The demo is separate from the 15 scored questions.

1. In [Prompting and evaluation](https://guillem.github.io/how-things-work/prompting-and-evaluation/?route=essentials#job),
   start with **No task**. What evidence did the reader give that the
   model was training? Compare the short instruction with five examples.
   Does the tip give the reader anything to try? On the last step
   save the baseline. Count correct choices separately
   from tidy answers.
2. On [step 4 of Supervised fine-tuning](https://guillem.github.io/how-things-work/fine-tuning/#train),
   move **Passes through the data**
   from 0 to 1 to 2. When did the answer first look right? When did it
   first send you to the right lesson?
3. On step 5 turn on **Close view of trained checkpoints**. Compare passes
   2 and 4. Which checkpoint would you keep if the next reader will ask a
   different question?
4. On [step 6](https://guillem.github.io/how-things-work/fine-tuning/#test), try test question 8. Give the original model **Five examples**.
   How many extra input tokens does it need? Which reply would you trust?
   Now try question 15. What did both models miss?
5. On the last step compare **Format** with the correct choices. Which
   number would you report to a reader who needs help?

<details>
<summary>Check your predictions</summary>

Adding messages changes the context. In the training experiment the
instruction and question stayed fixed while small additional weights changed.
SmolLM2 first repeated itself. After one pass it used the right format but
chose **Files**. After two it chose **Memory** and mentioned the KV cache.

Two passes gave the best result on ten questions kept for choosing a
checkpoint. After four passes the model predicted practice replies better
but did a little worse on those ten questions.

With five examples the original model read 244 tokens and sent the
traveller to **Bits**. The tuned model read 87 and correctly declined.
On the flight question the first chose **Bits** and the second **Memory**.
Reusing a cached file offline belongs under **Files**.

All 15 tuned replies followed the format. Only nine routed the
reader correctly, up from zero with the same instruction before training.
The original model with five examples got three right. These scores apply
to this small exercise. Read the [experiment record](DATA-SOURCES.md#what-the-regular-training-run-measured)
to see the data split and limits.

</details>

**Try a question of your own.** On an Apple silicon Mac, the optional
[local exercise](../scripts/data/local-assistant/README.md#try-your-own-question)
uses the original snapshot and the adapters you train. You can compare the
original reply, the one-pass reply and the selected checkpoint without
changing the scored test.

**Try a different job.** A reader asks how many MiB to reserve for 4,096
slots. A link to a lesson is less useful here than a number. In **Building
an assistant**, open [step 5 of Tool calling and AI agents](https://guillem.github.io/how-things-work/tool-calling/#return).
Choose 4,096 slots and switch on **Send the result**. Which part of the system
computed 90 MiB? On step 6, see what the model said when the calculation
failed.

## Which file works?

Open [Agent harnesses](https://guillem.github.io/how-things-work/agent-harnesses/) at the end of
**Building an assistant**. Qwen has two jobs. Fix a JavaScript
file and tell you how much memory to reserve for another model’s KV cache.
A slot holds the keys and values for one token position.

1. Keep **4,096** selected. Turn on **Show full replies**. Which replies
   would you trust for the memory budget? Which version of the file would
   you keep?
2. On step 2, switch between the three harnesses. Who actually sees the
   file? On step 4, allow the write. Did Qwen change both numbers?
3. On step 5, select **Your edit**. Keep **22.5 KiB per slot**. How many
   KiB make one MiB? Try your answer, then try moving both sliders all
   the way to the right. What can three passing tests miss?
4. Step 6 goes back to Qwen’s recorded edit. Ask for a retry. On step 7,
   change the handoff from **Answer** to **Both** and then **Log only**.
   Would you trust a second model call to sign off on the change?
5. On the last step, choose **8,192** and **Coding**. Trace the messages
   to find the first piece of evidence that the file works.

<details>
<summary>Compare your decision with the recorded results</summary>

For 4,096 slots the correct total is 90 MiB. Chat says 59.33 MiB.
The calculator gives Qwen 90 MiB. Neither can edit the file, so both
leave it returning 102.4 MiB. The coding harness can apply Qwen’s edit,
but the file then returns 92.16 MiB. Qwen still reports 90.0 MiB.

Use 1,024 KiB per MiB. The two sliders at their rightmost positions
double both factors to 45 and 2,048. The ratio survives and all three
outputs match, even though both unit labels are false.

The retry proposes the same edit. A fresh call returns PASS when sent
the answer alone and even when sent both the answer and a failing log.
It returns FAIL for the log alone. The tests still fail in all three cases.

The 8,192-slot coding run changes both numbers. Message 3 comes from the
test runner and reports that all tests passed. Message 4 is Qwen’s own
answer, 180.0 MiB. See the [experiment notes](DATA-SOURCES.md#agent-harnesses)
for the original records. You can also [rerun the file checks with Node](../scripts/data/local-assistant/README.md#run-the-file-checks-without-a-model)
without downloading Qwen.

</details>

## What would you change at the help desk?

In **Retrieval-augmented generation**, shrink the **Before typing** shortlist
to two. Keep C2 and C1 in view as you advance. Can you get M1 by reordering
those two? Choose **Try a new question**. The app searches all eight passages
for **Cache size**. Only now do M1 and M2 come first. Choose **Build the
prompt**, then remove M2. What happens to the number of input tokens?

Try the [four help desk cases](https://guillem.github.io/how-things-work/agent-harnesses/?route=assistant#trace).
Decide whether each problem calls for a better prompt, fine-tuning, a current
source or a tool. Follow the evidence link under each answer to check it.
For the memory question, choose **4,096 slots** in the calculator lesson
and turn on **Send the result**. Do the tool message and Qwen’s reply agree?
