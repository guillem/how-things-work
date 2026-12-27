import data from '#lib/local-assistant/tools.json' with { type: 'json' };
import { calculate, inspect } from './tool.ts';
export const { rows, system, tool } = data;
export const example = rows[0];
export const scenarios = ['As asked', 'No count', 'Too many', 'No argument', 'Wrong tool'];
export function trial(n: number) {
	const row = n === 2 ? rows[3] : n === 3 ? rows[4] : example;
	const original = row.call.text;
	const text =
		n === 4
			? original.replace('"slots": 1024', '')
			: n === 5
				? original.replace('cache_size', 'file_size')
				: original;
	const check = inspect(text, row.slots);
	return {
		question: row.question,
		text,
		edited: original !== text,
		reason: 'error' in check ? check.error : 'Ready to run'
	};
}

export function simulate(budget: number, repeat: boolean, row = example) {
	// Replay one real request. Only the repeated requests are simulated.
	const results: number[] = [];
	while (results.length < Math.min(4, Math.floor(budget))) {
		const value = calculate(row.call.text, row.slots);
		if ('error' in value) return { results, stopped: 'Invalid call' };
		results.push(value.MiB);
		if (!repeat) return { results, stopped: 'Answered' };
	}
	return { results, stopped: 'Call limit' };
}
