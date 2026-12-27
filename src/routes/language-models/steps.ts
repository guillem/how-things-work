import type { Control, ExplainerSpec } from '#lib/explainer/index.ts';

/** The prompts on the page (ids match `gpt2-lm-data.ts`; a model test checks). */
export const PROMPTS = {
	capital: 'Paris is the capital of France, and Rome is the capital of',
	story: 'Once upon a time, there was a',
	eiffel: 'The Eiffel Tower is in the city of',
	qa: 'Q: What is the boiling point of water?\nA:',
	question: 'What is the boiling point of water?'
} as const;
export type PromptId = keyof typeof PROMPTS;

/** The message typed on the tokenizer steps, before the reader types anything. */
export const DEFAULT_MESSAGE = 'The Eiffel Tower is unbelievably tall!';

/** Temperatures and runs stored for the sampling steps (see the build script). */
const RUN_TEMPS = ['0', '0.3', '0.7', '1', '1.5'] as const;

const prompt: Control = {
	type: 'select',
	id: 'pr',
	label: 'Prompt',
	default: 'capital',
	options: [
		{ value: 'capital', label: 'capital of' },
		{ value: 'story', label: 'Once upon a time' },
		{ value: 'eiffel', label: 'Eiffel Tower' },
		{ value: 'qa', label: 'Q: … A:' }
	],
	help: 'Four fixed prompts, run through GPT-2 small when the page was made.'
};

const temp: Control = {
	type: 'range',
	id: 'temp',
	label: 'Temperature',
	min: 0,
	max: 2,
	step: 0.1,
	default: 1,
	format: (v) => (v < 0.05 ? '0 (greedy)' : v.toFixed(1))
};

const topK: Control = {
	type: 'range',
	id: 'topk',
	label: 'Top-k',
	min: 1,
	max: 10,
	step: 1,
	default: 3,
	format: (v) => `keep ${Math.round(v)}`
};

const topP: Control = {
	type: 'range',
	id: 'topp',
	label: 'Top-p',
	min: 0.05,
	max: 1,
	step: 0.05,
	default: 0.9,
	format: (v) => (v > 0.999 ? '1 (off)' : v.toFixed(2))
};

const runPrompt: Control = {
	type: 'select',
	id: 'rp',
	label: 'Prompt',
	default: 'story',
	options: [
		{ value: 'story', label: 'Once upon a time' },
		{ value: 'eiffel', label: 'Eiffel Tower' },
		{ value: 'qa', label: 'Q: … A:' }
	]
};

const runTemp: Control = {
	type: 'select',
	id: 'rt',
	label: 'Temperature',
	default: '0.7',
	options: RUN_TEMPS.map((v) => ({ value: v, label: v === '0' ? '0 (greedy)' : v }))
};

const runTopP: Control = {
	type: 'toggle',
	id: 'rtp',
	label: 'Top-p 0.9',
	default: false,
	help: 'Sample only from the most likely tokens that together make up 90% of the probability.'
};

const seed: Control = {
	type: 'range',
	id: 'seed',
	label: 'Run',
	min: 1,
	max: 3,
	step: 1,
	default: 1,
	format: (v) => `no. ${Math.round(v)} of 3`,
	help: 'Three runs with different random numbers, drawn when the page was made.'
};

const treePrompt: Control = {
	type: 'select',
	id: 'tp',
	label: 'Prompt',
	default: 'story',
	options: [
		{ value: 'story', label: 'Once upon a time' },
		{ value: 'eiffel', label: 'Eiffel Tower' }
	]
};

const restart: Control = {
	type: 'action',
	id: 'restart',
	label: 'Your text',
	action: 'Start again'
};

const framing: Control = {
	type: 'select',
	id: 'frame',
	label: 'Prompt',
	default: 'question',
	options: [
		{ value: 'question', label: 'Bare question' },
		{ value: 'qa', label: 'Framed as Q: … A:' }
	]
};

const MODEL = `<dfn data-def="A language model published by OpenAI in 2019: a transformer with 12 layers and 124 million learned numbers, trained on 40 GB of web text. Its weights are public under the MIT licence.">GPT-2 small</dfn>`;

export const spec: ExplainerSpec = {
	slug: 'language-models',
	title: 'How language models write',
	summary:
		'Type a sentence and watch it split into GPT-2’s tokens, see the model’s real probabilities for the next token, then turn them into text one token at a time: greedy, with temperature, top-k and top-p, or by picking each token yourself.',
	chapters: [
		{ id: 'tokens', title: 'Text becomes tokens' },
		{ id: 'predict', title: 'One prediction' },
		{ id: 'generate', title: 'Writing, one token at a time' },
		{ id: 'chat', title: 'Base models and chatbots' }
	],
	steps: [
		// ------------------------------------------------------------------ tokens
		{
			id: 'tokens',
			chapter: 'tokens',
			title: 'Text is cut into tokens',
			exercise: {
				goal: 'Edit the text so “animal” is the only token and its ID is different from 5044.',
				hint: 'A space at the very start still counts. Check for the ␣ mark.',
				check: ({ msg }) => {
					if (msg === 'animal')
						return {
							ok: true,
							message:
								'GPT-2 uses 41607 for “animal” on its own. Removing the space changed which row it reads.'
						};
					return {
						ok: false,
						message:
							String(msg).trim() === 'animal'
								? 'The letters are right. There’s still a space or line break next to them.'
								: 'Keep just the six lowercase letters. Look at the pieces above as you edit.'
					};
				}
			},
			scene: 'tokens',
			hints: { phase: 'tokens' },
			duration: 24,
			essential: `<p>GPT-2 splits <strong>The animal</strong> into two pieces called tokens. The space before “animal” travels with the word. The ␣ mark shows where the space is.</p>
<p>For “␣animal”, ID <strong>5044</strong> tells GPT-2 to read row 5044. The row contains 768 learned numbers. A bigger ID tells us nothing about meaning or likelihood.</p>`,
			body: `
<p>A <dfn data-def="A program that gives a probability to every possible next piece of text, given the text so far. Large language models are neural networks with billions of learned numbers.">language model</dfn> does not read letters or words. It reads <dfn data-def="A piece of text from a fixed list, the vocabulary: a common word with its leading space, part of a rarer word, a number or part of one, a punctuation mark or a single byte.">tokens</dfn>, pieces of text from a fixed list of 50,257, and each token is just a number, its position in that list.</p>
<p>Type in the box. The stage shows how ${MODEL} cuts your text, with the number of each token. Common words, with the space before them, are one token: <em>␣Tower</em> is token 8765. Rarer words are cut into pieces: <em>␣Eiffel</em> becomes <em>␣E</em>, <em>iff</em> and <em>el</em>. Try a long word, a number, accents or an emoji.</p>
<p>The tokenizer is GPT-2's own, running in your browser. Try <strong>Paris paris</strong>: <em>Paris</em> (40313) and <em>␣Paris</em> (6342) are different tokens, and <em>␣paris</em> is two, <em>␣par</em> + <em>is</em>. To the model these are unrelated symbols; it learns that they mean the same city only from how they are used.</p>`,
			notes: `<p>GPT-2's tokenizer first splits the text at spaces and punctuation (a word keeps the space in front of it, and endings such as <em>'s</em> and <em>'t</em>, written with a straight apostrophe, are split off), then turns each piece into its <dfn data-def="The standard way of storing text as bytes: one byte for plain English letters, two for accented letters, three for most Chinese characters, four for most emoji.">UTF-8</dfn> bytes. Because any text is made of bytes, nothing can ever be “unknown”: an emoji the vocabulary lacks is cut into tokens that are pieces of its bytes: 🙂 on its own becomes ⟨F0 9F⟩ and ⟨99 82⟩, shown here in hexadecimal. After a space it is common enough to be one token, <em>␣🙂</em>.</p>
<p>English text averages about four characters per token for GPT-2; other languages, numbers and code usually need more tokens for the same text, which makes them slower and costlier to process.</p>`
		},
		{
			id: 'merges',
			chapter: 'tokens',
			title: 'Where the tokens come from',
			scene: 'tokens',
			hints: { phase: 'merges' },
			duration: 26,
			body: `
<p>Nobody wrote GPT-2's list of tokens. It was learned from text by <dfn data-def="Byte-pair encoding: start from the 256 possible bytes, find the pair of neighbouring tokens that is most frequent in a large body of text, make it a new token, and repeat, here 50,000 times.">byte-pair encoding</dfn>: start from the 256 possible bytes, find the pair of neighbours that occurs most often in a large body of text, glue it into a new token, and repeat. GPT-2 did this 50,000 times: 256 bytes + 50,000 merges + one special token = 50,257.</p>
<p>The stage replays it on your text: every piece starts as single bytes, and at each tick the merge learned earliest among its neighbours is applied. The number on each merge counts from 1 (its zero-based rank + 1). <em>␣t</em> + <em>he</em>, making <em>␣the</em>, is merge no. 7, among the very first; the pieces of a rare word join late, or never.</p>
<p>The result is a compromise. Frequent words are one token, so text stays short; rare words still fit, as several pieces.</p>`,
			notes: `<p>BPE was invented for data compression (Philip Gage, 1994) and adapted to splitting words for neural machine translation by Sennrich, Haddow and Birch (2016). GPT-2's version, from Radford and colleagues (2019), works on bytes and never merges across the pieces made by the first split: a word can absorb the space in front of it, but never the punctuation after it.</p>`
		},
		// ------------------------------------------------------------------ predict
		{
			id: 'next',
			chapter: 'predict',
			title: 'A probability for every token',
			comparison: {
				changed:
					'A different prompt changed the leading guess. For the Eiffel Tower, London led at 8.1% and Paris followed at 6.9%.',
				fixed:
					'We used the same GPT-2. It ranks possible continuations even when its leading guess is factually wrong.'
			},
			scene: 'predict',
			hints: { phase: 'next' },
			duration: 26,
			controls: [prompt],
			essential: `<p>We recorded GPT-2’s next guesses. Choose <strong>capital of</strong>. After “… Rome is the capital of”, “␣Italy” leads with about 35%. Other possible pieces share the rest.</p>
<p>Now try <strong>Eiffel Tower</strong>. Which city has the longest bar? Which city is correct? Each bar measures the chance of a piece of text coming next. Checking a fact takes separate evidence.</p>`,
			body: `
<p>Give the model some tokens and it does exactly one thing: for <em>each</em> of the 50,257 tokens it says how likely that token is to come next. The stage shows GPT-2 small's real answer for the ten most likely, and one bar for all the others together.</p>
<p>After “… Rome is the capital of” it gives <em>␣Italy</em> 35%, <em>␣Rome</em> 27% and <em>␣the</em> 21%. After “Once upon a time, there was a” no token stands out: <em>␣time</em> gets 8% and three quarters of the probability is spread over tokens outside the top ten.</p>
<p>The probabilities say what tends to follow such text, not what is true. After “The Eiffel Tower is in the city of”, GPT-2 small puts <em>␣London</em> (8.1%) ahead of <em>␣Paris</em> (6.9%).</p>
<p>The prompts are fixed. The tokenizer could run in your browser on anything you type, but the model itself would need its 550 MB of weights downloaded; instead, these prompts were run through it when the page was made.</p>`,
			notes: `<p>The tokenizer of the first steps needs only GPT-2's 200 KB list of merges. Every prompt starts with GPT-2's special token <code>&lt;|endoftext|&gt;</code>, which separated documents in its training text.</p>`
		},
		{
			id: 'scores',
			chapter: 'predict',
			title: 'From scores to probabilities',
			scene: 'predict',
			hints: { phase: 'scores' },
			duration: 26,
			controls: [prompt],
			prediction: {
				question:
					'Italy has the longest bar at about 35%. If we draw at random using the bars, what wins more often?',
				choices: ['Italy', 'All other choices together'],
				answer: 1,
				why: 'The other tokens together get about 65%. Picking just the single highest score would always give Italy here.'
			},
			essential: `<p>The model combines the text so far into 768 numbers at the last position. It compares that list with each possible next token’s row. Each comparison gives a score, called a <strong>logit</strong>.</p>
<p>We show the leader at zero. A score of −0.28 means 0.28 behind it. <strong>Softmax</strong> turns the scores into chances that add up to 100%. Return to “capital of” for the question below.</p>`,
			body: `
<p>Inside, the probabilities start as <dfn data-def="The raw scores a network gives each possible answer before a softmax turns them into probabilities. Only differences between logits matter.">logits</dfn>, one score per token. The network turns the whole prompt into one list of 768 numbers at the last position (the <a href="../transformers/#stack">transformers</a> page shows how), and compares it with the <a href="../embeddings/">embedding</a> of every token by a dot product: tokens whose embeddings point the way the network “wants” score high.</p>
<p>A softmax turns the scores into probabilities: raise e to the power of each score and divide by the total over all 50,257 tokens. The stage writes each score relative to the best one. <em>␣Rome</em> scores 0.28 below <em>␣Italy</em>, so it gets e<sup>−0.28</sup> ≈ 0.75 times its probability. A token 5 below gets e<sup>−5</sup> ≈ 1/150 of it.</p>
<p>The network that computes the scores is a <a href="../neural-networks/">neural network</a> of 124 million learned numbers. Bigger language models do the same with more: GPT-3 has 175 billion.</p>`,
			notes: `<p>Adding the same number to every score changes no probability, since it multiplies every e<sup>score</sup> by the same factor. That is why only the differences are shown.</p>`
		},
		{
			id: 'learned',
			chapter: 'predict',
			title: 'Trained to guess the next token',
			scene: 'training',
			hints: { phase: 'learned' },
			duration: 28,
			controls: [
				{
					type: 'range',
					id: 'pos',
					label: 'Position',
					min: 1,
					max: 20,
					step: 1,
					default: 14,
					help: 'Or point at a token on the stage.'
				}
			],
			body: `
<p>Where do the probabilities come from? GPT-2 was trained on about 40 GB of text from 8 million web pages (<dfn data-def="The training text of GPT-2: web pages linked from Reddit posts with at least 3 karma, about 8 million documents and 40 GB of text, from Reddit links posted up to December 2017.">WebText</dfn>) with one task: at every position, predict the next token. Nobody labelled anything: the text itself supplies the right answers.</p>
<p>The stage feeds GPT-2 a sentence and shows, under each token, the probability the model had given it before seeing it. <em>␣Tower</em> after “The Eiffel” was easy (98%); <em>␣Paris</em> after “is in” got only 0.9%, <em>␣1889</em> after “built in” 1.1%, and <em>␣330</em> 0.002%. The loss used in training is the <a href="../neural-networks/#train-neuron">cross-entropy</a>: the average of −ln p over the tokens. Training nudges all 124 million numbers, by <a href="../gradient-descent/">gradient descent</a>, to make that average smaller across billions of tokens.</p>
<p>To predict web text well, a model has to pick up grammar, facts, styles and some reasoning, because they all help guess what comes next. That is all it learned, and all it was asked to do.</p>`,
			notes: `<p>The WebText figures come from the GPT-2 paper (Radford and colleagues, “Language Models are Unsupervised Multitask Learners”, 2019). Every position of every training text is one guess, all made in parallel: inside the network, a mask stops each position from looking at the tokens after it, so no position can see the token it has to predict (the <a href="../transformers/">transformers</a> page shows how).</p>`
		},
		// ------------------------------------------------------------------ generate
		{
			id: 'greedy',
			chapter: 'generate',
			title: 'Writing: predict, pick, append, repeat',
			scene: 'generate',
			hints: { phase: 'greedy' },
			duration: 30,
			controls: [runPrompt],
			essential: `<p>Choose “Once upon a time”. At each step take the token with the biggest chance. This is called <strong>greedy</strong> decoding. Look for “a place of chaos”. Each choice becomes part of the next input and can make the same phrase win again.</p>
<p>Choosing one piece at a time is normal. Getting stuck in the same words is a possible result of those choices.</p>`,
			body: `
<p>The <a href="../local-inference/#decode">generation loop</a> picks a token, adds it to the text and predicts again. Choose “Once upon a time” and watch GPT-2 write 32 tokens. We always take the most likely next token, a rule called <dfn data-def="Choose a token with the highest score at each step, without drawing at random.">greedy decoding</dfn>.</p>
<p>Look for “a place of chaos”. Why does it come back? Each choice becomes part of the next input. A phrase can make its own repetition more likely. If those tokens keep winning, the text gets stuck looping through the same words.</p>
<p>Try the Eiffel Tower prompt. Then <a href="#compare">compare several runs</a> that sometimes pick a less likely token. A different choice can break the pattern.</p>`,
			notes: `<p>The most likely token at each step needn’t give the most likely whole text. Sampling can change the continuation and can still repeat. A token limit bounds the length of the reply even when the model keeps repeating itself.</p><p>See <a href="https://arxiv.org/abs/1904.09751">The Curious Case of Neural Text Degeneration</a> and <a href="https://aclanthology.org/2023.emnlp-main.78/">research on self-reinforcement</a>.</p>`
		},
		{
			id: 'temperature',
			chapter: 'generate',
			title: 'Temperature',
			scene: 'predict',
			hints: { phase: 'temperature' },
			duration: 26,
			controls: [prompt, temp],
			body: `
<p>Instead of always taking the top token, we can draw one at random, each with its probability. A setting called <dfn data-def="A number T that divides every logit before the softmax: below 1 it sharpens the distribution, above 1 it flattens it; T → 0 is greedy decoding.">temperature</dfn> T reshapes the distribution first: every score is divided by T before the softmax.</p>
<p>Move the slider. Below 1, differences grow and the top token takes over; at 0 it gets everything (greedy). Above 1, differences shrink and the rarer tokens catch up: at T = 2 the ten most likely tokens of the story prompt keep less than 2% between them, and the rest goes to tokens that make little sense.</p>
<p>Temperature changes no ranking: the order of the bars never changes, only their heights.</p>`,
			notes: `<p>The probabilities at every temperature are computed here, in your browser, from GPT-2's logits for the ten tokens shown and its normaliser Σ e<sup>score / T</sup> over all 50,257 tokens, stored when the page was made for T = 0.1, 0.2, … 2.0.</p>`
		},
		{
			id: 'cutoffs',
			chapter: 'generate',
			title: 'Cutting off the tail: top-k and top-p',
			scene: 'predict',
			hints: { phase: 'cutoffs' },
			duration: 28,
			controls: [prompt, temp, topK, topP],
			body: `
<p>Thousands of unlikely tokens, each with a tiny probability, add up to a lot: draw at random and sooner or later one of them is picked, and the text goes off the rails. Two common cures remove the tail before drawing:</p>
<ul>
<li><dfn data-def="Sampling only from the k most likely tokens, after renormalising their probabilities to add up to 1.">Top-k</dfn>: keep only the k most likely tokens.</li>
<li><dfn data-def="Nucleus sampling: keep the fewest most likely tokens whose probabilities add up to at least p, renormalise, and draw from them.">Top-p</dfn> (nucleus sampling): keep the fewest most likely tokens whose probabilities add up to at least p.</li>
</ul>
<p>The kept tokens' probabilities are scaled up to add up to 1 again. The stage applies both: a token is kept only if both keep it, each judged on the original probabilities. (Libraries differ in how they combine the two.) Top-p adapts to the prompt: with p = 0.9 and T = 1 it keeps 14 tokens after “… capital of”, but 3,167 after “Once upon a time, there was a”, where many continuations are reasonable.</p>`
		},
		{
			id: 'sample',
			chapter: 'generate',
			title: 'Rolling the dice',
			scene: 'generate',
			hints: { phase: 'sample' },
			duration: 34,
			controls: [runPrompt, runTemp, runTopP, seed],
			essential: `<p>Try a draw instead. Each strip gives one token a stretch of space. The random mark picks the token it lands on. Change the run to try different draws.</p>
<p>Lower temperature favours the leaders. Top-p can leave unlikely choices out. Even one different token changes the clues for every later guess.</p>`,
			body: `
<p>Here is real sampling. At each step the kept tokens are laid end to end on a strip, each as long as its probability. A random number between 0 and 1 is drawn, and the token whose stretch it lands on is the one written.</p>
<p>Change the temperature and the run. At 0.3 most picks are the top token, yet one less likely pick, often within the first few tokens, is enough to send a run its own way. At 0.7 they differ but stay sensible. At 1.5 the dice often land on rare tokens and the text turns to nonsense within a few words; even top-p 0.9 cannot save it, because at that temperature the nucleus still holds thousands of tokens.</p>
<p>These runs were drawn when the page was made, three for each setting, so a run's settings cannot change halfway. In “Choose the next token yourself”, below, you do the picking and can change the settings at every token.</p>`,
			notes: `<p>Each run draws its random numbers from numpy's generator with a fixed seed. Every stored text was read before publishing; one high-temperature run was replaced by the next seed's (the build script says which). The rule used, laying the probabilities end to end and seeing where a uniform random number falls, is called inverse transform sampling.</p>`
		},
		{
			id: 'compare',
			chapter: 'generate',
			title: 'One prompt, many texts',
			scene: 'compare',
			hints: { phase: 'compare' },
			duration: 30,
			controls: [runPrompt, runTemp, runTopP],
			body: `
<p>The same prompt and model can give different texts when we sample. Compare the three runs with the greedy text. Turn the temperature down to zero. Now every run takes the same path.</p>
<p>One different token sends a run somewhere else: at T = 0.7, run 1 of the story starts “a woman. She'd been in her late thirties”, run 3 “a time when an elf was the only person that could walk”. Every token is predicted from all the tokens before it, so one different choice changes everything that follows.</p>
<p>That is why asking a chat assistant the same question twice can give two different answers, and why a single unlucky token can steer an answer wrong.</p>`
		},
		{
			id: 'choose',
			chapter: 'generate',
			title: 'Choose the next token yourself',
			scene: 'choose',
			hints: { phase: 'choose' },
			duration: 40,
			controls: [treePrompt, temp, topP, restart],
			body: `
<p>Now you are the dice. Click one of GPT-2's candidate tokens to add it to the text; the model then predicts from the new text. Change the temperature and top-p at any point, and see which tokens they would allow.</p>
<p>The grey line is what GPT-2 would write from there if it always took the top token: pick a different token and the whole continuation changes.</p>
<p>Three tokens deep, for two prompts, GPT-2's predictions for its four most likely tokens at each step were stored when the page was made: 85 contexts per prompt, each a full run of the model.</p>`
		},
		// ------------------------------------------------------------------ chat
		{
			id: 'base',
			chapter: 'chat',
			title: 'A base model is not an assistant',
			scene: 'chat',
			hints: { phase: 'base' },
			duration: 34,
			controls: [framing],
			essential: `<p>GPT-2 was trained to continue text. It can follow a question with another question or a confident mistake. To teach a chatbot, we can supply an example answer for it to practise. Or we can show a reviewer two replies and ask which one they prefer. The two signals teach different things.</p>
<p>Both predict one piece at a time. How does an earlier word like “animal” affect the numbers used at “it”?</p>`,
			body: `
<p>GPT-2 is a <dfn data-def="A language model trained only to predict the next token of a large body of text, with no further training to follow instructions or hold a conversation.">base model</dfn>: it continues text the way web pages continue. Ask it “What is the boiling point of water?” and the most likely next token is a line break (53%): on the web, a question is often followed by more text, or more questions. Framed as “Q: … A:”, it writes an answer, because that is what follows such a pattern. Its greedy answer, “about 1.5 degrees Fahrenheit”, is fluent and wrong, and it then writes the next question itself: “Q: What is the temperature of water in a glass of water?”</p>
<p>Chat assistants such as ChatGPT, Claude or Gemini start as base models like this one, only far larger and trained on far more text. They are then trained further: on many example conversations written by people (<dfn data-def="Further training of a base model on examples of instructions and good responses, so that it learns to answer rather than merely continue.">instruction tuning</dfn>), and with people's judgements of which answers are better (<dfn data-def="Reinforcement learning from human feedback: people compare the model's answers, a second model learns to predict their preferences, and the language model is trained to produce answers that score well.">RLHF</dfn>).</p>
<p>That further training changes which continuations are likely, not how text is made. A chat is written out as one text, with special tokens marking who speaks, and the assistant's reply is generated one token at a time, exactly as on this page.</p>`,
			notes: `<p>The recipe was laid out for InstructGPT (Ouyang and colleagues, “Training language models to follow instructions with human feedback”, 2022): a 1.3-billion-parameter model trained this way was preferred by people to the 175-billion-parameter GPT-3 base model. GPT-2 had none of this training. Larger base models also get facts right far more often than GPT-2 small, but a confident, fluent, wrong answer remains possible for any language model.</p>`
		},
		{
			id: 'summary',
			chapter: 'chat',
			title: 'One token at a time',
			scene: 'loop',
			hints: { phase: 'summary' },
			duration: 26,
			body: `
<p>A language model does one thing: given the tokens so far, it gives every possible next token a probability. Everything else is that, repeated.</p>
<ul>
<li>text is cut into tokens from a learned vocabulary (50,257 for GPT-2);</li>
<li>a large neural network, a transformer, turns the tokens into a score for every possible next token, and a softmax turns the scores into probabilities;</li>
<li>it learned those scores by predicting the next token of a very large amount of text;</li>
<li>to write, pick a token (greedy, or at random after temperature, top-k and top-p), append it, and predict again;</li>
<li>chat assistants are the same machine after further training to answer.</li>
</ul>
<p>Fluent stories, answers and code all come out of this loop, run over and over by a very large network trained on a very large amount of text.</p>`
		}
	]
};
