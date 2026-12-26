import traces from './traces.json' with { type: 'json' };
import type { Control } from '#lib/explainer/index.ts';

// Recorded by scripts/data/local-model/traces.py. The vocabulary contains only pieces seen
// in these examples. No inference or external request happens in the reader’s browser.
const pieces: Record<string, string> = traces.pieces;
export const piece = (id: number) => pieces[id];
export const marker = (id: number) => id === 1 || id === 2;
export const showPiece = (id: number) => piece(id).replaceAll(' ', '␣').replaceAll('\n', '↵');
export const text = (ids: number[]) => ids.map(piece).join('');
export const visible = (ids: number[]) => text(ids.filter((id) => !marker(id)));
export const example = (country: unknown) => (country === 'japan' ? traces.japan : traces.france);
export const followup = (history: boolean) => (history ? traces.history : traces.alone);
export const countryControl: Control = {
	type: 'select',
	id: 'country',
	label: 'Ask for the capital of',
	default: 'france',
	options: [
		{ label: 'France', value: 'france' },
		{ label: 'Japan', value: 'japan' }
	]
};
