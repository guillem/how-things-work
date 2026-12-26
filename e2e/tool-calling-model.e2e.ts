import { expect, test } from '@playwright/test';
import { calculate, wrap } from '../src/routes/tool-calling/tool';
import { rows, simulate, trial } from '../src/routes/tool-calling/model';

test('the local calculator reproduces the three tool messages and the amounts Qwen reported', () => {
	for (const [slots, MiB] of [
		[1024, 22.5],
		[4096, 90],
		[8192, 180]
	]) {
		const row = rows.find((row) => row.slots === slots)!;
		expect(calculate(row.call.text, slots)).toEqual({ slots, MiB });
		expect(row.result).toEqual({ slots, MiB });
		expect(JSON.parse(row.message!)).toEqual(row.result);
		expect(row.answer!.text).toContain(MiB + ' MiB');
	}
	expect(calculate(wrap(1), 1)).toEqual({ slots: 1, MiB: 23040 / 1048576 });
});
test('a plausible slot count needs a source, and the calculator does not silently clip invalid requests', () => {
	const missing = rows.find((row) => row.slots === null)!;
	expect(missing.call.text).toContain('"slots": 135');
	expect(calculate(missing.call.text, null)).toEqual({ error: 'Ask how many slots' });
	expect(calculate(missing.call.text, 1024)).toEqual({ error: 'Slots do not match' });
	expect(trial(3).reason).toMatch(/Outside/);
	for (const n of [0, -5, 8193, 1.5]) expect(calculate(wrap(n), n)).toHaveProperty('error');
});
test('only one complete request for the allowed tool can reach the calculator', () => {
	expect(trial(4).reason).toBe('Missing slots');
	expect(trial(5).reason).toBe('Unknown tool');
	const text = wrap(256);
	for (const bad of [
		text + text,
		text.slice(0, -2),
		text.replace('256', '"256"'),
		text.replace('256', '256,"extra":2'),
		text.replace('256', 'oops'),
		'null',
		'{}'
	]) {
		expect(calculate(bad, 256)).toHaveProperty('error');
	}
});
test('a final answer ends the loop early, and a repeated request cannot exceed the limit', () => {
	expect(simulate(4, false)).toEqual({ results: [22.5], stopped: 'Answered' });
	expect(simulate(1, true)).toEqual({ results: [22.5], stopped: 'Call limit' });
	expect(simulate(4, true)).toEqual({ results: [22.5, 22.5, 22.5, 22.5], stopped: 'Call limit' });
});
