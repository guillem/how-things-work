import type { Control } from '#lib/explainer/index.ts';
import { passage } from '#lib/local-assistant/library.ts';
import search from '#lib/local-assistant/search.json' with { type: 'json' };
import recorded from '#lib/local-assistant/retrieved.json' with { type: 'json' };

export const { value, small, cite } = recorded;
export function retrieval(which: number, size: number, rerank: boolean) {
	const item = search[which];
	const all = item.scores
		.map((s) => ({ ...s, source: passage(s.id) }))
		.sort((a, b) => b.similarity - a.similarity);
	const shortlist = all.slice(0, size);
	const ranked = rerank ? shortlist.toSorted((a, b) => b.logit - a.logit) : shortlist;
	return { question: item.question, all, shortlist, ranked };
}
export function run(mode: unknown) {
	const key = mode === 'missing' || mode === 'edited' || mode === 'only' ? mode : 'normal';
	const reply = value.replies[key],
		citation = cite.replies[key];
	const id = /^\[([A-Z]\d+)\]/.exec(citation.text)?.[1];
	const text = id
		? citation.context
				.split('\n')
				.find((line) => line.startsWith('[' + id + '] '))
				?.slice(id.length + 3)
		: undefined;
	// A deliberately narrow audit of this one question. The per-token figure in
	// M2 has the same digits but cannot answer a request for the total in MiB.
	const official = passage('M1');
	const amount = official.text.match(/\d+\.\d+ MiB/)![0];
	const same = text === official.text;
	return {
		key,
		reply,
		citation,
		id,
		text,
		amount,
		official,
		found: !!text,
		copies: reply.context.includes(reply.text),
		correct: reply.text === amount,
		supports: same && text?.includes(reply.text),
		unchanged: !!text && !!id && passage(id).text === text
	};
}
export const searchControl: Control = {
	type: 'select',
	id: 'query',
	label: 'Question',
	default: '1',
	options: [
		{ value: '1', label: 'Before typing' },
		{ value: '0', label: 'Cache size' },
		{ value: '2', label: 'Version' },
		{ value: '3', label: 'Out of memory' }
	]
};
export const countControl: Control = {
	type: 'range',
	id: 'count',
	label: 'Shortlist size',
	min: 1,
	max: 4,
	default: 3
};
export const evidenceControl: Control = {
	type: 'select',
	id: 'evidence',
	label: 'Evidence sent to Qwen',
	default: 'normal',
	options: [
		{ value: 'normal', label: 'Original' },
		{ value: 'missing', label: 'Remove M1' },
		{ value: 'edited', label: 'Edit M1' }
	]
};
export const contextControl: Control = {
	type: 'toggle',
	id: 'extra',
	label: 'Include M2 as well',
	default: true
};
