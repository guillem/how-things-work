import type { Control, ExplainerSpec } from '#lib/explainer/index.ts';
import { runTests, validUnits } from './workshop.ts';
import {
	factors,
	version,
	example,
	instruction,
	names,
	number,
	review,
	retry,
	runs
} from './model.ts';

const slots: Control = {
	type: 'select',
	id: 'slots',
	label: 'Slots in the question',
	default: '4096',
	options: runs.map((r) => ({ value: String(r.slots), label: number(r.slots) }))
};
const harness: Control = {
	type: 'select',
	id: 'harness',
	label: 'Harness',
	default: 'editor',
	options: Object.entries(names).map(([value, label]) => ({ value, label }))
};

function factor(name: keyof typeof factors, id: string, label: string, start: number): Control {
	const values = factors[name];
	const max = values.length - 1;
	return {
		type: 'range',
		id,
		label,
		min: 0,
		max,
		default: values.indexOf(start),
		format: (i) => number(values[i]),
		disabled: (p) => p.file !== 'mine',
		bounds: (p) => {
			if (p.file === 'mine') return [0, max];
			const fixed = version(example(Number(p.slots)), String(p.file), 0, 0);
			const i = values.indexOf(fixed[name]);
			return [i, i];
		}
	};
}

export const spec: ExplainerSpec = {
	slug: 'agent-harnesses',
	title: 'Agent harnesses',
	summary:
		'Give one model the same job in a chat, with a calculator and in a coding agent. Compare its replies with the file it edited, run the tests and choose what a reviewer sees.',
	chapters: [
		{ id: 'compare', title: 'One model, three harnesses' },
		{ id: 'repair', title: 'Check the repair' },
		{ id: 'review', title: 'Review the evidence' }
	],
	steps: [
		{
			id: 'same',
			chapter: 'compare',
			scene: 'same',
			title: 'What is an agent harness?',
			comparison: {
				changed:
					'The harness changed which messages and tools Qwen received and whether it could edit the file.',
				fixed:
					'For a given slot count we used the same Qwen model, the same request and a fresh copy of the same broken calculator.'
			},
			essential: `<p><code>cache.js</code> is a small calculator saved in a file. At 4,096 slots it should give <strong>90 MiB</strong>. Ask Qwen to fix it. Compare the number in each reply with what the file actually gives.</p>
<p>We ran the same model three ways. An <strong>agent harness</strong> is the software around the model. It decides what the model can see, which tools it can ask for and what actually happens after a request.</p>
<p>Try 8,192 slots. Can you tell from the reply alone whether the calculator works?</p>`,
			body: `<p>You ask Qwen to fix <code>cache.js</code> and tell you how much memory another model needs. Can you tell from the reply whether the file works?</p>
<p>We ran Qwen three ways. An <strong>agent harness</strong> is the software around the model. It decides what the model gets to see, which tools it can ask for and what actually happens after a request.</p>
<p>Start at 4,096 <dfn data-def="Each slot holds the keys and values for one token position in the KV cache.">slots</dfn>. Two replies give the right amount. Check the file beside each one. Turn on <strong>Show full replies</strong> and try 8,192.</p>`,
			notes: `<p>For each slot count, all three runs used the same user question, Qwen2.5-0.5B-Instruct weights, basic instructions and rule for picking the next token. Each harness supplied different context and tools. Only the coding harness could edit the file, with permission. Pass or fail refers to the file’s output for the selected count.</p><p>SmolLM2 is the model whose <a href="../local-model-memory/#context">KV cache</a> we are sizing.</p><p>We recorded these examples locally after trying prompts. They illustrate possibilities with one small model. They cannot rank coding products. The page replays the words, and your browser can check the arithmetic without downloading a model.</p>`,
			controls: [slots, { type: 'toggle', id: 'full', label: 'Show full replies', default: false }]
		},
		{
			id: 'context',
			chapter: 'compare',
			scene: 'context',
			title: 'What reaches the model?',
			body: `<p>Switch harnesses. The user’s words stay the same. <strong>Chat</strong> supplies an instruction and the question. <strong>Calculator</strong> also describes a function Qwen can request.</p>
<p><strong>Coding</strong> offers an editor instead. Before Qwen writes a token, the harness reads the file and runs three tests. It includes the source and one failure in the <strong>context</strong>, the input available for this call.</p>
<p>Compare the input token counts. The description of a tool takes space before Qwen even decides to call it.</p>`,
			notes: `<p>All three start with this system instruction. “${instruction}” The coding harness appends the file and test message to it. Qwen’s <a href="../chat-templates/">chat template</a> adds role markers and formats any tool descriptions. We counted all of them. A tool description tells the model how to ask. It gives the model no direct access to the computer.</p>`,
			controls: [slots, harness]
		},
		{
			id: 'calculator',
			chapter: 'compare',
			scene: 'calculator',
			title: 'Who did the arithmetic?',
			body: `<p>Change the slot count and watch the chat reply. It keeps using 135M, which describes how many parameters SmolLM2 has. That is the wrong number for this calculation.</p>
<p>With the calculator, Qwen asks for the selected count. The <a href="../tool-calling/#check">harness checks the request</a>, runs the function and returns the result. Qwen gets a second turn to put it into words.</p>
<p>At 4,096 slots the correct total is 90 MiB. The broken file still returns 102.4 MiB. Neither harness can write to it.</p>`,
			notes: `<p>The calculator uses 22.5 KiB per slot and 1,024 KiB per MiB. The faulty file uses 25 and 1,000. We made that small file for the experiment and kept the reference calculator separate. You can inspect the complete tool request in the last step.</p>`,
			controls: [slots]
		},
		{
			id: 'permission',
			chapter: 'repair',
			scene: 'permission',
			title: 'Can Qwen change a file?',
			prediction: {
				question:
					'Qwen reports 90 MiB for 4,096 slots after the write. How should the harness decide whether to keep the edited file?',
				choices: ['Check the reported number', 'Run the edited file'],
				answer: 1,
				why: 'The message and the edited program can disagree. Test the file on the same input and compare its output with the known result.'
			},
			body: `<p>Qwen proposes two numbers for the editor. Look at what the file contains while permission is off. Now allow the write and watch which numbers actually change.</p>
<p>An <strong>approval</strong> decides whether this request may go ahead. A <strong>sandbox</strong> limits what a running program can reach. You can approve one edit and still keep the rest of the machine out of reach.</p>`,
			notes: `<p>We recorded both decisions for the same request. The tool in this experiment accepts two numbers for one temporary file. The harness owns the filename, function body and test command. It accepts no code from the model. This narrow interface is one safeguard. We did not run a general shell or build a full operating-system sandbox.</p><p>Here the switch only changes the replay. Your files stay untouched.</p>`,
			controls: [slots, { type: 'toggle', id: 'allow', label: 'Allow this write', default: false }]
		},
		{
			id: 'tests',
			chapter: 'repair',
			scene: 'tests',
			title: 'Does the edited file work?',
			exercise: {
				goal: 'Repair the calculator with Your edit. Pass all three tests and make both unit labels accurate.',
				hint: 'A slot costs 22.5 KiB. One MiB contains 1,024 KiB. Check the divisor even if all three totals are right.',
				check: ({ file, slots, rate, unit }) => {
					if (file !== 'mine')
						return {
							ok: false,
							message:
								'Choose Your edit to try your own numbers in the browser. The recorded files stay unchanged.'
						};
					const constants = version(example(Number(slots)), file, Number(rate), Number(unit));
					const failure = runTests(constants).find((test) => !test.pass);
					if (failure)
						return {
							ok: false,
							message: `For ${number(failure.slots)} slots, your calculator gives ${number(failure.got)} MiB. The target is ${number(failure.want)} MiB. Check the cost per slot and the conversion.`
						};
					if (!validUnits(constants))
						return {
							ok: false,
							message:
								'The totals pass because the ratio is right. Both labels still give the wrong quantities. Check each unit separately.'
						};
					return {
						ok: true,
						message:
							'All three totals and both units check out. Your calculation gives 90 MiB at 4,096 slots. The test verifies what the file computes.'
					};
				}
			},
			essential: `<p>Choose 4,096 slots and Qwen’s edit. The reply reported <strong>90 MiB</strong>. The edited calculator actually gives <strong>92.16 MiB</strong>. It uses 22.5 KiB per slot but divides by 1,000.</p>
<p>Choose <strong>Your edit</strong> to change the calculation in the browser. Compare the three results with the expected amounts. Then go back to Qwen’s edit and try the 8,192-slot question.</p>`,
			body: `<p>Compare the original with Qwen’s approved edit. We ran the actual JavaScript file with three slot counts. Each result must match the independent calculator.</p>
<p>At 4,096, Qwen fixed the cost per slot but left 1,000 in the conversion. Select <strong>Your edit</strong>. Try 22.5 KiB per slot and 1,024 KiB per MiB. What happens to all three tests?</p>
<p>Return to <strong>Qwen’s edit</strong> and choose the 8,192-slot question. The model proposed a different patch.</p>`,
			notes: `<p>The slot selector chooses which conversation supplied the edit. The tests always use all three counts. Your sliders run a separate calculation in the browser. The rest of the lesson follows the approved recording.</p><p>Try moving both sliders all the way to the right. All three tests pass. Why? Both numbers doubled, so the ratio stayed the same. The labels now make false claims about the units. To catch this we could check each constant separately.</p>`,
			controls: [
				slots,
				{
					type: 'select',
					id: 'file',
					label: 'Version to test',
					default: 'model',
					options: [
						{ value: 'original', label: 'Original' },
						{ value: 'model', label: 'Qwen’s edit' },
						{ value: 'mine', label: 'Your edit' }
					]
				},
				factor('kib_per_slot', 'rate', 'KiB per slot', 22.5),
				factor('kib_per_mib', 'unit', 'KiB per MiB', 1000)
			]
		},
		{
			id: 'retry',
			chapter: 'repair',
			scene: 'retry',
			title: 'What if the reply sounds right?',
			body: `<p>At 4,096 slots the tests told Qwen the file returned 92.16 MiB and the target was 90. Its reply reports 90. That sentence tells you the target. It gives you no proof of a repair.</p>
<p>Ask for one retry. Compare the proposed numbers. The harness can refuse a duplicate edit, stop and show you the failure. Try 8,192. Does the harness need another attempt?</p>`,
			notes: `<p>Our plan is to read the file, try a change and check the result. The harness enforces the order. The model chooses the numbers. When the tests failed the app sent this follow-up in the user role. “${retry}” Both retries repeated the edit. We stopped before a second write.</p><p>Read the 1,024-slot reply closely. “Per slot” changes the meaning. 22.5 MiB is the total for those slots.</p>`,
			controls: [
				slots,
				{
					type: 'toggle',
					id: 'again',
					label: 'Ask for one retry',
					default: false,
					disabled: (p) => !example(Number(p.slots)).editor.retry,
					help: 'Only failed tests trigger a retry.'
				}
			]
		},
		{
			id: 'handoff',
			chapter: 'review',
			scene: 'handoff',
			title: 'What should a reviewer see?',
			body: `<p>Give the review to a fresh call of the same model. A harness can delegate a job like this to a <strong>subagent</strong> with its own context and tools. Ours has no tools and sees only a review instruction and the note you choose.</p>
<p>At 4,096 slots, send the answer alone, then both the answer and the test log. Finally send just the log. When does Qwen spot the failure?</p>
<p>Use the actual test result to decide whether to accept the change. A second opinion can be wrong too.</p>`,
			notes: `<p>The review instruction is “${review}” The notes are three deliberate selections from the run. They illustrate what can get lost when a harness shortens a long history to fit the <a href="../local-model-memory/#context">context window</a>.</p><p>A file or saved progress note can persist between sessions. A fresh call only sees what the harness puts back into context. Saving a note or compressing a conversation leaves the model weights unchanged.</p>`,
			controls: [
				slots,
				{
					type: 'select',
					id: 'note',
					label: 'Send to the reviewer',
					default: 'answer',
					options: [
						{ value: 'answer', label: 'Answer' },
						{ value: 'both', label: 'Both' },
						{ value: 'log', label: 'Log only' }
					]
				}
			]
		},
		{
			id: 'trace',
			freeScroll: true,
			chapter: 'review',
			scene: 'trace',
			title: 'Which run would you accept?',
			essential: `<p>Set the question to 8,192 slots and try the coding harness. Find the first message from the test runner. Now compare 4,096 slots. Which change would you keep?</p>
<p>The model writes a request, the harness decides what happens and the tests check the result. A confident answer alone cannot do all three jobs.</p>`,
			body: `<p>Scrub through the messages. Can you find a run that both answered the question and left a working file? Check who wrote each message. A request comes from Qwen. The result comes from software that actually ran.</p>
<p>If two apps use the same model, compare what they put in context, what they allow it to do and how they check the result.</p>
<p><a href="./runs.json" download="agent-harnesses.json">Save all three experiments (JSON)</a>, including the files, denied writes, retries and reviews.</p>`,
			notes: `<p>This view follows the main conversation. The first call also includes the instructions and additions from step 2. The coding trace uses the approved branch. Token counts include template markers on input and the end marker on output. All calls used greedy decoding with a 96-token cap.</p>
<p>The 8,192-slot coding run reported 180 MiB and passed the three checks. These are our small local harnesses. For examples in larger coding tools, see <a href="https://openai.com/index/unrolling-the-codex-agent-loop/">how Codex handles tool calls</a> and <a href="https://code.claude.com/docs/en/how-claude-code-works">how Claude Code manages context</a>.</p>`,
			controls: [
				slots,
				harness,
				{
					type: 'range',
					id: 'event',
					label: 'Message in the run',
					min: 1,
					max: 4,
					default: 2,
					bounds: (p) => [1, p.harness === 'chat' ? 2 : 4]
				}
			]
		}
	]
};
