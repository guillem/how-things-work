import memory from '#lib/local-assistant/memory.json' with { type: 'json' };
import fourBit from '#lib/local-assistant/four-bit.json' with { type: 'json' };
import regular from '#lib/local-assistant/tuning.json' with { type: 'json' };
import type { Control } from '#lib/explainer/index.ts';

export const { group } = memory;
export const { before, answers, epoch } = fourBit;
export const regularAnswers = regular.answers;
export const MB = (n: number, digits = 2) => (n / 1e6).toFixed(digits) + ' MB';
export const settings = (format: unknown) =>
	format === 'original' ? memory.original : memory.four;
export const batch = (format: unknown, count: unknown) =>
	settings(format)[Number(count) === 1 ? 'one' : 'four'];

export function packed(position: number) {
	const i = position - 1,
		word = group.words[Math.floor(i / 8)];
	const code = (word >>> (4 * (i % 8))) & 15;
	const original = group.raw[i],
		approx = code * group.scale + group.bias;
	return { code, original, approx, error: approx - original };
}
export function footprint(format: unknown) {
	const { frozen, adapter } = settings(format).reply;
	const overhead = frozen.scales + frozen.offsets;
	const base = frozen.codes + overhead + frozen.unchanged;
	const { gradients, optimizer } = settings(format).one;
	return {
		...frozen,
		overhead,
		base,
		adapter,
		gradients,
		optimizer,
		learning: adapter + gradients + optimizer,
		fixed: base + adapter + gradients + optimizer
	};
}
export function range(peaks: number[]) {
	const sorted = peaks.toSorted((a, b) => a - b);
	return {
		dots: peaks,
		low: sorted[0],
		median: sorted[Math.floor(sorted.length / 2)],
		high: sorted[sorted.length - 1]
	};
}
export function peaks(format: unknown, count: unknown, budgetMB: number) {
	const model = settings(format),
		reply = range(model.reply.peaks),
		update = range(batch(format, count).peaks);
	const budget = budgetMB * 1e6;
	const exceeded = batch(format, count).peaks.filter((n) => n > budget).length;
	return { reply, update, budget, exceeded };
}
export const formatControl: Control = {
	type: 'select',
	id: 'format',
	label: 'Frozen weights',
	default: 'four',
	options: [
		{ label: 'Original BF16', value: 'original' },
		{ label: 'Four-bit', value: 'four' }
	]
};
export const batchControl: Control = {
	type: 'select',
	id: 'batch',
	label: 'Chats per update',
	default: '4',
	options: [
		{ label: 'One', value: '1' },
		{ label: 'Four', value: '4' }
	]
};
