import factors from '#lib/local-assistant/factors.json' with { type: 'json' };
import tuned from '#lib/local-assistant/tuning.json' with { type: 'json' };
import { items } from '#lib/local-assistant/routing.ts';
import { smol, headWidth, parameters } from '#lib/local-model/tensors.ts';
import { originalWeights } from '#lib/local-model/smol.ts';
import type { Control } from '#lib/explainer/index.ts';

export const trainedRank = factors.query.a[0].length;
export function budget(rank: number, projection: unknown) {
	const input = smol.width,
		output = projection === 'value' ? smol.kvHeads * headWidth : input;
	const a = input * rank,
		b = rank * output;
	const all = smol.layers * (2 * a + rank * (input + headWidth * smol.kvHeads));
	return {
		a,
		b,
		input,
		output,
		projection: a + b,
		full: input * output,
		all,
		share: (100 * all) / parameters,
		bytes: 4 * all
	};
}
// Header and 8-byte length from epoch-2.safetensors, not an estimated file size.
export const header = 12_688;
export const adapterBytes = budget(trainedRank, 'query').bytes + header;
export function loadFiles(base: unknown) {
	const present = base !== 'none',
		matched = base === 'original';
	return {
		present,
		matched,
		needed: matched ? originalWeights + adapterBytes : adapterBytes,
		verdict: matched ? 'Ready to run' : present ? 'Check the revision' : 'Base missing'
	};
}
export function entry(projection: unknown, cell: number) {
	const sample = projection === 'value' ? factors.value : factors.query;
	const input = Math.floor((cell - 1) / 6),
		output = (cell - 1) % 6;
	const w = sample.w[input][output];
	const parts = sample.a[input].map((a, i) => {
		const b = sample.b[i][output];
		return { a, b, product: a * b };
	});
	const delta = 2 * parts.reduce((s, p) => s + p.product, 0);
	return { input, output, w, parts, delta, effective: w + delta, mlx: sample.delta[input][output] };
}
export const tile = (projection: unknown) =>
	Array.from({ length: 36 }, (_, i) => entry(projection, i + 1));
export const signed = (n: number, digits = 5) => (n > 0 ? '+' : '') + n.toFixed(digits);
export function replay(index: number, enabled: boolean) {
	const item = items[index];
	return {
		question: item.question,
		expected: item.label,
		reply: enabled ? tuned.answers[index] : item.instruction
	};
}
export const projectionControl: Control = {
	type: 'select',
	id: 'projection',
	default: 'query',
	label: 'Attention matrix',
	options: [
		{ label: 'Query', value: 'query' },
		{ label: 'Value', value: 'value' }
	]
};
export const cellControl: Control = {
	type: 'range',
	id: 'cell',
	label: 'Position in the sample',
	min: 1,
	max: 36,
	default: 1,
	format: (n) => `Row ${Math.floor((n - 1) / 6) + 1}, col ${((n - 1) % 6) + 1}`
};
