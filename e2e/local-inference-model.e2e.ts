import { expect, test } from '@playwright/test';
import { prefill, prediction, reply, timeToReply } from '../src/routes/local-inference/inference';

test('a single warm slot reuses only the eligible prefix, including one last-token reevaluation', () => {
	for (const country of ['france', 'japan']) {
		expect(prefill(country, 'empty').evaluate).toBe(37);
		expect(prefill(country, 'other').cached).toBe(29);
		expect(prefill(country, 'other').evaluate).toBe(8);
		expect(prefill(country, 'same').evaluate).toBe(1);
	}
});
test('the replay chooses the top scoring individual token and keeps unlisted probability', () => {
	const first = prediction('france', 1);
	expect(first.choices[0].prob).toBeCloseTo(0.8822, 4);
	expect(first.other).toBeGreaterThan(0.07);
	for (const country of ['france', 'japan']) {
		for (let n = 1; n <= reply(country, 16).ids.length; n++) {
			const row = prediction(country, n);
			expect(row.choices[0].id).toBe(row.selected);
			expect(row.choices[0].prob).toBeGreaterThanOrEqual(row.choices[1].prob);
			expect(row.choices[1].prob).toBeGreaterThanOrEqual(row.choices[2].prob);
			expect(row.choices.reduce((s, c) => s + c.prob, 0)).toBeLessThanOrEqual(1.000001);
		}
	}
	expect(prediction('japan', 8).choices[0].prob).toBeCloseTo(0.433, 3);
	expect(prediction('france', 8).selected).toBe(657);
});
test('the visible text can be identical even though the stop reason changed', () => {
	const capped = reply('japan', 7);
	expect(capped.ended).toBe(false);
	const complete = reply('japan', 16);
	expect(complete.text).toBe('The capital of Japan is Tokyo.');
	expect(capped.text).toBe(complete.text);
	expect(complete.ended).toBe(true);
	expect(complete.ids).toHaveLength(8);
	expect(complete.cached).toBe(44);
	const france = reply('france', 16);
	expect(france.text).toBe('The capital of France is Paris. It is a city that has been a beacon');
	expect(france.cached).toBe(52);
	expect(france.ended).toBe(false);
});
test('prefill pays for the first choice, later generation changes only completion time', () => {
	const first = timeToReply(300, 37, 500, 1, 30);
	expect(first.total).toBe(374);
	const run = timeToReply(300, 37, 500, 16, 30);
	expect(run.first).toBe(first.total);
	expect(run.total).toBe(874);
	const faster = timeToReply(300, 37, 500, 16, 60);
	expect(faster.first).toBe(first.total);
	expect(faster.total).toBe(624);
});
