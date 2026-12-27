import type { Control, ExplainerSpec } from '#lib/explainer/index.ts';
import { smol } from '#lib/local-model/tensors.ts';
import { original, conversion } from '#lib/local-model/smol.ts';
const format: Control = {
	type: 'select',
	id: 'format',
	label: 'Open a file',
	default: 'safetensors',
	options: [
		{ label: 'Safetensors', value: 'safetensors' },
		{ label: 'GGUF · Q4_0', value: 'gguf' }
	]
};
const layer: Control = {
	type: 'range',
	id: 'layer',
	label: 'Layer number',
	min: 0,
	max: smol.layers - 1,
	default: 0
};
const matrix: Control = {
	type: 'select',
	id: 'matrix',
	label: 'Matrix in that layer',
	default: 'q',
	options: [
		{ label: 'Query', value: 'q' },
		{ label: 'Key', value: 'k' },
		{ label: 'Down', value: 'down' }
	]
};
const column: Control = {
	type: 'range',
	id: 'column',
	label: 'Column in the first row',
	min: 0,
	max: 63,
	default: 4
};
export const spec: ExplainerSpec = {
	slug: 'model-files',
	title: 'Inside a model file',
	summary:
		'Open the directory of a real model, count the weights in its layers and follow one number from a named tensor to its bytes on disk.',
	chapters: [
		{ id: 'map', title: 'A directory of numbers' },
		{ id: 'layers', title: 'Find a matrix' },
		{ id: 'bytes', title: 'Read the bytes' }
	],
	steps: [
		{
			id: 'header',
			chapter: 'map',
			scene: 'overview',
			title: 'A file with a table of contents',
			essentialControls: [{ ...format, default: 'gguf' }],
			comparison: {
				changed:
					'The file format and the space used to store each table can change. Q4_0 rounds many weights.',
				fixed: 'Both versions describe the same 272 tables with the same shapes.'
			},
			essential: `<p>Open the <strong>91.9 MB Q4_0 GGUF</strong> from the download lesson. The directory at the front tells the program where to find each collection of numbers and how to read it. Each collection is a <strong>tensor</strong>, like a row, a table or a stack of tables.</p>
<p>Switch to Safetensors, the original 269.1 MB weights file. Count the tensors in each. How can the same number of tables take less space?</p>`,
			body: `<p>Open the SmolLM2 weights in a text editor and most of the file looks like noise. A loader reads the beginning first. It finds a list of <dfn data-def="A named array of numbers. A vector has one dimension, a matrix has two.">tensors</dfn>, their shapes, the way their numbers are stored and where each array begins.</p>
<p>Switch files. The <strong>same 272 arrays</strong> take very different amounts of space. The GGUF also carries settings, tokenizer data and a chat template.</p>`,
			notes: `<p>The original <a href="https://huggingface.co/${original.repo}/tree/${original.revision}">Safetensors checkpoint</a> starts with an eight-byte length and 30,528 bytes of JSON. The program finds architecture settings in config.json alongside it. The <a href="https://huggingface.co/${conversion.repo}/tree/${conversion.revision}">converted GGUF</a> starts with a format signature, version, counts, metadata and its array directory. Here the payload begins at byte 1,785,952, including alignment.</p>`,
			controls: [format]
		},
		{
			id: 'table',
			chapter: 'map',
			scene: 'overview',
			title: 'One table does two jobs',
			prediction: {
				question:
					'One token has a higher ID than another. Based on those IDs alone, how likely is it to come next?',
				choices: ['More likely', 'Less likely', 'We can’t tell'],
				answer: 2,
				why: 'An ID tells the program where to look. The model scores tokens using their learned lists and the text it has seen.'
			},
			essential: `<p>For SmolLM2, “␣Japan” has ID 3085. Row 3085 holds <strong>576 learned numbers</strong>. GPT‑2 used 768 per row. Each model has its own vocabulary and row width.</p>
<p>SmolLM2 uses the table again to score possible next tokens. Turn sharing off. How much space would a second copy take?</p>`,
			body: `<p>In the question about Japan, ID 3085 tells SmolLM2 where to find the piece “␣Japan”. The number is a row address. The row holds what the model learned.</p>
<p>Each of the 49,152 possible tokens has a row of 576 numbers. To read a token the model looks up its row. To predict the next token it scores the final state against <strong>every</strong> row.</p>
<p>This model shares the same table at both ends. Turn sharing off to see how many numbers a second independent table would add. The label “135M” rounds the real total.</p>`,
			notes: `<p>The <a href="https://huggingface.co/${original.repo}/blob/${original.revision}/config.json">configuration</a> calls this weight tying. The output uses the transpose of the input table. Sharing parameters saves storage even though both operations still happen. The extra table is a hypothetical comparison.</p>`,
			controls: [
				{ type: 'toggle', id: 'tied', label: 'Share input and output weights', default: true }
			]
		},
		{
			id: 'layers',
			chapter: 'layers',
			scene: 'directory',
			title: 'Follow one layer',
			essential: `<p>SmolLM2 has 30 layers. At each one, tables turn the same input into a query to ask with, keys to match and values to carry forward.</p>
<p>Switch from Query to Key. Both take in 576 numbers. The query table puts out 576 and the key table just 192.</p>
<p>Next we’ll zoom in on <strong>layer 0, Query, row 0, column 4</strong>. Counting starts at zero, so that’s the fifth weight in the first row. Its original value is about <strong>1.17</strong>.</p>`,
			body: `<p>Between input and output, 30 layers use different sets of weights. In each one a query looks for information, a key helps it find a match and a value carries the information. Those are different projections of the same input.</p>
<p>Switch from <strong>Query</strong> to <strong>Key</strong>. SmolLM2 shares three key heads among nine query heads. Both take 576 numbers in, but the key produces only 192. Try <strong>Down</strong>, which shrinks the feed-forward layer back to width 576.</p>`,
			notes: `<p>Each head has width 64. One layer has query, key, value and output projections, three feed-forward matrices and two normalization vectors. Together that is nine arrays. Add the token table and one final normalization vector to get 30 × 9 + 2 = 272. The drawing groups the entries into tiles to show the proportions of the matrices.</p>`,
			controls: [layer, matrix]
		},
		{
			id: 'offsets',
			chapter: 'layers',
			scene: 'directory',
			title: 'A byte address finds the right weights',
			body: `<p>Ask for layer 2, then layer 10. The lookup jumps <em>backwards</em> in both files. The exporter wrote names in text order, so “10” comes before “2”. The model still runs layers in numerical order.</p>
<p>The loader adds the start of the data area to the <dfn data-def="A distance measured here in bytes from the start of the tensor data.">offset</dfn> in the directory. Switch formats and check where the same matrix lives.</p>`,
			notes: `<p>The ruler spans the entire file. Enlarged outlines mark small tensors. These are zero-based addresses from the two actual directories. <a href="https://github.com/safetensors/safetensors#format">Safetensors</a> gives the start and one-past-end offsets. <a href="https://github.com/ggml-org/ggml/blob/master/docs/gguf.md">GGUF</a> gives a start, dimensions and a type with a known block layout. The loader must support that type and the model architecture.</p>`,
			controls: [layer, matrix, format]
		},
		{
			id: 'number',
			chapter: 'bytes',
			scene: 'weight',
			title: 'Read one learned number',
			body: `<p>Zoom in on the <strong>first query row in layer 0</strong> of the original file. These are its first 64 weights. Move along the row. Each step advances two bytes because this file uses BF16, a 16-bit floating-point format.</p>
<p>Try column 4. The bytes are 96 and 3F in hexadecimal, low byte first. Together they represent <strong>1.171875</strong>. One multiplication in a query uses that weight.</p>`,
			notes: `<p>Hexadecimal uses one digit for four bits. Reading the pair as 0x3F96 gives a positive sign, exponent zero after removing the bias, and a significand of 1 + 22/128. We took just 128 bytes starting at address 62,849,096 from HuggingFaceTB’s SmolLM2-135M-Instruct, Apache 2.0. The columns count from zero.</p>`,
			controls: [column]
		},
		{
			id: 'packed',
			chapter: 'bytes',
			scene: 'weight',
			title: 'Find it in the smaller file',
			body: `<p>Locate the same position in the GGUF query row. It takes a group of 32 weights, gives them a shared scale and packs two four-bit codes per byte. Try columns <strong>0</strong> and <strong>16</strong>. They share a byte, one in each half.</p>
<p>Here the address alone cannot recover the value. The next lesson unpacks that byte and measures how far the result moved.</p>`,
			notes: `<p>The Q4_0 blocks shown here have two scale bytes followed by 16 packed bytes. The two halves of one byte represent positions 16 apart. The converter can rearrange query rows for rotary position encoding. Row zero corresponds to row zero for this particular conversion.</p>`,
			controls: [column]
		}
	]
};
