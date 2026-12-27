import type { Control, ExplainerSpec } from '#lib/explainer/index.ts';
import { number } from '#lib/local-model/smol.ts';
import { cache, memory, MiB, profile } from './memory';

function model(id: string, value: string): Control {
	return {
		type: 'select',
		id,
		label: 'Model and quantization',
		default: value,
		options: [
			{ label: 'SmolLM2 · Q4_0', value: 'smol' },
			{ label: 'Qwen 7B · Q4_K_M', value: 'qwen' }
		]
	};
}
function windowSize(id: string, model: string, initial: number): Control {
	return {
		type: 'range',
		id,
		label: 'Context slots',
		min: 512,
		max: 32768,
		default: initial,
		step: 512,
		bounds: (p) => [512, profile(p[model]).context],
		format: number
	};
}
const precision: Control = {
	type: 'select',
	id: 'precision',
	label: 'Cache numbers',
	options: [
		{ label: 'FP16 · 2 bytes', value: '2' },
		{ label: 'FP32 · 4 bytes', value: '4' }
	],
	default: '2'
};
const small = model('example', 'smol'),
	context = windowSize('context', 'example', 1024);
const large = model('model', 'qwen'),
	allocation = windowSize('slots', 'model', 8192);
const gpu: Control = {
	type: 'range',
	id: 'gpu',
	label: 'Layers on GPU',
	min: 0,
	max: 30,
	default: 14,
	bounds: (p) => [0, profile(p.model).layers.length]
};
const reserve: Control = {
	type: 'range',
	id: 'reserve',
	label: 'Extra space per active pool',
	min: 0,
	max: 2048,
	step: 128,
	unit: ' MiB',
	default: 512
};
const free = (id: string, label: string, size: number): Control => ({
	type: 'range',
	id,
	label,
	min: 0.25,
	max: 12,
	step: 0.25,
	default: size,
	unit: ' GiB'
});
export const spec: ExplainerSpec = {
	slug: 'local-model-memory',
	title: 'Will the model fit?',
	summary:
		'Budget space for weights, a growing conversation and working memory. Move layers between the CPU and GPU or put both on a shared pool.',
	chapters: [
		{ id: 'bytes', title: 'What has to fit?' },
		{ id: 'devices', title: 'Where do the bytes go?' },
		{ id: 'fit', title: 'Try your own budget' }
	],
	steps: [
		{
			id: 'weights',
			chapter: 'bytes',
			scene: 'weights',
			title: 'The file is only the starting point',
			essential: `<p>The <strong>91.9 MB SmolLM2 Q4_0</strong> file sits on disk. To generate text, the processor needs quick access to the weight tables in working memory. Here we count one copy of those tables, without the file header.</p>
<p><strong>MB</strong> counts groups of a million bytes. <strong>MiB</strong> counts groups of 1,048,576 bytes. The entire file is 87.6 MiB. How much of that is weights? Try the larger model, then come back to SmolLM2.</p>`,
			body: `<p>You have plenty of disk space. Will the model run? The processor still needs quick access to the weights. Switch from the tiny SmolLM2 file to a <strong>4.68 GB</strong> Qwen download. Its arrays alone account for about <strong>4.36 GiB</strong>.</p>
<p>The file includes a header. The memory estimate starts with the stored arrays and assumes they stay compressed. We’ll add the space that changes as you use the model.</p>`,
			notes: `<p>File sizes here use decimal MB and GB. Memory uses binary MiB and GiB. One GiB equals 1,024 MiB or 1,073,741,824 bytes. A loader can <dfn data-def="Map regions of a file into a program’s address space so the operating system can bring pages into memory as needed.">memory-map</dfn> the weights. Some pages may be absent, shared or reclaimed. Some backends copy or repack arrays. This exercise budgets for one resident copy of the arrays, without predicting measured process memory.</p><p>We read the directories of <a href="https://huggingface.co/bartowski/SmolLM2-135M-Instruct-GGUF/tree/09816acd5d99df7be770d85ea30822623dab342c">SmolLM2-135M-Instruct Q4_0</a> and <a href="https://huggingface.co/bartowski/Qwen2.5-7B-Instruct-GGUF/tree/8911e8a47f92bac19d6f5c64a2e2095bd2f7d031">Qwen2.5-7B-Instruct Q4_K_M</a>.</p>`,
			controls: [small]
		},
		{
			id: 'pair',
			chapter: 'bytes',
			scene: 'weights',
			title: 'What does the KV cache store?',
			prediction: {
				question:
					'For SmolLM2 with FP16, keep 512 tokens in use. Raise the reserved limit from 1,024 to 8,192 slots. What grows in this example?',
				choices: ['Just the reservation', 'The downloaded file', 'The filled part too'],
				answer: 0,
				why: 'The reserved cache grows from 22.5 to 180 MiB. The 512 filled slots still use 11.25 MiB. Try the two sliders separately.'
			},
			essential: `<p>One KV cache <strong>slot</strong> holds the keys and values for one token position across all layers. With SmolLM2 and FP16 (two bytes per number) a slot takes 22.5 KiB. There are 1,024 KiB in one MiB. The cache can use a different number format from the weights.</p>
<p>The program <strong>reserves</strong> space for 1,024 positions up front. That’s the whole outline. It has read 512 tokens, so only half the slots are <strong>filled</strong>. The other half are ready for later.</p>
<p>Keep SmolLM2 and FP16 selected for the question below.</p>`,
			body: `<p>For each token, each attention layer makes a <strong>key</strong> that helps later tokens decide where to look and a <strong>value</strong> that carries information forward. Earlier tokens can’t see later ones, so their keys and values stay valid as the reply grows. The <strong>KV cache</strong> keeps these numbers in memory. <a href="../kv-cache-inference/#same">Compare the same reply with and without it.</a></p>
<p>SmolLM2 saves three groups of 64 key numbers and 64 value numbers in each of 30 layers. At two bytes per number the cache grows by 22.5 KiB per token. Switch to four bytes. What stays the same about the downloaded file?</p>`,
			notes: `<p>Both models use grouped-query attention. Several query heads share one key and value head. Count those shared KV heads once. Qwen has four KV heads of width 128 across 28 layers. This gives 56 KiB per token at two bytes. A four-bit weight file says nothing about the format used for these intermediate numbers.</p>`,
			controls: [small, precision]
		},
		{
			id: 'context',
			chapter: 'bytes',
			scene: 'cache',
			title: 'Save room for tokens you haven’t written',
			exercise: {
				goal: 'With SmolLM2 and FP16, reserve 45 MiB while keeping only 11.25 MiB filled.',
				hint: 'Leave 512 tokens in use. Double the space reserved for 1,024 slots by moving Context slots.',
				check: ({ example, context, used, precision }) => {
					if (example !== 'smol' || Number(precision) !== 2)
						return {
							ok: false,
							message:
								'Use SmolLM2 and FP16 for this comparison. A different model or format changes how much one slot costs.'
						};
					const { capacity, live } = cache(
						profile(example),
						Number(context),
						Number(used),
						Number(precision)
					);
					if (capacity !== 45 * MiB)
						return {
							ok: false,
							message: `You’ve reserved ${memory(capacity)}. Move Context slots to ${capacity < 45 * MiB ? 'increase' : 'reduce'} the outline.`
						};
					if (live !== 11.25 * MiB)
						return {
							ok: false,
							message: `The reservation is right. ${memory(live)} is filled. Adjust Tokens already processed to change only the filled part.`
						};
					return {
						ok: true,
						message:
							'You reserved 2,048 slots while keeping 512 in use. Three quarters of the reserved space is still empty.'
					};
				}
			},
			comparison: {
				changed:
					'Raising the limit reserved more space for future tokens. Processing more tokens filled slots inside that space.',
				fixed:
					'For a fixed model and cache format, each slot costs the same. Neither slider changed the file on disk.'
			},
			essential: `<p>The outline shows room reserved for the whole conversation. The filled part shows what the model has already processed. Try one slider at a time. Which part grows as you type?</p>
<p>At 8,192 slots, SmolLM2 with FP16 reserves 180 MiB. That’s bigger than the whole 87.6 MiB file.</p>`,
			body: `<p>One slot holds the keys and values for one token position. With SmolLM2 and two-byte numbers (FP16), each slot takes 22.5 KiB. There are 1,024 KiB in one MiB.</p>
<p>Choose the length of the <dfn data-def="How many tokens this run can keep in view, including instructions, chat history and the reply.">context window</dfn>. Then move the second slider to fill it. The model weights stay the same.</p>
<p>A runner can reserve a cache for the entire window before your first message. With SmolLM2 at FP16, 1,024 slots cost 22.5 MiB. At 8,192 they cost 180 MiB, more than the weights themselves.</p>`,
			notes: `<p>The filled part shows the data needed by one conversation so far. The outline includes empty slots. Other runtimes can grow the cache on demand or share pages. The sliders stop at the context lengths in these files. Changing the allocation alone won’t teach a model to handle longer text.</p>`,
			controls: [
				small,
				context,
				{
					type: 'range',
					id: 'used',
					label: 'Tokens already processed',
					default: 512,
					min: 0,
					max: 32768,
					step: 32,
					format: number,
					bounds: (p) => [0, Math.min(profile(p.example).context, Number(p.context))]
				},
				precision
			]
		},
		{
			id: 'offload',
			chapter: 'devices',
			scene: 'place',
			title: 'Move work to a graphics card',
			body: `<p>Now try a machine with a separate graphics card. The CPU uses system memory, or RAM. The GPU has its own video memory, or VRAM. Move some of Qwen’s 28 layers to the GPU. Their weights and their part of the cache go with them.</p>
<p>At zero, everything runs on the CPU. At the other end, the CPU still holds the input and output tables in this example. The <strong>total</strong> stays the same.</p>`,
			notes: `<p>For the rest of the lesson we use one preallocated FP16 cache and a fresh set of controls. We move the last N transformer blocks. The coloured tiles count layers. Their byte sizes can differ. The tables and final normalization remain on the host. A real loader can place them differently or leave the cache on the CPU. A transfer across devices can cost time.</p>`,
			controls: [large, gpu, allocation]
		},
		{
			id: 'budget',
			chapter: 'fit',
			scene: 'budget',
			title: 'Can you make both sides fit?',
			body: `<p>Start with Qwen, 4 GiB free in RAM, 2 GiB free in VRAM and 8,192 slots. Set aside 512 MiB on each active device for other work. At 14 layers the GPU runs out. At zero the CPU runs out. <strong>Find a split that fits both.</strong></p>
<p>Then try a longer context. If there’s no split left, try a shorter window or a smaller download. The limits here are the bytes still available after other apps and the operating system take their share.</p>`,
			notes: `<p>With the starting assumptions, nine or ten layers on the GPU fit. We check every whole-layer split against both budgets. Extra space is a guess you can adjust, covering temporary buffers, the runtime and other overheads. We leave the GPU untouched at zero layers. Batch size, copies, backend and allocator all matter. Leave a margin and check your runner’s log.</p>`,
			controls: [
				large,
				allocation,
				gpu,
				free('ram', 'Free RAM', 4),
				free('vram', 'Free VRAM', 2),
				reserve
			]
		},
		{
			id: 'shared',
			chapter: 'fit',
			scene: 'budget',
			title: 'When CPU and GPU share memory',
			body: `<p>On a unified-memory machine the CPU and GPU draw from one pool. Counting it twice can make a model look like it fits when it doesn’t. Move layers again. In this example their location changes while the amount you need stays put.</p>
<p>Try Qwen with 5 GiB free, 512 MiB for overhead and 8,192 slots. Shorten the context to 2,048. Check the margin. Even a small extra allocation could use it up.</p>`,
			notes: `<p>This is an estimate for one copy, one conversation and one shared allowance. A device can still have limits within that pool. If loading fails, check the file and available memory. If longer chats fail, check context and cache settings too.</p>
<p>For a real check, read the runner’s startup log. Our SmolLM2 CPU run at 1,024 slots reported <strong>22.50 MiB</strong> for KV and <strong>15.64 MiB</strong> for computation. It listed mapped arrays and an extra <strong>84.22 MiB</strong> buffer for weights repacked for the CPU. The operating system decides how many mapped pages stay in memory.</p>`,
			controls: [large, allocation, gpu, free('unified', 'Free shared memory', 5), reserve]
		}
	]
};
