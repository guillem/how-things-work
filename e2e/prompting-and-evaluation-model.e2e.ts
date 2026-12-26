import plan from '../scripts/data/local-assistant/questions.json' with { type: 'json' };
import { expect, test } from '@playwright/test';
import {
	checks,
	counts,
	examples,
	instruction,
	items,
	total
} from '../src/lib/local-assistant/routing';
import { trial } from '../src/routes/prompting-and-evaluation/model';

test('examples give an encouraging demo but mostly repeat one label in the reserved set', () => {
	expect(trial(0, 'bare').input).toBe(45);
	expect(trial(0, 'examples').text).toBe('Memory | The model is running out of memory.');
	expect(counts(examples)).toContainEqual({ label: 'Bits', count: 12 });
	expect(total(examples, 'route')).toBe(3);
	expect(total(instruction, 'route')).toBe(0);
	expect(total(examples, 'format')).toBe(12);
	expect(total(examples, 'exact')).toBe(0);
});
test('a neatly formatted wrong route, cutoff and missing tip get different grades', () => {
	expect(checks(examples[8], items[8].label)).toEqual({ route: false, format: true, exact: false });
	expect(checks(examples[9], 'Bits')).toEqual({ route: true, format: false, exact: false });
	for (const text of [' bits | x', 'Bits |  ', 'Bits | one\ntwo', 'Bits | one\rtwo']) {
		expect(checks({ ...examples[8], text }, 'Bits')).toEqual({
			route: true,
			format: false,
			exact: false
		});
	}
});
test('no recorded test question appears in the demo, training or checkpoint selection', () => {
	const groups = Object.values(plan.labels);
	const seen = new Set([
		plan.demo,
		...groups.flatMap((l) => l.train.flat()),
		...groups.flatMap((l) => l.dev)
	]);
	expect(seen.size).toBe(91);
	for (const item of items.slice(1)) expect(seen.has(item.question)).toBe(false);
	expect(
		items
			.slice(1)
			.map((r) => r.question)
			.sort()
	).toEqual(groups.flatMap((g) => g.test).sort());
});
