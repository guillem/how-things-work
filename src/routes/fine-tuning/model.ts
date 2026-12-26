import run from '#lib/local-assistant/tuning.json' with { type: 'json' };
import { choice, items } from '#lib/local-assistant/routing.ts';
import type { Control, Params } from '#lib/explainer/index.ts';

export const { curve, training, answers, epoch } = run;
const saved = curve.map((row) => row.epoch);
export const selected = curve.find((row) => row.epoch === epoch)!;
export const snapshot = (which: number) => curve.find((row) => row.epoch === which) ?? selected;
export function comparison(index: number) {
	const item = items[index],
		after = answers[index];
	return {
		question: item.question,
		expected: item.label,
		before: item.instruction,
		after,
		correct: choice(after) === item.label
	};
}
export function target(params: Params) {
	const row = training[Number(params.pair) - 1];
	const at = Math.min(Number(params.piece), row.pieces.length) - 1;
	const visible = row.pieces.map((p) => (p === '<|im_end|>' ? 'END' : p.replaceAll(' ', '␣')));
	return {
		row,
		at,
		visible,
		prior: row.pieces.slice(0, at).join(''),
		before: row.loss[at],
		after: row.after[at]
	};
}
export function chance(loss: number) {
	const p = 100 * Math.exp(-loss);
	return p < 0.01 ? '< 0.01%' : p > 99.99 ? '> 99.99%' : p.toFixed(2) + '%';
}
export const pairControl: Control = {
	type: 'range',
	id: 'pair',
	label: 'Practice example',
	min: 1,
	max: training.length,
	default: 1,
	format: (n) => training[n - 1].label
};
export const epochControl: Extract<Control, { type: 'range' }> = {
	type: 'range',
	id: 'epoch',
	label: 'Passes through the data',
	min: 0,
	max: saved.at(-1)!,
	default: epoch,
	values: () => saved,
	format: (n) => (n === 0 ? 'Before' : String(n))
};
export const lookControl: typeof epochControl = {
	...epochControl,
	id: 'look',
	bounds: (p: Params) => [p.zoom ? 1 : 0, epochControl.max],
	values: (p: Params) => (p.zoom ? saved.slice(1) : saved)
};
export const tokenControl: Control = {
	type: 'range',
	id: 'piece',
	label: 'Next answer token',
	min: 1,
	max: Math.max(...training.map((r) => r.pieces.length)),
	default: 1,
	bounds: (p) => [1, training[Number(p.pair) - 1].pieces.length]
};
