import type { ExplainerSpec } from '#lib/explainer/index.ts';
import { testControl, measureControl, system } from '#lib/local-assistant/routing.ts';
import { styleControl } from './model.ts';

export const spec: ExplainerSpec = {
	slug: 'prompting-and-evaluation',
	title: 'Prompting and evaluation',
	summary:
		'Give a small model a job. Compare instructions with worked examples and test whether a tidy reply actually sends a reader to the right lesson.',
	chapters: [
		{ id: 'prompt', title: 'Give it a job' },
		{ id: 'test', title: 'Design a fair test' },
		{ id: 'compare', title: 'Keep a baseline' }
	],
	steps: [
		{
			id: 'job',
			chapter: 'prompt',
			title: 'Can it send a reader to the right page?',
			scene: 'trial',
			prediction: {
				question:
					'With “No task”, the reply blames “training” mode. What can we conclude from the reader’s question alone?',
				choices: ['Training caused it', 'The download failed', 'The cause is still unclear'],
				answer: 2,
				why: 'The model guessed a cause without evidence. Even when it only writes a reply, the weights and the KV cache need memory. Check how much room each needs on this laptop.'
			},
			essential: `<p>The help desk starts a new experiment with the <strong>original SmolLM2</strong>. We’ll use that same starting model for prompting and fine-tuning. The rounded Q4_0 file stays on your laptop.</p>
<p>Route a reader to one lesson. <strong>Files</strong> covers downloading and loading, <strong>Memory</strong> covers what fits, <strong>Chat</strong> covers message formatting, <strong>Bits</strong> covers rounding and <strong>Other</strong> covers everything else.</p>
<p>Start with <strong>No task</strong>. Check the claim in the reply below. Then add the instruction and five examples. Can you get a label, a vertical bar and a useful tip?</p>`,
			body: `<p>You run a help desk for people trying a model on a laptop. A reader has the file but keeps running out of memory. Which lesson would help?</p>
<p><strong>Files</strong> covers downloading and loading. <strong>Memory</strong> covers what fits. <strong>Chat</strong> covers message formatting. <strong>Bits</strong> covers rounding the weights. <strong>Other</strong> means none fits.</p>
<p>For this reader we want <strong>Memory</strong>, a vertical bar and a useful tip.</p>
<p>Try the question alone. The model guesses an explanation. Add our instruction, then five examples of the job. The <dfn data-def="All the messages the model gets before it starts a reply.">prompt</dfn> grows. Did the tip get any more useful?</p>`,
			notes: `<p>Our exact system instruction was “${system}”</p>
<p>These are real recordings of SmolLM2-135M-Instruct. For the bare question we let its chat template supply the default system message. Each time, we picked the most likely token until the end marker or a limit of 32 new tokens. Each coloured dash counts one generated token, including the end marker if chosen. Input counts include role markers. The website replays text without downloading a model.</p>`,
			controls: [styleControl(true)]
		},
		{
			id: 'examples',
			chapter: 'prompt',
			title: 'What does a worked example teach?',
			comparison: {
				changed:
					'Adding five worked examples made the prompt longer and gave the model a pattern for its reply.',
				fixed:
					'The question and the model weights stayed the same. Those examples must be sent again to use them on the next request.'
			},
			scene: 'pair',
			body: `<p>We gave the model five little conversations before the new question, one for each possible label. This is called <strong>few-shot prompting</strong>. Browse them. What should happen when a reader asks about the sky?</p>
<p>“Other” lets the model decline a bad match. The examples take up room every time we send them. They leave the numbers inside the model, its weights, unchanged.</p>`,
			notes: `<p>The four labels lead to <a href="../local-model-memory/">memory</a>, <a href="../model-downloads/">files</a>, <a href="../chat-templates/">chat messages</a> and <a href="../weight-quantization/">bits per weight</a>. A label points to a lesson, even when a short tip falls short of a full answer.</p>`,
			controls: [{ type: 'range', id: 'pair', label: 'Example', min: 1, max: 5, default: 1 }]
		},
		{
			id: 'split',
			chapter: 'test',
			title: 'Would you recognise a question in disguise?',
			scene: 'split',
			essential: `<p>Imagine the test question is just a rewording of a practice question. Getting it right might tell us more about memory than about handling a new situation. Keep the two versions together.</p>
<p>We wrote 80 practice questions. Ten more help choose a trained version. The last 15 are for one final check. We look at the format, the lesson chosen and the wording separately.</p>`,
			body: `<p>Move one version of a question into the test. The model could now recognise the same situation from practice. That leak would make the test less convincing. Put the pair back together.</p>
<p>We wrote 80 practice questions and kept back ten for choosing a trained model. We saved 15 more for a final test. Those 15 never helped us pick examples or adjust the model.</p>`,
			notes: `<p>We split by scenario. The five prompt examples come from the 80. The opening question is a separate demo that counts in none of the groups. We can control our own experiment, but cannot tell what the model saw in its original training.</p>`,
			controls: [
				{ type: 'toggle', id: 'leak', label: 'Move the rewording into the test', default: false }
			]
		},
		{
			id: 'checks',
			chapter: 'test',
			title: 'A neat answer can be wrong',
			scene: 'trial',
			body: `<p>Question 8 asks for a train to the coast. Our four lessons can’t help. The reply starts with a real label and has a tip. Would you send that reader to a lesson about bits?</p>
<p>Inspect any of the 15 replies. We check the <strong>first word</strong> against the expected lesson. A separate check asks for a known label, a bar, a tip and an end marker. The third checks our exact wording.</p>`,
			notes: `<p>The label check ignores case and outside spaces. Format needs the label capitalised, a space on each side of the bar and one nonempty line of advice. To match exactly the model also has to finish. A human still needs to judge whether the advice helps.</p>`,
			controls: [testControl(8), styleControl()]
		},
		{
			id: 'scores',
			chapter: 'compare',
			title: 'Score the same 15 questions',
			scene: 'tally',
			essential: `<p>Each column is one of 15 questions kept out of practice. Choose <strong>Format</strong>. With five examples, 12 replies had the right shape. Choose <strong>Lesson</strong>. Only three sent the reader to the right place.</p>
<p>Keep those questions for the next comparison. Can training help even when we take the five examples out of the prompt?</p>`,
			body: `<p>Switch between the three checks. With five examples, the model followed the format 12 times but chose the right lesson only three times. Repeating “Bits” for every reader would also get three right.</p>
<p>The question alone never asked for a label, so it sits out this comparison. The demo also stays out. We decided how to score before opening the test.</p>`,
			notes: `<p>Each label occurs three times. An exact match is especially strict because we supplied one fixed tip per label. A different tip could be just as good. The tests tell us different things about the same replies.</p>`,
			controls: [measureControl]
		},
		{
			id: 'baseline',
			chapter: 'compare',
			title: 'What should the next model beat?',
			scene: 'choices',
			body: `<p>Compare the labels the model picked with the three cases we wrote for each. “Unknown” means the first word was outside our list. The repeated guesses are easy to miss if you try only the demo.</p>
<p>Keep these results as a <strong>baseline</strong>, a starting point for measuring a change. <a download="routing-baseline.json" href="./baseline.json">Save the prompts, replies and scores (JSON)</a>. Next we’ll change how the model learned the job and send the shorter instruction again.</p>`,
			controls: [styleControl()]
		}
	]
};
