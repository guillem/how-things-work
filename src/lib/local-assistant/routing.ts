import type { Control } from '#lib/explainer/index.ts';
import data from './prompts.json' with { type: 'json' };

// Local, greedy recordings. Index zero is a demonstration excluded from every score.
export const { items, system, shots } = data;
export type Reply = (typeof items)[number]['instruction'];
export type Measure = 'route' | 'format' | 'exact';
const tips: Record<string, string> = data.tips;
export const labels = Object.keys(tips);
export const reference = (label: string) => label + ' | ' + tips[label];
export const trials = items.length - 1;
export const instruction = items.map((r) => r.instruction);
export const examples = items.map((r) => r.examples);
export const stopReason = (reply: Reply) =>
	reply.ended ? 'End marker' : 'Cut off at ' + reply.chosen;
export const expected = (index: number) => items[index].label;
export const firstWord = (text: string) => text.trim().split(/\s+/)[0];
export const choice = (reply: Reply) =>
	labels.find((l) => l.toLowerCase() === firstWord(reply.text).toLowerCase());

export function checks(reply: Reply, label: string) {
	const name = choice(reply);
	const prefix = name + ' | ';
	const tip = reply.text.slice(prefix.length);
	return {
		route: name === label,
		format:
			!!name &&
			reply.ended &&
			reply.text.startsWith(prefix) &&
			tip.trim() !== '' &&
			!/[\n\r]/.test(tip),
		exact: reply.ended && reply.text === reference(label)
	};
}
export function results(replies: Reply[], check: Measure) {
	return replies.slice(1).map((reply, i) => checks(reply, expected(i + 1))[check]);
}
export function total(replies: Reply[], check: Measure) {
	return results(replies, check).filter(Boolean).length;
}
export function counts(replies: Reply[]) {
	const rows = replies.slice(1);
	return [...labels, undefined].map((label) => ({
		label: label ?? 'Unknown',
		count: rows.filter((r) => choice(r) === label).length
	}));
}
export const testControl = (index = 1, includeDemo = false): Control => ({
	type: 'range',
	id: 'case',
	label: includeDemo ? 'Question' : 'Test question',
	min: includeDemo ? 0 : 1,
	max: trials,
	default: index,
	format: (n) => (n === 0 ? 'Demo' : `${n} of ${trials}`)
});
export const measureControl: Control = {
	type: 'select',
	id: 'check',
	label: 'Count a pass for',
	default: 'route',
	options: [
		{ label: 'Lesson', value: 'route' },
		{ label: 'Format', value: 'format' },
		{ label: 'Exact answer', value: 'exact' }
	]
};
export function measure(value: unknown): Measure {
	return value === 'format' || value === 'exact' ? value : 'route';
}
export const checkName = {
	route: 'Correct lesson',
	format: 'Correct format',
	exact: 'Exact answer'
};
