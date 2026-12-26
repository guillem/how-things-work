import { expect, test } from '@playwright/test';
import { example, followup, text, visible } from '../src/lib/local-model/replay';
import { assemble, inspect, preview, roleCost, room } from '../src/routes/chat-templates/messages';

test('both countries serialize exactly as the recorded runtime for each message option', () => {
	for (const country of ['france', 'japan']) {
		const record = example(country);
		expect(assemble(country).prompt).toBe(text(record.chat.prompt));
		expect(assemble(country, true).prompt).toBe(text(record.brief.prompt));
		expect(assemble(country, false, false).prompt).toBe(text(record.noCue.prompt));
		expect(text(record.literal)).toBe(text(record.chat.prompt));
		expect(roleCost(country, true).all).toBe(24);
		expect(visible(record.raw.sampled)).toBe('');
	}
});
test('recognizing control tokens changes the input without changing the displayed string', () => {
	const normal = inspect('france', true, 24);
	const literal = inspect('france', false, 0);
	expect(normal.ids).toHaveLength(37);
	expect(normal.id).toBe(1780);
	expect(literal.ids).toHaveLength(66);
	expect(text(literal.ids.slice(0, 7))).toBe('<|im_start|>');
	expect(normal.ids[0]).toBe(1);
	expect(inspect('france', true, 65).id).toBe(198);
});
test('the model in these runs writes a missing cue before answering', () => {
	for (const country of ['france', 'japan']) {
		const record = example(country);
		expect(record.noCue.sampled.slice(0, 4)).toEqual([1, 520, 9531, 198]);
		expect(record.chat.sampled[0]).toBe(504);
		expect(preview(country, false).answer).toBe('');
	}
	expect(preview('japan', true).answer).toBe('The capital of Japan is Tokyo.');
});
test('include the previous exchange and count the end marker against a small budget', () => {
	expect(visible(followup(false).sampled)).toBe('And France?');
	expect(visible(followup(true).sampled)).toBe('The capital of France is Paris.');
	const short = room(true, 64, 16);
	expect(short.prompt).toBe(58);
	expect(short.answer).toBe('The capital of France is Paris');
	expect(short.ended).toBe(false);
	expect(room(true, 128, 7).ended).toBe(false);
	expect(room(true, 128, 8).ended).toBe(true);
	expect(room(false, 64, 16).ended).toBe(true);
});
