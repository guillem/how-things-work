import { example, showPiece, text, visible } from '#lib/local-model/replay.ts';

export function prefill(country: string, prior: string) {
	const current = example(country),
		tokens = current.chat.prompt;
	const last =
		prior === 'empty'
			? []
			: example(prior === 'same' ? country : country === 'france' ? 'japan' : 'france').chat.prompt;
	let cached = 0;
	// The recorded single-slot runtime re-evaluates at least the last prompt token
	// to produce logits, even if the entire prefix matches.
	while (cached < tokens.length - 1 && last[cached] === tokens[cached]) cached++;
	return {
		tokens,
		cached,
		evaluate: tokens.length - cached,
		question: text(current.raw.prompt),
		last,
		first: current.chat.sampled[0]
	};
}

export function prediction(country: string, requested: number) {
	const result = example(country).chat;
	const n = Math.min(result.sampled.length, requested);
	const choices = result.top[n - 1].map(([id, logp]) => ({
		id,
		label: showPiece(id),
		prob: Math.exp(logp)
	}));
	return {
		n,
		before: visible(result.sampled.slice(0, n - 1)),
		choices,
		selected: result.sampled[n - 1],
		other: Math.max(0, 1 - choices.reduce((s, c) => s + c.prob, 0))
	};
}

export function reply(country: string, limit: number) {
	const record = example(country).chat;
	const ids = record.sampled.slice(0, limit);
	const last = ids[ids.length - 1];
	const ended = last === 2;
	const passes = ids.length - 1;
	return {
		ids,
		text: visible(ids),
		ended,
		last,
		passes,
		input: record.prompt.length,
		cached: record.prompt.length + passes
	};
}

export function timeToReply(
	startupMs: number,
	prompt: number,
	promptRate: number,
	generated: number,
	decodeRate: number
) {
	const prefillMs = (prompt * 1000) / promptRate;
	const first = startupMs + prefillMs;
	const decodeMs = ((generated - 1) * 1000) / decodeRate;
	return { startupMs, prefillMs, first, decodeMs, total: first + decodeMs };
}

export const percent = (n: number) =>
	n < 0.0005 ? '<0.1%' : n < 1 && n > 0.9995 ? '>99.9%' : (100 * n).toFixed(1) + '%';
export const seconds = (ms: number) =>
	ms < 1000 ? Math.round(ms) + ' ms' : (ms / 1000).toFixed(2) + ' s';
