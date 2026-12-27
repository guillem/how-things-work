import type { Control, ExplainerSpec } from '#lib/explainer/index.ts';
import { conversion } from '#lib/local-model/smol.ts';
import { choices, decoded, precision } from './rounding';

const bits: Control = {
	type: 'select',
	id: 'bits',
	label: 'Bits per code',
	default: '4',
	options: ['2', '4', '8'].map((value) => ({ value, label: value + ' bits' }))
};
const column: Control = {
	type: 'range',
	id: 'column',
	label: 'Column in the actual file',
	min: 0,
	max: 63,
	default: 4
};
export const spec: ExplainerSpec = {
	slug: 'weight-quantization',
	title: 'Weight quantization',
	summary:
		'Unpack two weights from a byte, see what the shared scale costs and measure how rounding changes a calculation in a real model.',
	chapters: [
		{ id: 'round', title: 'Choose a scale' },
		{ id: 'read', title: 'Unpack a real block' },
		{ id: 'trade', title: 'What does it cost?' }
	],
	steps: [
		{
			id: 'levels',
			chapter: 'round',
			scene: 'scale',
			title: 'Fewer places to land',
			prediction: {
				question:
					'Two different weights round to the same mark on the same ruler. What can we recover from the code and scale?',
				choices: ['Two original values', 'One shared value'],
				answer: 1,
				why: 'Both now have the same code. The scale puts the mark back on the ruler, but the original differences are gone.'
			},
			essential: `<p>Follow <strong>column 4</strong> in the first query row of layer 0. Its weight is 1.171875. Imagine a ruler with just a few marks. We can store the nearest mark’s short code and keep the spacing (the <strong>scale</strong>) once for 32 weights. This rounding is <strong>quantization</strong>.</p>
<p>Four bits give 16 possible codes. Our practice ruler uses 15 marks, with zero in the middle. Column 4 sets the end of this ruler, so it lands exactly on a mark. Try column 20 with two bits, then eight. Return to 4 bits and column 4 to compare with the download.</p>`,
			body: `<p>Imagine a ruler with only a few marks. Round each weight to a nearby mark and store the mark’s short code. This is <strong>quantization</strong>. Here a group of weights shares one <dfn data-def="The spacing between adjacent marks on this ruler.">scale</dfn>. Multiply a signed code by that scale to recover an approximate weight.</p>
<p>Try a simple rule on 32 real query weights from SmolLM2. Round each weight to the nearest mark. At two bits, where does column 1 land? Try eight bits. Moving past column 31 starts the next group with its own spacing.</p>`,
			notes: `<p>For this experiment we space marks evenly from the negative to the positive of the largest magnitude, keeping zero exactly. Four bits have 16 possible codes. We use 15 of them, −7 through +7. This teaching rule leaves one unused. The actual file uses a different rule, which we’ll decode in a moment.</p>`,
			controls: [bits, { ...column, label: 'Column to follow' }]
		},
		{
			id: 'outlier',
			chapter: 'round',
			scene: 'scale',
			title: 'One large weight moves every mark',
			body: `<p>Imagine the largest weight in this group grew. Increase column 4 to eight times its size. With four bits, <strong>28 of 32</strong> values now round to zero. The other weights didn’t move, but their nearest marks did.</p>
<p>Switch to groups of eight. Each group can set its own spacing. Only one group has to accommodate the outlier. The price is storing four scales instead of one.</p>`,
			notes: `<p>The original weights are the horizontal ticks. Solid bars show the rounded values. The vertical scale adjusts to contain the outlier. Mean absolute error is the average distance between each tick and its bar. The size change here is hypothetical and leaves the sample used in later steps alone.</p>`,
			controls: [
				{
					type: 'range',
					id: 'gain',
					label: 'Multiply column 4',
					min: 1,
					max: 8,
					default: 4,
					unit: '×'
				},
				{
					type: 'select',
					id: 'group',
					label: 'Weights per scale',
					default: '32',
					options: [
						{ label: '32 together', value: '32' },
						{ label: 'Groups of 8', value: '8' }
					]
				},
				bits
			]
		},
		{
			id: 'nibbles',
			chapter: 'read',
			scene: 'block',
			title: 'Two weights share one byte',
			body: `<p>Now open the actual <strong>Q4_0</strong> file. Its first query block has a two-byte scale followed by 16 bytes of codes. Each byte carries two four-bit halves. The high half is on the left. The low half is on the right.</p>
<p>Try columns 4 and 20. Both use byte <strong>80</strong> in hexadecimal. Column 4 reads the low half, code 0. Column 20 reads the high half, code 8.</p>`,
			notes: `<p>Column numbers start at zero. Byte 0 of the code area holds columns 0 and 16. Byte 15 holds 15 and 31. Column 32 begins a new block with a new scale. The drawing shows all eight bits of the selected byte, written most significant first.</p>`,
			controls: [column]
		},
		{
			id: 'error',
			chapter: 'read',
			scene: 'block',
			title: 'Recover a number and measure the miss',
			exercise: {
				goal: 'Find a negative weight that became zero in the Q4_0 file.',
				hint: 'Check the original sign and the file reading. Try columns near 20. The practice ruler has its own rounding rules.',
				check: ({ column }) => {
					const { source, value } = decoded[Number(column)];
					if (value !== 0)
						return {
							ok: false,
							message:
								'The file still gives a nonzero value here. Move the column slider to find a zero.'
						};
					if (source >= 0)
						return {
							ok: false,
							message:
								'You found a zero, but the original was positive. Look for an original with a minus sign.'
						};
					return {
						ok: true,
						message: `Column ${column} went from ${precision(source)} to zero. Several different weights can end up at that same mark.`
					};
				}
			},
			essentialControls: [{ ...bits, label: 'Practice ruler only' }, column],
			comparison: {
				changed:
					'A different rule gave column 4 a different value. In the actual file, each code is four bits and the spacing comes from the file.',
				fixed:
					'We read the same position in the same query table. Moving the practice ruler leaves those saved bytes alone.'
			},
			essential: `<p>Rounding can change the scores for the next token. To see whether it matters, compare replies to the same questions.</p>
<p>Look at the <strong>same weight</strong> on the practice ruler and in the Q4_0 file. At column 4, about <strong>1.17 becomes 1.09</strong> in the file. Change the ruler’s bits. Which reading stays fixed?</p>
<p>Open “Go deeper” below for the arithmetic or <a href="./#dot">compare two sums</a> using the same inputs and different versions of the weights.</p>`,
			body: `<p>The decoder subtracts eight from the code and multiplies by the block’s scale. This particular scale is negative. At column 4, zero becomes −8 and two negatives multiply to give <strong>1.091796875</strong>. The original was 1.171875.</p>
<p>Compare column 20. Code 8 gives zero for any scale. Move past 31 to see a new block. Several original numbers can map to the same code, so unpacking can’t restore the lost detail.</p>`,
			notes: `<p>These are the first two blocks of <strong>blk.0.attn_q.weight</strong> in the <a href="https://huggingface.co/${conversion.repo}/tree/${conversion.revision}">bartowski conversion</a> of SmolLM2-135M-Instruct. The scales are half-precision floats. We follow the <a href="https://github.com/ggml-org/llama.cpp/blob/7b923e60a/ggml/src/ggml-quants.c">GGML Q4_0 decoder</a>. Other formats use different layouts and may store offsets as well.</p>`,
			controls: [column]
		},
		{
			id: 'dot',
			chapter: 'trade',
			scene: 'impact',
			title: 'What changes in a calculation?',
			body: `<p>A layer multiplies each weight in a row by one input and adds the products. Trace the running sum twice with the same input. One line uses the original weights, the other uses the unpacked ones.</p>
<p>Try the first 32 products with all ones, then alternate the signs. The errors can cancel or reinforce one another. <strong>One row can’t tell you how good the answers will be.</strong> For that, compare both models on prompts you care about.</p>`,
			notes: `<p>These 64 positions are part of a 576-wide row. The three inputs are synthetic probes. The third uses the original weights themselves as the input for both runs. We accumulate in JavaScript numbers to isolate weight rounding. Hardware can introduce further rounding, including when it compresses activations.</p>`,
			controls: [
				{
					type: 'select',
					id: 'probe',
					label: 'Test input',
					default: 'ones',
					options: [
						{ label: 'All ones', value: 'ones' },
						{ label: 'Alternate ±1', value: 'alternate' },
						{ label: 'Original row', value: 'weights' }
					]
				},
				{ type: 'range', id: 'count', label: 'Products included', min: 1, max: 64, default: 32 }
			]
		},
		{
			id: 'cost',
			chapter: 'trade',
			scene: 'impact',
			title: 'Why a four-bit file is bigger than expected',
			essential: `<p>Eight bits fit in a byte, so two four-bit codes fit side by side. If that were all we needed, 134.5 million weights would fit in about 67 MB.</p>
<p>The real <strong>Q4_0</strong> download is <strong>91.9 MB</strong>. Each group needs a scale, some tables use more bits and the file has a directory. Compare it with the f16 version. Where will the conversation go when the program starts?</p>`,
			body: `<p>Four bits for each of 134.5 million weights would take 67.3 MB. A Q4_0 block needs <strong>18 bytes for 32 weights</strong> with its scale. That’s 4.5 bits each, even before accounting for the rest of the file.</p>
<p>In this download the large token table uses eight-bit codes, three matrices use Q4_1 and the normalization weights stay at 32 bits. Include the header and the file reaches <strong>91.9 MB</strong>. Compare other downloads from the same repository.</p>
<p>Even with four-bit weights, a runtime can store the conversation’s <a href="../local-model-memory/#pair">keys and values</a> at 16 bits per number. Those two precision settings are independent.</p>`,
			notes: `<p>The file name describes a recipe. Even the two four-bit choices here use different recipes. The bars show the published file sizes in decimal MB. Bits per weight divides the <em>entire</em> file by the parameter count. Savings compare against the f16 GGUF. A smaller file needn’t run faster if your hardware lacks an efficient way to multiply those blocks.</p>`,
			controls: [
				{
					type: 'select',
					id: 'variant',
					label: 'GGUF file',
					default: 'Q4_0',
					options: choices.map((value) => ({ value, label: value }))
				}
			]
		}
	]
};
