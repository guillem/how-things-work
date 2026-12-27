import type { Control, ExplainerSpec } from '#lib/explainer/index.ts';
import { countryControl, example } from '#lib/local-model/replay.ts';
import { runTurn } from '#lib/local-model/commands.ts';
import { reply } from './inference';

const decision: Control = {
	type: 'range',
	id: 'decision',
	label: 'Prediction number',
	min: 1,
	max: 16,
	default: 8,
	bounds: (p) => [1, example(p.country).chat.sampled.length]
};
const output: Control = {
	type: 'range',
	id: 'limit',
	label: 'Maximum new tokens',
	min: 1,
	max: 16,
	default: 16
};

export const spec: ExplainerSpec = {
	slug: 'local-inference',
	title: 'Running a language model locally',
	summary:
		'Replay a real offline run, step through the generated tokens and change the limits to see why a reply stops or takes time to appear.',
	chapters: [
		{ id: 'begin', title: 'From disk to a prediction' },
		{ id: 'iterate', title: 'One token at a time' },
		{ id: 'end', title: 'Read the result' }
	],
	steps: [
		{
			id: 'start',
			chapter: 'begin',
			scene: 'start',
			title: 'Where does the question go?',
			body: `<p>You have a model file. Something still has to read it, turn your message into tokens and do the arithmetic. In our example the <strong>llama.cpp</strong> runtime does that work on your CPU.</p>
<p>Compare a one-off command with a chat window connected to a local model server. In both examples the file and computation stay on this machine. A server can keep the model loaded for the next turn. This page replays recordings. It never loads the model.</p>`,
			notes: `<p>The recorded file is SmolLM2-135M-Instruct Q4_0 from the <a href="../model-downloads/">download lesson</a>. Our command finds the cached file with Hub access disabled. We chose the CPU, four threads and a 1,024-token context to make a repeatable example.</p><p>A chat app can also send text to a remote service. Check the selected model, server address and any enabled tools or logging before using private prompts. In our second diagram both the app and model server run on the same machine.</p>`,
			controls: [
				{
					type: 'select',
					id: 'client',
					label: 'Send from',
					default: 'cli',
					options: [
						{ label: 'Terminal', value: 'cli' },
						{ label: 'Local chat app', value: 'app' }
					]
				}
			]
		},
		{
			id: 'prefill',
			chapter: 'begin',
			scene: 'prefill',
			title: 'Read the prompt before writing',
			essential: `<p>The model reads 37 input tokens before choosing the first reply token. That first pass is called <strong>prefill</strong>. It fills the KV cache.</p>
<p>Try the server with the earlier question in memory. The two questions match for 29 tokens. At the country they split. The server can reuse that shared beginning. It still has eight input tokens to process.</p>`,
			body: `<p>The <a href="../model-downloads/#cache">download cache</a> holds a file on disk. The <a href="../kv-cache-inference/#keep">KV cache</a> holds attention keys and values for tokens already processed. During <strong>prefill</strong>, the model reads the 37 input tokens, fills this second cache and makes the first prediction. It can process many prompt positions together.</p>
<p>Try a server that just answered the other question. The first 29 IDs match. At the country name they diverge. The server reuses the work up to that point and evaluates the remaining eight IDs.</p>`,
			notes: `<p>We measured a single llama.cpp server slot with additional saved prompts disabled. When repeating the exact input it reprocessed the final token to obtain fresh prediction scores. A fresh command starts without that previous conversation cache. Both cases can still use the same file on disk. A matching suffix alone can’t be reused here because it attends to different earlier tokens.</p>`,
			controls: [
				countryControl,
				{
					type: 'select',
					id: 'prior',
					label: 'Previous prompt in memory',
					default: 'empty',
					options: [
						{ label: 'None', value: 'empty' },
						{ label: 'Other country', value: 'other' },
						{ label: 'Same prompt', value: 'same' }
					]
				}
			]
		},
		{
			id: 'choose',
			chapter: 'iterate',
			scene: 'probabilities',
			title: 'Which token wins?',
			body: `<p>Each prediction gives a score for every possible next token. Here are the three leading choices, with the remaining probability grouped together. Our run used <dfn data-def="Choose a highest-scoring token every time. No random draw is needed.">greedy decoding</dfn>. It picked the top individual token.</p>
<p>Start at prediction eight, just after the period. For France, “␣It” wins. Switch to Japan. Now the end marker wins with less than half the probability. A token can rank first without a majority.</p>`,
			notes: `<p>The bars come from the runtime’s log probabilities before the greedy decision. Each bar concerns the next piece of text given the prompt and the reply so far. It doesn’t tell you the probability that a factual claim is true. ␣ represents a space, ↵ a newline. At positive temperature a sampler can choose another token and change all later predictions.</p>`,
			controls: [countryControl, decision]
		},
		{
			id: 'decode',
			chapter: 'iterate',
			scene: 'decode',
			title: 'The decode loop, one token at a time',
			comparison: {
				changed:
					'Feeding “The” back in grew the KV cache by one position and gave us the next prediction.',
				fixed:
					'The program used the same learned weights from the same Q4_0 file. Generating a reply didn’t train it.'
			},
			prediction: {
				question:
					'Both replies reach a period at token seven. What do you expect at token eight in these recordings?',
				choices: ['Both choose an end marker', 'Only one chooses an end marker'],
				answer: 1,
				why: 'The period is ordinary text. At token eight Japan gets an end marker. France starts another sentence. Compare the two limits on the next screen.'
			},
			essential: `<p>Set the prediction number to 1. The model has chosen “The”. Advance to 2. The program feeds “The” back in. The cache grows from 37 positions to 38, and the next choice is “ capital”.</p>
<p>This is the decode loop. The same calculation runs for each new token. The words can change on every pass even though the weights stay fixed.</p>`,
			body: `<p>Set the prediction number to 1. Prefill has already produced “The”. Move to 2. The runtime feeds the ID for “The” through the model. Its keys and values join the cache, which grows from 37 positions to 38. Now the model predicts “␣capital”.</p>
<p>This <strong>decode loop</strong> repeats the same calculation with a growing context. The weights stay fixed. If the same <em>words</em> keep coming back, <a href="../language-models/#greedy">see why a model can get stuck repeating itself</a>.</p>`,
			notes: `<p>The strip counts what the model has already processed, including the 37 input positions. The newest prediction sits outside that cache until the next pass. After 16 choices our simple run had processed 52 positions. It didn’t need a seventeenth prediction. An end marker stops the loop without printing a word.</p>`,
			controls: [countryControl, decision]
		},
		{
			id: 'timing',
			chapter: 'end',
			scene: 'timing',
			title: 'Waiting for the first word',
			body: `<p>Why might a long pause be followed by a fast reply? Starting the program and reading the prompt take time before any text appears. After that, the rate of the decode loop determines how quickly the rest arrives.</p>
<p>Experiment with <strong>illustrative speeds</strong> for the France run. Set startup to zero for a loaded model. Increase the decode rate. The first token still arrives at the same time.</p>`,
			notes: `<p>This calculator processes all 37 prompt tokens with no reuse. Sixteen predictions require the prefill and 15 more passes. The estimate divides each phase’s token count by its rate and adds startup. It leaves out queuing, sampling and display overhead. The rates are editable examples, not benchmarks. Real rates vary with hardware, context length, format and batching.</p>`,
			controls: [
				{
					type: 'range',
					id: 'startup',
					label: 'Startup allowance',
					default: 300,
					min: 0,
					max: 2000,
					step: 50,
					unit: ' ms'
				},
				{
					type: 'range',
					id: 'promptRate',
					label: 'Prompt tokens per second',
					default: 500,
					min: 50,
					max: 2000,
					step: 50
				},
				{
					type: 'range',
					id: 'decodeRate',
					label: 'Later tokens per second',
					default: 30,
					min: 5,
					max: 200,
					step: 5
				}
			]
		},
		{
			id: 'stop',
			chapter: 'end',
			scene: 'decode',
			title: 'Did it finish or run out of tokens?',
			exercise: {
				goal: 'Find the smallest token limit that lets the Japan reply reach its end marker.',
				hint: 'Start at the period. Watch the reason for stopping as you increase the limit one piece at a time.',
				check: ({ country, limit }) => {
					if (country !== 'japan')
						return {
							ok: false,
							message:
								'You’re looking at France. Switch the question to Japan and keep the same limit for comparison.'
						};
					const run = reply(country, Number(limit));
					if (!run.ended)
						return {
							ok: false,
							message:
								'The app ran out of tokens. A period can end a sentence while the model still has more to write.'
						};
					if (run.ids.length < Number(limit))
						return {
							ok: false,
							message:
								'The model stopped before using its allowance. Lower the limit until there are no spare tokens.'
						};
					return {
						ok: true,
						message:
							'Seven visible pieces and one end marker used all eight choices. Try France at eight to see a different outcome.'
					};
				}
			},
			essential: `<p>Give each question seven tokens. Both answers end in a period, but both hit the limit. Watch the stopping reason as you give the model room for another choice.</p>
<p><strong>Optional offline run.</strong> Use the same terminal folder where you <a href="../model-downloads/?route=essentials#transfer">saved Q4_0</a>. Check <code>hf version</code> and <code>llama-cli --help</code> first. If either fails, revisit <a href="../model-downloads/?route=essentials#preview">tool setup</a>.</p>
<p>The command follows your settings. It finds the file offline, then runs one turn on your CPU. If the file is missing, check the folder and repeat the save online. With France and eight tokens, our reply begins “The capital of France is Paris.” Other builds may give different answers.</p>`,
			body: `<p>Give each question seven tokens. Both answers end in a period, but both runs hit the limit. Raise it to eight. Japan stops with an invisible end marker. France starts another sentence. A period alone can’t tell you why a run ended.</p>
<p>To try your settings, use the same folder and tools as in the <a href="../model-downloads/#preview">download walkthrough</a>. The command below changes with your controls. It looks up the saved file offline, then runs one chat turn. Other builds can produce different text.</p>`,
			notes: `<p><code>-m</code> names the cached GGUF, <code>-t 4</code> requests four CPU threads, <code>-c 1024</code> sets context, <code>--temp 0</code> chooses greedily and <code>-n</code> caps new tokens. This run uses the CPU with GPU layers disabled.</p>
<p>If the offline lookup fails, <a href="../model-downloads/#cache">check the cache</a>. If loading runs out of memory, <a href="../local-model-memory/#budget">budget the weights and cache</a>. If a reply prints role labels, <a href="../chat-templates/#cue">inspect the template</a>. For an abrupt ending, check the stop reason and the room left for new tokens before changing the limit.</p>`,
			controls: [countryControl, output],
			command: {
				label: 'Run these settings offline',
				text: (p) => runTurn(p.country, Number(p.limit))
			}
		}
	]
};
