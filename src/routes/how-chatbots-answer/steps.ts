import type { ExplainerSpec } from '#lib/explainer/index.ts';
import { countryControl } from '#lib/local-model/replay.ts';
import { slowReply } from './story';

export const spec: ExplainerSpec = {
	slug: 'how-chatbots-answer',
	title: 'What happens when you ask a chatbot?',
	summary:
		'Follow a question about a capital city from your message to a reply. Try a follow-up with and without the first exchange, then choose where to go next.',
	chapters: [
		{ id: 'question', title: 'You send a message' },
		{ id: 'model', title: 'What the model does' },
		{ id: 'conversation', title: 'A conversation' }
	],
	steps: [
		{
			id: 'ask',
			chapter: 'question',
			title: 'What is on the other side?',
			scene: 'chat',
			body: `<p>You type a question and tap Send. A moment later, a line of text appears. Switch from France to Japan. Where did the new city name come from?</p>
<p>The <strong>chat app</strong> collects your message and displays the reply. Inside, it asks a <strong>language model</strong> what bit of text might come next. We downloaded this model and ran it on our own computer. It could answer without an internet connection.</p>`,
			notes: `<p>These are real replies from a small model called SmolLM2. We replay the first sentence of each recording here. The page itself never runs the model. Bigger models can give different answers, and chat apps can also connect to search engines and other tools.</p>`,
			controls: [countryControl]
		},
		{
			id: 'pieces',
			chapter: 'question',
			scene: 'pieces',
			title: 'The question comes apart',
			body: `<p>Move the slider across the question. Each coloured piece is a <dfn data-def="One piece of text a model reads or writes at a time.">token</dfn>. Here even the question mark gets a piece of its own.</p>
<p>A list called a vocabulary gives each piece a number. The same piece always gets the same number in this list. The model works with those numbers. The app turns them back into text for you.</p>`,
			notes: `<p>␣ marks a space at the start of a piece. A long word may take several pieces. You are looking at the words you typed. The app adds more pieces to mark who is speaking.</p>`,
			controls: [
				{ type: 'range', id: 'part', label: 'Inspect a piece', min: 1, max: 7, default: 6 }
			]
		},
		{
			id: 'practice',
			chapter: 'model',
			scene: 'practice',
			title: 'Where do the guesses come from?',
			prediction: {
				question:
					'You hide the city. Both examples end in “is”. What happens when you reveal “Japan is”?',
				choices: ['Both still fit', 'Only Tokyo fits'],
				answer: 1,
				why: 'Only the Tokyo example has that two-word ending. More context narrowed the choices.'
			},
			body: `<p>Cover the city names in two examples. If you see only “is”, either city fits. Let our little word counter see one more word. Which example still matches “Japan is”?</p>
<p>That is the idea behind learning from examples. During <strong>training</strong>, a language model tries to predict the next piece of real text, checks what came next and adjusts numbers inside it. Those numbers are called <strong>weights</strong>.</p>`,
			notes: `<p>We made this word game from the two recorded sentences. It counts exact endings. The model that actually wrote the replies learned patterns across much more text with a network of connected calculations. We don’t know whether it saw these exact sentences during training.</p>`,
			controls: [
				{
					type: 'select',
					id: 'clue',
					label: 'Words to use',
					default: 'short',
					options: [
						{ label: 'is', value: 'short' },
						{ label: 'Japan is', value: 'long' }
					]
				}
			]
		},
		{
			id: 'choose',
			chapter: 'model',
			scene: 'choose',
			title: 'Which piece would you choose?',
			body: `<p>Now return to the real model. It has already written most of a sentence. Take a guess at the next word. Each strip shows how much of the model’s vote went to one possible next piece.</p>
<p>We asked the app to choose the piece with the biggest share. Look at the runner-up for Japan. A model can give a wrong answer a share of the vote, and sometimes a wrong answer wins.</p>`,
			notes: `<p>The coloured bars show next-token probabilities out of 100, rounded for display. We show the three leading choices. Other pieces share what is left. These scores describe what text may follow. To check a fact, look it up in a reliable source.</p>`,
			controls: [countryControl]
		},
		{
			id: 'loop',
			chapter: 'model',
			scene: 'loop',
			title: 'How does one guess become a reply?',
			exercise: {
				goal: 'Find the choice that ends the Japan reply without adding any visible text.',
				hint: 'Watch the last two choices closely. A full stop still adds something you can see.',
				check: ({ turn }) => {
					const run = slowReply(Number(turn));
					if (run.finished)
						return {
							ok: true,
							message:
								'Choice 8 is the end marker. The app stops and the sentence looks just as it did at 7.'
						};
					return {
						ok: false,
						message:
							run.now === '.'
								? 'That dot is punctuation. Can the model choose one more piece?'
								: `“${run.now}” still adds text. Keep moving Pieces chosen.`
					};
				}
			},
			body: `<p>Let’s slow down the Japan recording. Start at one piece. The model chose “The”. Move one step. The app feeds “The” back in. Now the model picks “ capital”. Keep going past the full stop.</p>
<p>One special piece means <strong>end of reply</strong>. It adds no visible word. Using the learned numbers to make predictions is called <strong>inference</strong>. The numbers stay fixed throughout this reply.</p>`,
			notes: `<p>Another way to stop is to set a limit on how many new pieces the app may ask for. See the <a href="../local-inference/#stop">two stopping rules</a> in the recorded runs.</p>`,
			controls: [{ type: 'range', id: 'turn', label: 'Pieces chosen', default: 2, min: 1, max: 8 }]
		},
		{
			id: 'context',
			chapter: 'conversation',
			scene: 'chat',
			title: 'Does it remember what we asked?',
			comparison: {
				changed:
					'The app included the Japan exchange. The reply went from repeating the question to naming Paris.',
				fixed:
					'You still asked “And France?” The same model used the same learned numbers both times.'
			},
			body: `<p>Try asking just “And France?” Then let the app include the earlier exchange about Japan. The last question is the same. What changes in the reply?</p>
<p>The <strong>prompt</strong> is everything the app sends the model to start this reply. Your message is one part of it.</p>
<p>The text available to the model is its <strong>context</strong>. Sending earlier messages can make a conversation feel continuous. Here the app supplied the missing clue. The model’s weights stayed the same.</p>`,
			notes: `<p>Some products also store preferences or look up old messages. For this test we changed only the messages sent to the same model, with the same rule for choosing each piece. A different model might make sense of the short question on its own.</p>`,
			controls: [
				{ type: 'toggle', id: 'prior', label: 'Include the Japan exchange', default: false }
			]
		},
		{
			id: 'map',
			chapter: 'conversation',
			scene: 'guide',
			title: 'What would you like to try?',
			body: `<p>Choose a row in the picture or use “My goal”. Follow the arrow below to start that route.</p>
<p>These links open individual lessons.</p>
<p>To understand training, <a href="../learning-from-data/">fit a pattern to examples</a>. To run a model, start with <a href="../model-downloads/">the files on Hugging Face</a>.</p>
<p><a href="../prompting-and-evaluation/">Compare prompts</a> or see <a href="../fine-tuning/#before">the same model before and after practice</a>.</p>`,
			controls: [
				{
					type: 'select',
					id: 'goal',
					label: 'My goal',
					default: 'learn',
					options: [
						{ value: 'learn', label: 'Understand it' },
						{ value: 'run', label: 'Run it' },
						{ value: 'change', label: 'Change replies' }
					]
				}
			]
		}
	]
};
