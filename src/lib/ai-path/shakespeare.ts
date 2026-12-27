import { MAX_N, type NgramModel } from '../../routes/ngram-text-models/ngram.ts';
import { guesses, passage } from '../../routes/training-a-tiny-language-model/runs.ts';

export const gaps = [
	{
		label: 'After the colon',
		before: 'BAPTISTA:',
		choices: [' ', '\n'],
		note: 'The counter has seen this ending. Compare the tiny model before practice and after just 100 steps.'
	},
	{
		label: 'First word',
		before: 'BAPTISTA:\nG',
		choices: ['e', 'o'],
		note: 'All three matches start with “Gentlemen”. This speaker says “Good”. The tiny model can give “o” a chance even though the counter has never seen it here.'
	},
	{
		label: 'Name',
		before: 'BAPTI',
		choices: ['S', 'R'],
		note: 'Here counting wins. At 3,000 steps the tiny model gives the right letter a smaller chance than at the start. One guess can get worse while the average improves.'
	}
];

export const checkpoints = guesses.map((g) => g.step);

// Each gap uses the true prefix, not an earlier sample. Character zero in the
// recording predicts passage[1]. Use the same back-off as the lesson's sampler.
export function compare(model: NgramModel, before: string) {
	if (!passage.startsWith(before) || !before || before.length >= passage.length)
		throw new Error('Expected a prefix of the recorded line');
	const actual = passage[before.length];
	let key = before.slice(-MAX_N);
	let counts = model.followers(key);
	while (!counts.total && key.length) {
		key = key.slice(1);
		counts = model.followers(key);
	}
	const hits = counts.next.find((c) => c.char === actual)?.count ?? 0;
	const run = guesses.map((g) => {
		const probability = g.actual[before.length - 1];
		return { step: g.step, probability, loss: -Math.log(probability) };
	});
	return { actual, window: key.length, counts, hits, run };
}
