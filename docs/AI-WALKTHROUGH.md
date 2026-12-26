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
