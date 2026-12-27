# What happens when you run a model?

You downloaded a 91.9 MB file. Why can a long conversation take more memory than
the whole download? Why can a complete sentence be an unfinished reply?

Try these three experiments in the [language-model path](https://guillem.github.io/how-things-work/?path=language-models).
The links open the relevant steps. No installation or model download is needed.
Leave the controls at their defaults unless the experiment asks you to change them.

## 1. Quantization · What fits in a byte?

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

Open [the memory budget](https://guillem.github.io/how-things-work/local-model-memory/#context).
Keep SmolLM2, FP16 and 512 processed tokens. Move **Context slots** from 1,024 to
8,192. Predict which numbers will change before you move the slider.

<details>
<summary>Check the filled and reserved memory</summary>

Every attention layer saves keys to help later tokens decide where to look and
values to supply information from those positions. The keys and values for the
first 512 tokens still use 11.25 MiB. This runtime reserves room for the rest
in advance, so the reservation rises from 22.5 to 180 MiB. The file stays at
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

To try the model in a terminal, start with the
[download preview](https://guillem.github.io/how-things-work/model-downloads/#preview).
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

1. In [Prompting and evaluation](https://guillem.github.io/how-things-work/prompting-and-evaluation/#examples),
   compare the short instruction with five examples. On the last step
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
