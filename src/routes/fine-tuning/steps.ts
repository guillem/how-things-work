import type { Control, ExplainerSpec } from '#lib/explainer/index.ts';
import {
	checks,
	items,
	testControl,
	measureControl,
	system
} from '#lib/local-assistant/routing.ts';
import { pairControl, epochControl, lookControl, tokenControl, snapshot } from './model.ts';
const reveal: Control = {
	type: 'toggle',
	id: 'reveal',
	label: 'Show the tuned answer',
	default: true
};
export const spec: ExplainerSpec = {
	slug: 'fine-tuning',
	title: 'Supervised fine-tuning',
	summary:
		'Compare a small language model before and after training on 80 examples. Inspect the tokens that taught it a new job, then find the mistakes it still makes.',
	chapters: [
		{ id: 'teach', title: 'Teach a task' },
		{ id: 'learn', title: 'Follow the training' },
		{ id: 'measure', title: 'Try fresh questions' }
	],
	steps: [
		{
			id: 'before',
			chapter: 'teach',
			scene: 'compare',
			title: 'Same question, different reply',
			essentialControls: [{ ...reveal, default: false }],
			essential: `<p>Look at the same reader’s question. Which lesson would you suggest? Predict the label, then <strong>show the tuned answer</strong>. Both replies are real recordings with the same short instruction and no examples in the prompt.</p>
<p>Between runs we taught a small set of extra weights, an <strong>adapter</strong>, using 80 questions with answers. The original weights stayed fixed. Teaching an already trained model with answers we supply is called <strong>supervised fine-tuning</strong>.</p>`,
			body: `<p>You have the model file, yet it runs out of memory. Which lesson should you read? The first reply goes in circles. Hide the tuned answer, make a prediction, then reveal it.</p>
<p>We gave SmolLM2 the same instruction and question twice. Between runs we practised 80 examples with it. The original weights stayed fixed. A small set of extra weights called an <strong>adapter</strong> learned a correction. Starting from a trained model and adjusting it using answers we supply is called <strong>supervised fine-tuning</strong>, or SFT.</p>`,
			notes: `<p>These are real recordings of SmolLM2-135M-Instruct, using its original chat template. We kept the most likely token each time, stopping at an end marker or 32 new tokens. We added small trainable weights called an adapter. The browser replays the results. Each coloured dash stands for one token the model chose, including the end marker if it chose one. Both rows play at the same pace so you can compare lengths. They don’t measure speed.</p>
<p>The exact instruction for both runs was “${system}” There were no worked examples in either prompt. This demo was never counted as a test.</p>`,
			controls: [reveal]
		},
		{
			id: 'pair',
			chapter: 'teach',
			scene: 'pair',
			title: 'Write the answer you want to teach',
			body: `<p>Build a practice conversation. Start with the same instruction about routing questions. Add a reader’s message. Finally, put the answer you would like to see in the assistant’s place.</p>
<p>Switch to another example. For this job we wrote one short tip for each of five labels. The model can learn the pattern without learning how to solve every problem behind those questions.</p>
<p><a href="./practice.jsonl" download="routing-practice.jsonl">Save the 80 training chats (JSON Lines)</a>. Each line holds one conversation.</p>`,
			notes: `<p>We used 16 questions per label. Each example is a separate conversation. The <a href="../chat-templates/">chat template</a> marks who says what and where each turn ends.</p><p>Here is the full system message. “${system}”</p>`,
			controls: [
				pairControl,
				{
					type: 'range',
					id: 'turns',
					label: 'Build the conversation',
					min: 1,
					max: 3,
					default: 3,
					format: (n) => ['Instruction', 'Add reader', 'Add answer'][n - 1]
				}
			]
		},
		{
			id: 'tokens',
			chapter: 'learn',
			scene: 'tokens',
			title: 'Which predictions earn a correction?',
			prediction: {
				question:
					'The first practice token “Memory” becomes much more likely. Which improvement does that show?',
				choices: ['A better guess on this example', 'A better score on unseen questions'],
				answer: 0,
				why: 'For this example the chance rose from 0.18% to 94.57%. That measures a token the model practised. We kept 15 other questions away from training.'
			},
			body: `<p>The instruction and question give context. We score each token of the answer, including its end marker. Slide to a token. The model gets the correct earlier pieces as clues, even if it would have guessed something else.</p>
<p>The bars show the chance it gave that next piece before and after training. Each surprise adds to a penalty called <strong>loss</strong>. A token it almost ruled out costs far more than one it expected.</p>`,
			notes: `<p>We use the negative natural logarithm of the probability of the target token. The loss is measured in nats. A 50% chance costs about 0.69, a 1% chance about 4.61. Training takes the mean over the answer positions in a batch. We ignore prompt targets and padding. ␣ stands for a space. END marks the end of the turn.</p>`,
			controls: [pairControl, tokenControl]
		},
		{
			id: 'train',
			chapter: 'learn',
			scene: 'training',
			title: 'What changed after one pass?',
			exercise: {
				goal: 'Find a saved reply with the right format but the wrong lesson for this reader.',
				hint: 'Look for a label, a vertical bar and a tip. The question is about what fits in memory.',
				check: ({ epoch }) => {
					const score = checks(snapshot(Number(epoch)).demo, items[0].label);
					if (!score.format)
						return {
							ok: false,
							message:
								'The starting model gives an explanation. Look for an update that uses the requested format.'
						};
					if (score.route)
						return {
							ok: false,
							message:
								'Memory is the right lesson. Try an earlier saved version and check the first word again.'
						};
					return {
						ok: true,
						message:
							'After one pass, the model chose Files in the right format. After two, it chose Memory. We still need to test on other questions.'
					};
				}
			},
			essential: `<p>We took four examples at a time, measured the loss and nudged the adjustable weights. Twenty updates covered all 80 examples once. One pass is an <strong>epoch</strong>.</p>
<p>Compare the real replies from zero, one and two passes. The question and instruction stay fixed. Did the model learn the format and the right label at the same time?</p>`,
			body: `<p>We took four examples at a time. For each group the training program measured the loss and nudged the adjustable weights in a direction that should reduce it. Twenty updates covered all 80 examples once. One pass is an <strong>epoch</strong>.</p>
<p>Move from zero to one pass. The model learned the format and chose Files. After two it chose Memory. Try the later recordings. Can this one question tell you when to stop?</p>`,
			notes: `<p>We saved a <strong>checkpoint</strong>, a copy of the adjustable weights, at each marked pass. The original weights stayed fixed. We trained a LoRA adapter using the AdamW optimizer. The next lesson opens the adapter.</p>`,
			controls: [epochControl]
		},
		{
			id: 'choice',
			chapter: 'learn',
			scene: 'loss',
			title: 'When is more practice too much?',
			prediction: {
				question:
					'We try every saved version on the last 15 questions and report the best score. What did those questions become?',
				choices: ['An independent final test', 'Another way to choose the model'],
				answer: 1,
				why: 'A lucky result could win. We used the ten validation questions to choose two passes and kept the final 15 for an independent check.'
			},
			body: `<p>We set ten questions aside to choose a checkpoint. Their answers never drove an update. Switch to the close view and compare passes two and four. Practice loss fell again, but the model got a little worse at predicting these fresh answers.</p>
<p>Of the saved runs, two passes had the lowest average loss on this <strong>validation set</strong>. That’s the checkpoint we chose. We still had 15 untouched questions to test it on.</p>`,
			notes: `<p>A falling training loss and a rising validation loss can signal <strong>overfitting</strong>. Ten hand-written questions give a noisy estimate. The validation score moved up and down after pass two. The lines join measurements at saved checkpoints. We didn’t measure every intervening pass.</p>`,
			controls: [
				lookControl,
				{ type: 'toggle', id: 'zoom', label: 'Close view of trained checkpoints', default: false }
			]
		},
		{
			id: 'test',
			chapter: 'measure',
			scene: 'compare',
			title: 'Where did it still go wrong?',
			body: `<p>Compare the original and the chosen model on every reserved question. Number 8 asks for a train to the coast. “Other” is the right call. Now try 15. What did a request to use a cached file on a flight have to do with the memory budget?</p>
<p>Start with the same short prompt for both models. Then give the original model <strong>five examples</strong>. It has 157 more tokens to read. On question 8, did it learn when to say Other, or just how to format a reply?</p>`,
			notes: `<p>We check the first word against the lesson we picked in advance. Read the rest too. A stock tip can leave the question unanswered.</p><p>The first input count belongs to the original model. The tuned model always gets the short prompt. Each coloured dash is a generated token, including the end marker when present. Both runs had a 32-token cap.</p>`,
			controls: [
				testControl(8),
				{
					type: 'select',
					id: 'baseline',
					label: 'Prompt before training',
					default: 'short',
					options: [
						{ label: 'Short prompt', value: 'short' },
						{ label: 'Five examples', value: 'examples' }
					]
				}
			]
		},
		{
			id: 'results',
			chapter: 'measure',
			scene: 'tally',
			title: 'What did training buy us?',
			comparison: {
				changed:
					'A small adapter learned from 80 examples. With it, the same short prompt led to more correct choices.',
				fixed:
					'The original model weights, the short instruction and all 15 test questions stayed the same for the before and after runs.'
			},
			essential: `<p>Compare the same 15 test questions. With the short instruction, training raised the number of correct choices from <strong>0 to 9</strong>. Try Format. All 15 tuned replies fit the pattern, even the six wrong ones.</p>
<p>Test 15 asked how to start a saved model offline. The answer said Memory. We wanted Files. The successful demo was separate from these 15 tests.</p>
<p>What if a fact in the help desk handbook changes tomorrow? Could we give the model the new fact without more training?</p>`,
			body: `<p>With the short instruction alone, correct choices rose from <strong>0 to 9 out of 15</strong>. Adding five examples to the original prompt got three. All 15 tuned replies followed the format, including the six wrong choices.</p>
<p>Try grading the exact wording. Our tuned model learned a small menu of replies. That can help a support team route questions. It tells us little about its ability to explain a new problem.</p>`,
			notes: `<p>After scoring, we asked a new question. “The model fits until I ask for a longer conversation. What should I check?” The tuned model picked Chat and suggested inspecting message roles. I’d investigate the <a href="../local-model-memory/#context">space for the KV cache</a> first. A longer conversation can need more space even with the same model file.</p>
<p>We kept that example out of the score. For a real service, test on more questions from readers. Once you use results to change the recipe, use fresh questions to test it again.</p>
<p>Want to try your own wording? The project’s source includes an optional local training guide and <code>try_question.py</code> in <code>scripts/data/local-assistant</code>. It uses MLX on Apple silicon. The site itself replays the saved answers.</p>`,
			controls: [measureControl]
		}
	]
};
