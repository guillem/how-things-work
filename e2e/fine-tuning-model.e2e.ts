import { expect, test } from '@playwright/test';
import {
	answers,
	chance,
	comparison,
	curve,
	selected,
	snapshot,
	target,
	training
} from '../src/routes/fine-tuning/model';
import { items, total, reference, choice } from '../src/lib/local-assistant/routing';
test('every paired replay uses the same input length and separates the demonstration from the test', () => {
	for (const i of items.keys()) {
		const pair = comparison(i);
		expect(pair.after.input).toBe(pair.before.input);
		expect(pair.before.chosen).toBeLessThanOrEqual(32);
		expect(pair.after.ended).toBe(true);
	}
	expect(comparison(0).before.text).toContain('not fully loaded');
	expect(comparison(0).after.text).toBe('Memory | Allow space for weights and the KV cache.');
	expect(total(answers, 'route')).toBe(9);
	expect(total(answers, 'exact')).toBe(9);
	expect(total(answers, 'format')).toBe(15);
	expect(comparison(8).correct).toBe(true);
	expect(comparison(15).correct).toBe(false);
});
test('only reply pieces and the final turn marker contribute to each practice answer', () => {
	for (const [i, s] of training.entries()) {
		const first = target({ pair: i + 1, piece: 1 }),
			end = target({ pair: i + 1, piece: 100 });
		expect(first.prior).toBe('');
		expect(end.prior).toBe(reference(s.label));
		expect(end.visible[end.at]).toBe('END');
		expect(end.before).toBeGreaterThan(0);
		expect(end.after).toBeLessThan(end.before);
	}
	const memory = target({ pair: 1, piece: 1 });
	expect(chance(memory.before)).toBe('0.18%');
	expect(chance(memory.after)).toBe('94.57%');
});
test('choosing by validation loss selects two passes, even though practice loss keeps falling', () => {
	expect(choice(snapshot(1).demo)).toBe('Files');
	expect(selected.epoch).toBe(2);
	expect(choice(selected.demo)).toBe('Memory');
	for (const later of curve.filter((p) => p.epoch > 2)) {
		expect(later.train).toBeLessThan(selected.train);
		expect(later.dev).toBeGreaterThan(selected.dev);
	}
});
