import data from '#lib/local-assistant/structured.json' with { type: 'json' };
import { library } from '#lib/local-assistant/library.ts';
export const { quotes, records, system } = data;
export const lessons = Array.from(new Set(quotes.map((q) => q.lesson)));
export const names = ['Cache', 'Per token', 'Block', 'History', 'Revision', 'Train'];
export const stages = ['Parses', 'Two strings', 'Known ID', 'In lesson', 'Answers'];
export function assess(text: string, target: string | null) {
	let object: unknown;
	try {
		object = JSON.parse(text) as unknown;
	} catch {
		return [false, false, false, false, false];
	}
	if (
		!object ||
		typeof object !== 'object' ||
		Array.isArray(object) ||
		Object.keys(object).length !== 2 ||
		!('lesson' in object) ||
		!('quote' in object) ||
		typeof object.lesson !== 'string' ||
		typeof object.quote !== 'string'
	) {
		return [true, false, false, false, false];
	}
	const { lesson, quote } = object;
	const exists = lessons.includes(lesson);
	const source =
		exists &&
		quote.trim() !== '' &&
		library.some((p) => p.lesson === lesson && p.text.includes(quote));
	// A human chose the sentence that answers each of these six questions.
	const relevant =
		source && quotes.some((q) => q.id === target && lesson === q.lesson && quote === q.quote);
	return [true, true, exists, source, relevant];
}
export function completion(i: number, strict: boolean) {
	const item = records[i],
		result = strict ? item.strict : item.free;
	return { ...result, question: item.question, passes: assess(result.text, item.target) };
}
export function fieldTrial(kind: unknown) {
	const clean = records[0].strict.text;
	if (kind === 'cut') return clean.slice(0, -1);
	if (kind === 'wrongType') return JSON.stringify({ lesson: 'Memory', quote: 22.5 });
	if (kind === 'free') return records[0].free.text;
	return clean;
}
const sample = records[0].strict;
const vocabulary: Record<string, string> = sample.pieces!;
export const trace = sample.trace!;
export function stepAt(n: number) {
	const row = trace[n - 1];
	const prefix = trace
		.slice(0, n - 1)
		.map((s) => vocabulary[s.token])
		.join('');
	const piece = (id: number) => vocabulary[id].replaceAll(' ', '␣');
	return {
		prefix,
		legal: row.allowed.map(piece),
		blocked: row.token !== row.free,
		winner: piece(row.token),
		preferred: piece(row.free),
		remaining: row.remaining
	};
}
export function fix(lesson: string, choice: number) {
	const quote = quotes[choice - 1];
	const text = JSON.stringify({ lesson, quote: quote.quote });
	return { text, quote, passes: assess(text, 'B1') };
}
export function decline(mode: unknown) {
	const item = records[5];
	const text =
		mode === 'human'
			? JSON.stringify({ lesson: 'Other', quote: '' })
			: mode === 'allowed'
				? item.decline.text
				: item.strict.text;
	return {
		text,
		question: item.question,
		possible: mode !== 'forced',
		declined: text === JSON.stringify({ lesson: 'Other', quote: '' })
	};
}
export function grades(strict: boolean) {
	const rows = records.map((_, i) => completion(i, strict).passes);
	return { rows, totals: stages.map((_, i) => rows.filter((passes) => passes[i]).length) };
}
