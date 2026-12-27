import type { Control, ExplainerSpec } from '#lib/explainer/index.ts';
import { rows, scenarios, simulate, system, tool } from './model.ts';
import { limit } from './tool.ts';

const question: Control = {
	type: 'range',
	id: 'example',
	label: 'Question',
	min: 1,
	max: 3,
	default: 1,
	format: (n) => rows[n - 1].slots!.toLocaleString('en-US') + ' slots'
};

export const spec: ExplainerSpec = {
	slug: 'tool-calling',
	title: 'Tool calling and AI agents',
	summary:
		'Watch a model ask for a KV-cache calculation. Catch a made-up input, send back a real result and stop an agent that keeps asking the same question.',
	chapters: [
		{ id: 'proposal', title: 'Read the request' },
		{ id: 'service', title: 'Use the calculator' },
		{ id: 'agent', title: 'Decide when to stop' }
	],
	steps: [
		{
			id: 'ask',
			chapter: 'proposal',
			scene: 'ask',
			title: 'Can a model use a calculator?',
			body: `<p>You want to reserve space for a chat. How many mebibytes (MiB) does its <a href="../local-model-memory/#context">KV cache</a> need? A model could guess. Instead, we tell it about a <strong>tool</strong>, a function the app can run.</p>
<p>Choose a question. Qwen, the model answering, writes a request about SmolLM2, the model we want to run. One slot holds cached numbers for one token position. The app has received some text. The calculator has yet to do any work.</p>`,
			notes: `<p>We recorded Qwen2.5-0.5B-Instruct locally with its own chat template and the most likely token each time. The system message says “${system}” We also provide a tool description and its input rules. This lesson replays the model’s actual words and runs the same calculator in your browser.</p>`,
			controls: [question]
		},
		{
			id: 'request',
			chapter: 'proposal',
			scene: 'request',
			title: 'What did Qwen ask for?',
			prediction: {
				question:
					'The app receives a valid request for 135 slots. The user never specified a count. What should the app do?',
				choices: ['Ask for the count', 'Use the proposed count'],
				answer: 0,
				why: '135M in the model name refers to learned numbers. A plausible argument can have no basis in the user’s message. Try “No count” next.'
			},
			body: `<p>The tags mark a <strong>tool call</strong>. Between them is a JSON object. The <strong>name</strong> picks a function the app knows. The <strong>arguments</strong> carry the values to use.</p>
<p>Switch between the two fields. Change the question and see which field changes. The model learned to write a request in a particular form. The function itself lives in the app.</p>`,
			notes: `<p>Our description was “${tool.function.description}” The only argument, <code>slots</code>, must be a whole number from 1 through 8,192. Different models use different markers. Here ↵ marks a line break in the recording.</p>`,
			controls: [
				question,
				{
					type: 'select',
					id: 'field',
					label: 'Inspect field',
					default: 'name',
					options: [
						{ label: 'Name', value: 'name' },
						{ label: 'Arguments', value: 'args' }
					]
				}
			]
		},
		{
			id: 'check',
			chapter: 'proposal',
			scene: 'check',
			title: 'A plausible number from nowhere',
			body: `<p>Choose “No count”. We never said how many slots we needed. Yet Qwen supplied 135. That number appears in the model’s name, where 135M refers to its parameter count. It tells us nothing about the length of this chat.</p>
<p>Try the other requests. The app checks the name, fields, type and range. It also checks the count against the reader’s selection. If that selection is missing, it asks for clarification.</p>`,
			notes: `<p>The first three requests came from Qwen. The last two are deliberate edits. This app knows the requested count from a separate control. In a free-form chat it could show the proposed inputs and ask for confirmation. Generated text never becomes executable code here.</p>`,
			controls: [
				{
					type: 'range',
					id: 'trial',
					label: 'Request',
					min: 1,
					max: scenarios.length,
					default: 2,
					format: (n) => n + ' · ' + scenarios[n - 1]
				}
			]
		},
		{
			id: 'calculate',
			chapter: 'service',
			scene: 'calculate',
			title: 'Run the function yourself',
			body: `<p>Now take the calculator’s controls. The app passes a checked count into the same function as the <a href="../local-model-memory/#context">memory lesson</a>. Each slot reserves 22.5 KiB for this model’s keys and values. The amount doubles when the slot count doubles.</p>
<p>Try 1,024 slots and then 4,096. How much more space would a full 8,192-slot window take? The arithmetic runs here, even for counts we never showed Qwen.</p>`,
			notes: `<p>One sequence, 30 layers, three key-value heads per layer, 64 numbers per head for each key and each value, two bytes per number (FP16). That makes 23,040 bytes per slot. Each tile represents 512 slots. One MiB is 1,048,576 bytes. This is reserved cache capacity. Weights, working space and allocation overhead are separate.</p>`,
			controls: [
				{
					type: 'range',
					id: 'reserve',
					label: 'Slots to reserve',
					min: 512,
					max: limit,
					step: 512,
					default: 1024,
					format: (n) => n.toLocaleString('en-US')
				}
			]
		},
		{
			id: 'return',
			chapter: 'service',
			scene: 'result',
			title: 'Give the answer back to the model',
			essential: `<p>Try 4,096 slots. The app calls a calculator after it has checked the request. Each SmolLM2 slot costs 22.5 KiB with two-byte numbers. There are 1,024 KiB in a MiB. That makes 90 MiB.</p>
<p>Send the result back. Qwen can now turn it into a sentence. Compare what the calculator returned with what Qwen said.</p>`,
			body: `<p>The app adds the request and a <strong>tool message</strong> containing the result to the conversation. Send that history to Qwen. This second run turns a number into a sentence.</p>
<p>Try all three recorded questions. Does the sentence give the right number <em>and</em> unit? The calculator already supplied both. An app that only needs the amount could show it directly.</p>`,
			notes: `<p>The input count for the second run includes the original messages, request, tool result and the chat template’s markers. Turning off delivery pauses the replay before that run. It does not show a new model reply.</p>`,
			controls: [question, { type: 'toggle', id: 'send', label: 'Send the result', default: false }]
		},
		{
			id: 'error',
			chapter: 'agent',
			scene: 'error',
			title: 'What if the calculator fails?',
			body: `<p>We tried the same 1,024-slot question again. This time we deliberately sent an error instead of a measurement. Read Qwen’s real response. Does it tell you how much memory to reserve?</p>
<p>Turn on the app’s error check. It can show the failure directly and offer another try. An error message needs different handling from a successful result.</p>`,
			notes: `<p>We supplied the error to the model for this experiment. In the checked version the app stops before asking for a second completion. Its message is written by the app. No remote service runs here.</p>`,
			controls: [{ type: 'toggle', id: 'guard', label: 'Stop on error', default: false }]
		},
		{
			id: 'loop',
			chapter: 'agent',
			scene: 'loop',
			title: 'When does an agent stop?',
			exercise: {
				goal: 'Make the app stop after exactly two calculator calls, with no final reply from the model.',
				hint: 'The recording finishes after one call. Simulate a model that keeps asking and change the limit on the app.',
				check: ({ budget, repeat, example }) => {
					const run = simulate(Number(budget), Boolean(repeat), rows[Number(example) - 1]);
					if (run.stopped === 'Answered')
						return {
							ok: false,
							message:
								'The model gave a final answer before the limit mattered. Try repeated requests.'
						};
					if (run.results.length !== 2)
						return {
							ok: false,
							message: `The app stopped at ${run.results.length}. Change the call limit while keeping the same question.`
						};
					return {
						ok: true,
						message: `Both calculations returned ${run.results[0]} MiB. The app stopped the loop before a third call, even without a final reply.`
					};
				}
			},
			comparison: {
				changed: 'Lowering the limit let the app stop a run after fewer tool calls.',
				fixed:
					'The simulation repeats the same recorded request. The model didn’t need to learn a new stopping rule.'
			},
			essential: `<p>There are two loops. Inside a reply, the model writes a request one token at a time. Between replies, the app can check the request, run a tool and send the result back so the model can decide what to do next.</p>
<p>An app that lets a model use tools over several rounds is often called an <strong>agent</strong>. Keep the same slot count. The real run stopped after one calculation. Turn on simulated repeats and lower the call limit. Who stops this time?</p>
<p>The software managing these decisions is the <strong>agent harness</strong>. Next we’ll let it edit a file.</p>`,
			body: `<p>Sometimes a model uses one result to decide what to do next. An app that lets it choose and use tools over several rounds is often called an <strong>agent</strong>. Each round can contain a whole <a href="../local-inference/#decode">loop of token predictions</a>.</p>
<p>Our recorded run finished after one calculation. Simulate a model that keeps asking for it. Lower the call limit. The app can stop the loop even if the model never gives a final answer.</p>
<p>The software managing these decisions is the <a href="../agent-harnesses/">agent harness</a>. See what changes when the same model can also edit a file.</p>`,
			notes: `<p>We replay the first real request on every simulated repeat. The limit counts tool executions. An app can also reject identical requests, track time and cost, or ask for approval before taking an action with consequences. Here the only available action is a local calculation.</p>
<p>Back at your own project, ask what needs to change. Try <a href="../prompting-and-evaluation/">instructions</a> for a clearer task, <a href="../fine-tuning/#test">training examples</a> for a repeated behaviour, <a href="../retrieval-augmented-generation/">retrieval</a> for evidence, or a tool for an exact calculation.</p>`,
			controls: [
				question,
				{ type: 'toggle', id: 'repeat', label: 'Simulate repeated requests', default: false },
				{ type: 'range', id: 'budget', label: 'Call limit', min: 1, max: 4, default: 3 }
			]
		}
	]
};
