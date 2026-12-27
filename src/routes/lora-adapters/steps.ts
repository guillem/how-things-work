import type { ExplainerSpec } from '#lib/explainer/index.ts';
import { testControl } from '#lib/local-assistant/routing.ts';
import { cellControl, projectionControl } from './model.ts';
export const spec: ExplainerSpec = {
	slug: 'lora-adapters',
	title: 'LoRA adapters',
	summary:
		'Trace a real change to one weight through two small tables. Change the rank to count the numbers you would train, then switch the adapter off and on.',
	chapters: [
		{ id: 'update', title: 'A second calculation' },
		{ id: 'trace', title: 'Open the adapter' },
		{ id: 'load', title: 'Use the new skill' }
	],
	steps: [
		{
			id: 'branch',
			chapter: 'update',
			scene: 'branch',
			title: 'How did we tune a frozen model?',
			prediction: {
				question:
					'The base table stays fixed. We switch the trained adapter off for the same question. Which correction remains active?',
				choices: ['The learned correction', 'None'],
				answer: 1,
				why: 'The extra tables add their correction beside the original. Turning that branch off leaves the base calculation. Try switching it on the last screen.'
			},
			body: `<p>Inside our model a table of weights turns a row of numbers into a new row. We froze the table. Beside it we put two smaller tables, A and B. They learn a correction to add to the original result. Together they form a <strong>LoRA adapter</strong>.</p>
<p>Switch from the start to the trained version. At the start every entry in B was zero. Even with random numbers in A the correction was zero. What changed after two passes through the chats?</p>`,
			notes: `<p>LoRA stands for low-rank adaptation. For one input coordinate set to one and the rest set to zero, we follow its contribution to one output. This example uses the first entry in the final layer’s query projection. We display the mathematical effect of the two branches. The runner can add them without writing a new table of weights.</p>`,
			controls: [
				{ type: 'toggle', id: 'learned', label: 'After two training passes', default: false }
			]
		},
		{
			id: 'rank',
			chapter: 'update',
			scene: 'budget',
			title: 'How narrow can the middle be?',
			body: `<p>The original query table has 576 inputs and 576 outputs. A squeezes those inputs down to eight numbers and B spreads them back out. That middle width is the <strong>rank setting</strong>. It limits how many independent directions the correction can use.</p>
<p>Double the rank. The adjustable part doubles. Now switch to Value, which has fewer outputs. We fitted both tables in each of 30 layers. The whole adapter has 460,800 adjustable weights at rank eight.</p>`,
			notes: `<p>A query helps a token decide which earlier tokens matter. A value carries information it can collect from them. For rank r, A holds 576 × r numbers and B holds r × the output width. The rank of the product is at most r. Only rank eight was trained here. A larger count alone cannot predict a better answer.</p>`,
			controls: [
				projectionControl,
				{
					type: 'range',
					id: 'rank',
					label: 'Rank for the estimate',
					min: 4,
					max: 64,
					step: 4,
					default: 8
				}
			]
		},
		{
			id: 'entry',
			chapter: 'trace',
			scene: 'entry',
			title: 'Find one correction',
			body: `<p>Back to the <strong>trained rank of eight</strong>. Here is a six-by-six corner of a much larger table in layer 30. Each square shows how much the adapter adds or subtracts at that position. Choose a square and try the other table.</p>
<p>The same eight columns of A contribute to every output. That’s how a small number of new weights can affect many places in the original calculation.</p>`,
			notes: `<p>Rows are inputs and columns are outputs here. Some model files store the original table the other way round. The sample shows the first six inputs and outputs, with changes drawn on the same colour scale for both tables.</p>`,
			controls: [projectionControl, cellControl]
		},
		{
			id: 'sum',
			chapter: 'trace',
			scene: 'sum',
			title: 'Where did that number come from?',
			body: `<p>Keep your square. Take its row in A and its column in B. Pair up their eight numbers and multiply each pair. The bars show the products. Values on opposite sides of zero can cancel.</p>
<p>Try Query, row 3, column 5. The first five products add up to a positive number. Stop the green sum at different pairs. Which one tips it below zero? Double the final sum to get the correction.</p>`,
			notes: `<p>The browser uses the saved numbers and keeps extra precision in the arithmetic. We also recorded a matrix product on the training device. For the first query entry the browser gives +0.056142 and the device gives +0.056111. The last digits can vary with precision and the order of operations. This is a calculation of the correction, separate from the recorded text replies.</p>`,
			controls: [
				projectionControl,
				cellControl,
				{ type: 'range', id: 'term', label: 'Sum through pair', min: 1, max: 8, default: 8 }
			]
		},
		{
			id: 'file',
			chapter: 'load',
			scene: 'file',
			title: 'Can the small file run by itself?',
			body: `<p>The saved adapter takes about 1.86 MB. Its 120 tables contain 460,800 numbers at four bytes each. A small header gives their names and shapes. Where are the other 134 million weights?</p>
<p>Try loading the adapter alone. Pair it with the original model and revision. Another checkpoint can have the same shapes and still interpret the update differently.</p>`,
			notes: `<p>We used the original SmolLM2-135M-Instruct weights and kept the adapter separate. This count covers two weight files. A runner also needs configuration and a matching tokenizer. The adapter settings, including which tables to update and the multiplier, must agree with training.</p>`,
			controls: [
				{
					type: 'select',
					id: 'base',
					label: 'Base weights',
					default: 'none',
					options: [
						{ value: 'none', label: 'None' },
						{ value: 'different', label: 'Other revision' },
						{ value: 'original', label: 'Original' }
					]
				}
			]
		},
		{
			id: 'switch',
			chapter: 'load',
			scene: 'switch',
			title: 'Switch the adapter off and on',
			body: `<p>Keep the question fixed and enable the adapter. The prompt stays the same. The change to the model’s predictions can change the very first token. From there each new piece also changes the next prediction.</p>
<p>Try question 15. The adapter learned how to give us a tidy answer, including when it sends a reader to the wrong lesson. A small file can change behaviour without fixing every mistake.</p>`,
			notes: `<p>We recorded both versions locally. With the adapter’s multiplier set to zero, all 16 replies matched the original model again. The controls replay those observations. No model or adapter is loaded on this device.</p>`,
			controls: [
				{ type: 'toggle', id: 'enabled', label: 'Enable rank-eight adapter', default: false },
				testControl(0, true)
			]
		}
	]
};
