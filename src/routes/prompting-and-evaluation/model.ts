import type { Control } from '#lib/explainer/index.ts';
import { examples, instruction, items } from '#lib/local-assistant/routing.ts';

export const styleControl = (demo = false): Control => ({
	type: 'select',
	id: demo ? 'prompt' : 'style',
	label: 'Send the question with',
	default: demo ? 'bare' : 'examples',
	options: [
		...(demo ? [{ value: 'bare', label: 'No task' }] : []),
		{ value: 'instruction', label: 'Instruction' },
		{ value: 'examples', label: 'Five examples' }
	]
});
export const replies = (style: unknown) => (style === 'instruction' ? instruction : examples);
export function trial(index: number, style: unknown) {
	return index === 0 && style === 'bare' ? items[0].bare : replies(style)[index];
}
export const grouping = (leak: boolean) => ({
	training: leak ? 79 : 80,
	development: 10,
	testing: leak ? 16 : 15,
	warning: leak ? 'Near copy in the test' : 'Both in training'
});
