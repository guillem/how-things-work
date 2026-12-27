import type { Control, ExplainerSpec } from '#lib/explainer/index.ts';
import { countryControl, example } from '#lib/local-model/replay.ts';
import { original } from '#lib/local-model/smol.ts';
const history: Control = {
	type: 'toggle',
	id: 'history',
	label: 'Include the previous exchange',
	default: true
};
export const spec: ExplainerSpec = {
	slug: 'chat-templates',
	title: 'From chat messages to tokens',
	summary:
		'Wrap a question in the model’s own chat template, inspect the token IDs and see what changes when the assistant cue is missing.',
	chapters: [
		{ id: 'chat', title: 'From a message to a prompt' },
		{ id: 'read', title: 'What the model sees' },
		{ id: 'remember', title: 'Another turn' }
	],
	steps: [
		{
			id: 'question',
			chapter: 'chat',
			scene: 'opening',
			title: 'The same question, two very different results',
			body: `<p>You type a question. Does the model receive exactly those words? Switch between plain text and a chat. In this recorded run of SmolLM2, sending the words alone made the model choose an end marker immediately. As a chat it answered the question.</p>
<p>Remember the <strong>prompt</strong>, everything the app sends to start a reply? The question about France or Japan takes seven tokens on its own. The default chat adds instructions and markers, bringing the prompt to 37 tokens.</p>
<p>The weights, question and decoding settings stayed the same. The change came <strong>before the first prediction</strong>.</p>`,
			notes: `<p>These are replays from the Q4_0 GGUF with llama.cpp. We show the first sentence when there is one. We picked the highest-scoring token at each step. This small model’s behaviour is an example. Other prompts, models and versions can respond differently to plain text.</p>`,
			controls: [
				countryControl,
				{
					type: 'select',
					id: 'form',
					label: 'Send the question as',
					default: 'chat',
					options: [
						{ label: 'Plain text', value: 'raw' },
						{ label: 'Chat', value: 'chat' }
					]
				}
			]
		},
		{
			id: 'roles',
			chapter: 'chat',
			scene: 'roles',
			title: 'Who is speaking?',
			body: `<p>A chat starts as messages with roles. The <strong>system</strong> sets instructions, the <strong>user</strong> asks a question and the <strong>assistant</strong> replies. A <dfn data-def="A model-specific recipe for joining messages into one string, with separators and role labels.">chat template</dfn> writes these roles and messages in the format the model learned.</p>
<p>SmolLM2 inserts a default system message if you leave one out. Supply your own short instruction and watch the token count change. Every ↵ marks a newline. A line that wraps without one continues the same sentence.</p>`,
			notes: `<p>We use the format in <a href="https://huggingface.co/${original.repo}/blob/${original.revision}/tokenizer_config.json">this model’s tokenizer configuration</a> and checked the result against the GGUF runtime. Some templates allow other roles or combine messages. Use the template that goes with the checkpoint.</p>`,
			controls: [
				countryControl,
				{
					type: 'select',
					id: 'instruction',
					label: 'System message',
					default: 'default',
					options: [
						{ label: 'Model default', value: 'default' },
						{ label: 'Answer briefly.', value: 'brief' }
					]
				}
			]
		},
		{
			id: 'ids',
			chapter: 'read',
			scene: 'inspect',
			title: 'One boundary can be one token',
			prediction: {
				question:
					'We send only “And France?” after asking about Japan. If the earlier exchange is missing, what changes first?',
				choices: ['The input IDs', 'The trained weights'],
				answer: 0,
				why: 'The prompt loses the earlier tokens. The model can produce a different answer without learning any new weights. Use the switch on the next screen to check.'
			},
			body: `<p>Read the default chat as a list of <dfn data-def="The integer a tokenizer assigns to a piece of text or a special marker.">token IDs</dfn>. Here <strong>&lt;|im_start|&gt;</strong> has ID 1. Turn off special handling. Exactly the same characters now take seven pieces just to spell that first marker.</p>
<p>Turn it back on and move to position 24. That’s where “What” begins. The symbol ␣ makes a leading space visible. The symbol ↵ stands for a newline. Positions start at zero.</p>`,
			notes: `<p>With the default system message we measured 37 IDs with special markers and 66 when treating the markers as ordinary text. Both lists reconstruct the same characters. The model receives different numbers. When a chat API accepts messages, let it apply its template once. When preparing a prompt yourself, follow the <a href="https://huggingface.co/docs/transformers/chat_templating">tokenizer’s instructions</a> to avoid adding control tokens twice.</p>`,
			controls: [
				countryControl,
				{ type: 'toggle', id: 'special', label: 'Recognize special markers', default: true },
				{
					type: 'range',
					id: 'position',
					label: 'Position in the prompt',
					min: 0,
					max: 65,
					default: 0,
					bounds: (p) => {
						const sample = example(p.country);
						return [0, (p.special ? sample.chat.prompt : sample.literal).length - 1];
					}
				}
			]
		},
		{
			id: 'cue',
			chapter: 'read',
			scene: 'roles',
			title: 'Leave the assistant’s turn open',
			body: `<p>After the user message ends, this template writes a start marker, the word “assistant” and a newline. That costs <strong>four tokens</strong> because the role name splits into two. Now the next prediction can start the answer.</p>
<p>Remove the cue. In this recording the model spends its first four predictions writing the missing cue itself. It has four fewer chances to write the answer under the same output limit.</p>`,
			notes: `<p>The coloured strips show the end of the actual prompt and the first four sampled IDs. The model can also continue a previous role or stop if the prompt is formatted differently. Some models need no assistant cue. Chat clients typically handle it for you.</p>`,
			controls: [
				countryControl,
				{ type: 'toggle', id: 'cue', label: 'Append the assistant cue', default: true }
			]
		},
		{
			id: 'history',
			chapter: 'remember',
			scene: 'turn',
			title: 'Where did the previous answer go?',
			comparison: {
				changed:
					'Removing the earlier exchange shortened the prompt and changed the reply to “And France?”',
				fixed:
					'The last question and the model weights stayed the same. Turning history off didn’t retrain the model.'
			},
			essential: `<p>Remember “And France?” Switch the earlier exchange off. The last question stays the same, but the recorded reply changes. Compare the input pieces.</p>
<p>The app can send the earlier messages again or reuse matching work for a shared beginning. Both are ways to supply context during a reply. Neither requires training.</p>`,
			body: `<p>Now ask “And France?” after asking about Japan. Switch off the previous exchange. The recorded answer changes even though the last question doesn’t.</p>
<p>The earlier messages are <strong>part of the next prompt</strong>. A program can send them again, or keep compatible cached work for the shared beginning. Chatting hasn’t trained a new version of the model.</p>`,
			notes: `<p>Both examples use SmolLM2’s default system message and the assistant cue. The previous exchange contains a user question and a completed assistant reply, each with its own boundary markers. We sent the entire prompt each time and disabled prefix reuse in the recording. A client can also save a transcript on disk independently of the model.</p>`,
			controls: [history]
		},
		{
			id: 'room',
			chapter: 'remember',
			scene: 'turn',
			title: 'Make room for the reply',
			body: `<p>Try a deliberately tiny 64-token window. With history on, the prompt uses 58 slots. Even a request for 16 more tokens leaves just six slots for the answer. Count the period and the final end marker too.</p>
<p>Give the conversation more room or omit the old exchange. Removing history saves space and can change what the question means. Before a long chat, count the <strong>formatted prompt</strong> and leave space for the reply.</p>`,
			notes: `<p>This is a planning exercise. We reserve one slot per predicted token and show the prefix of a recorded reply that fits. The real runs used 1,024 slots. Different clients may reject a request, truncate history or shift the window. An output limit is a ceiling. The model can stop before it reaches that ceiling.</p>`,
			controls: [
				history,
				{
					type: 'select',
					id: 'context',
					label: 'Window for this exercise',
					default: '64',
					options: [
						{ label: '64 slots', value: '64' },
						{ label: '128 slots', value: '128' },
						{ label: '1,024 slots', value: '1024' }
					]
				},
				{
					type: 'range',
					id: 'allow',
					label: 'Requested reply tokens',
					min: 1,
					max: 16,
					default: 16
				}
			]
		}
	]
};
