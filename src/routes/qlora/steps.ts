import type { ExplainerSpec } from '#lib/explainer/index.ts';
import { testControl, measureControl } from '#lib/local-assistant/routing.ts';
import { formatControl, batchControl } from './model.ts';
export const spec: ExplainerSpec = {
	slug: 'qlora',
	title: 'QLoRA and training memory',
	summary:
		'Train a small adapter on a frozen four-bit model. Unpack a real weight, budget the work of learning and compare peak memory for a reply and an update.',
	chapters: [
		{ id: 'pack', title: 'Shrink the frozen part' },
		{ id: 'learn', title: 'Budget the training' },
		{ id: 'measure', title: 'Check the answers' }
	],
	steps: [
		{
			id: 'frozen',
			chapter: 'pack',
			scene: 'frozen',
			title: 'What can we shrink before training?',
			prediction: {
				question:
					'Only the adapter learns. Does the frozen model still need space in memory during the update?',
				choices: ['Yes', 'No'],
				answer: 0,
				why: 'Its numbers are still used in the forward calculation. Storing them as short codes leaves more space for the adjustable weights and the work of training.'
			},
			body: `<p>Last time we only trained the small LoRA adapter. The whole base model still had to fit. What if we kept a cheaper version of those frozen weights in memory?</p>
<p>Think of a ruler with only 16 marks. Store the code for a nearby mark in four bits. This rounding is <a href="../weight-quantization/#levels">quantization</a>. A group shares the numbers that put the marks back on the scale.</p>
<p>Switch between the original 16-bit numbers and our four-bit version. The 210 large tables got smaller. The token lookup table and the small tables used for normalising values stayed at 16 bits. Each group of codes also needs a scale and an offset.</p>`,
			notes: `<p>For the file behind the ruler, <a href="../model-downloads/?route=run">choose a download</a>, <a href="../model-files/?route=run">open its tables</a> and <a href="../weight-quantization/?route=run#error">measure the rounding error</a>. That Q4_0 example uses groups of 32. The training run here uses groups of 64.</p>
<p><strong>QLoRA</strong> trains an adapter through a frozen quantized model. Our version uses MLX with evenly spaced values in each group. The original paper describes a different four-bit format called NF4 as well as double quantization and paged optimizers. The numbers here are from our version. MB means one million bytes.</p>`,
			controls: [formatControl]
		},
		{
			id: 'group',
			chapter: 'pack',
			scene: 'group',
			title: 'Read one group of 64 weights',
			body: `<p>This training format shares a scale and offset across 64 weights. The Q4_0 download grouped 32 weights with one scale. Both use four-bit codes. Here is the weight we inspected in the LoRA lesson. Move the slider. Each four-bit code selects one of 16 levels. Multiply the code by the shared scale and add the offset. How close is that to the original?</p>
<p>Here the scale is negative, so a larger code gives a smaller number. We used 32 bytes for the codes and four more for the two shared numbers. That works out at <strong>4.5 bits per weight</strong> in these tables.</p>`,
			notes: `<p>The original model stores these entries as bfloat16, or BF16. The values shown here were packed with MLX in affine mode. The <a href="../weight-quantization/">Q4_0 file</a> in the earlier inference lesson groups 32 entries with a different rule. Two formats called “four-bit” can store different numbers.</p>`,
			controls: [
				{ type: 'range', id: 'position', label: 'Weight in the group', min: 1, max: 64, default: 1 }
			]
		},
		{
			id: 'state',
			chapter: 'learn',
			scene: 'state',
			title: 'Which numbers change during learning?',
			body: `<p>Follow one update. The frozen weights take part in the calculation. The adapter uses 32-bit numbers. Each adjustable number also gets a <strong>gradient</strong>, a signal for how changing it would affect the loss.</p>
<p>Our optimizer, AdamW, keeps two running summaries per adjustable number. They help set the direction and size of future updates. Count the adapter, the gradients and that extra state together.</p>`,
			notes: `<p>The optimizer tracks averages of gradients and of squared gradients, with 12 more bytes of shared state in this run. The drawing counts these arrays once each. Their lifetimes need not line up exactly with the peak. The frozen parameters have no corresponding optimizer slots here.</p>`,
			controls: [
				{
					type: 'range',
					id: 'part',
					label: 'Include up to',
					min: 1,
					max: 3,
					default: 3,
					format: (n) => ['Adapter', 'Gradients', 'Optimizer'][n - 1]
				}
			]
		},
		{
			id: 'batch',
			chapter: 'learn',
			scene: 'batch',
			title: 'Why does a larger batch cost more?',
			body: `<p>An <strong>activation</strong> is a result inside the model. During training we need intermediate results to work back from the loss. Pick one chat, then four. Each input in this batch occupies 102 token positions including any padding.</p>
<p>One table of 576 numbers per position now takes four times as much memory. Changing the batch leaves the number of trainable weights alone. It can change the size of many temporary tables.</p>`,
			notes: `<p>We measured the size of one real bfloat16 array at the embedding output. Use it as an example of how a table grows. The runner may keep, discard or recompute other results. The peak also includes working buffers and other allocations.</p>`,
			controls: [batchControl]
		},
		{
			id: 'peak',
			chapter: 'learn',
			scene: 'peak',
			title: 'Would one reply and one update both fit?',
			body: `<p>Give the model a 650 MB allowance. With four chats, switch between the two bases. Both could answer the demo question within that allowance. Only the four-bit run stayed under it during training.</p>
<p>Change the batch and the allowance. The five dots are separate measurements. Each bar ends at the middle reading, the <strong>median</strong>. The dashed line compares the highlighted reading to your allowance. With reduced motion it compares the median.</p>
<p>With one chat the ranges can overlap. A weights file alone can’t predict either peak.</p>`,
			notes: `<p>We measured peak active MLX memory after loading and warming up on one Apple M6. A reply used 93 input tokens and generated 13 including the end marker. Training measured the second update with 102 positions per chat. Each dot used a fresh process. Ranges exclude cached buffers, loading and the rest of the system. Leave spare room on a real machine.</p>`,
			controls: [
				formatControl,
				batchControl,
				{
					type: 'range',
					id: 'budget',
					label: 'Memory allowance',
					min: 200,
					max: 900,
					step: 10,
					unit: ' MB',
					default: 650
				}
			]
		},
		{
			id: 'test',
			chapter: 'measure',
			scene: 'test',
			title: 'Can the smaller model learn the job?',
			body: `<p>We trained a fresh rank-eight adapter on top of the four-bit base, using the same 80 chats. This time the validation questions favoured four passes. Compare the four-bit model before and after that training.</p>
<p>Try question 7 about sending plain text. The new answer correctly suggests checking the chat format. Now try question 15. What did this model miss about running a cached file offline?</p>`,
			notes: `<p>Each coloured dash counts one generated token, including the end marker if chosen. Both rows play at the same pace to compare lengths.</p><p>The two runs used the same set of questions, prompt, optimizer settings and checkpoint selection rule. This version never trained the packed codes. During backpropagation, signals pass through the operations that use those codes to reach the trainable parts.</p>`,
			controls: [testControl(7)]
		},
		{
			id: 'scores',
			chapter: 'measure',
			scene: 'tally',
			title: 'Does four-bit training win?',
			body: `<p>The four-bit version sent 11 of 15 questions to the right lesson. The regular adapter got nine. Compare columns 2 and 7. Both of those choices improved. The two versions were still wrong on the same four questions.</p>
<p>Two extra hits in one small test are weak evidence. The runs used different checkpoints. Repeat with other seeds, more questions and the kinds of mistakes that matter for your own job before choosing a method.</p>`,
			notes: `<p>“Four-bit base” uses the instruction before tuning. “LoRA” uses the original base with the regular adapter. “Four-bit + LoRA” uses the newly trained adapter with the four-bit base. We graded all three on the same held-out questions, including Other.</p>`,
			controls: [measureControl]
		}
	]
};
