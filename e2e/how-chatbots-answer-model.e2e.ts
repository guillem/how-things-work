import { expect, test } from '@playwright/test';
import {
	conversation,
	exchange,
	nextCity,
	practice,
	slowReply
} from '../src/routes/how-chatbots-answer/story';

test('the same follow-up with the Japan turn supplied gets a different recorded answer', () => {
	const bare = conversation(false),
		full = conversation(true);
	expect(full.question).toBe(bare.question);
	expect(bare.answer).toBe('And France?');
	expect(full.earlier).toContain('The capital of Japan is Tokyo.');
	expect(full.answer).toBe('The capital of France is Paris.');
});
test('a longer clue distinguishes the two examples and the two real recordings favour different cities', () => {
	expect(practice(false).answers).toEqual(['Paris', 'Tokyo']);
	expect(practice(true).answers).toEqual(['Tokyo']);
	expect(nextCity('france').choices[0].name).toBe('Paris');
	const jp = nextCity('japan');
	expect(jp.prefix).toBe('The capital of Japan is');
	expect(jp.choices[0].name).toBe('Tokyo');
	expect(jp.choices[0].chance).toBeCloseTo(0.717, 3);
	expect(jp.choices[1].name).toBe('Kyoto');
});
test('the end marker counts as a choice and adds no text', () => {
	expect(slowReply(7).finished).toBe(false);
	expect(slowReply(8).finished).toBe(true);
	expect(slowReply(8).words).toEqual(slowReply(7).words);
	expect(slowReply(8).words).toEqual(exchange('japan').answer);
});
