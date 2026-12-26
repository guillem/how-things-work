import {
	example,
	followup,
	visible,
	text,
	showPiece,
	piece,
	marker
} from '#lib/local-model/replay.ts';

export function exchange(country: unknown) {
	const { raw, chat } = example(country);
	const end = chat.sampled.findIndex((id) => piece(id) === '.');
	return {
		question: text(raw.prompt),
		answer: visible(chat.sampled.slice(0, end + 1)),
		pieces: raw.prompt.map(showPiece),
		ids: raw.prompt
	};
}
export function conversation(prior: boolean) {
	const run = followup(prior);
	const earlier = exchange('japan');
	return {
		earlier: prior ? [earlier.question, earlier.answer] : [],
		question: 'And France?',
		answer: visible(run.sampled)
	};
}
export function practice(long: boolean) {
	const clue = long ? 'Japan is' : 'is';
	const rows = ['france', 'japan'].map((country) => {
		const words = exchange(country).answer.slice(0, -1).split(' ');
		const city = words.pop()!;
		const lead = words.join(' ');
		return { city, lead, match: lead.endsWith(' ' + clue) };
	});
	return { clue, rows, answers: rows.filter((r) => r.match).map((r) => r.city) };
}
export function nextCity(country: unknown) {
	const { chat, raw } = example(country);
	const n = chat.sampled.indexOf(raw.prompt.at(-2)!) + 2;
	// The model repeated the country, followed by " is". The next piece names the city.
	return {
		prefix: visible(chat.sampled.slice(0, n)),
		choices: chat.top[n].map(([id, lp]) => ({ name: piece(id).trim(), chance: Math.exp(lp) }))
	};
}
export function slowReply(turn: number) {
	const tokens = example('japan').chat.sampled.slice(0, turn);
	const id = tokens.at(-1)!;
	return {
		words: visible(tokens),
		previous: visible(tokens.slice(0, -1)),
		now: marker(id) ? 'End' : piece(id).trim(),
		finished: marker(id)
	};
}
