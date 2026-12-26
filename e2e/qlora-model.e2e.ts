import { expect, test } from '@playwright/test';
import {
	answers,
	batch,
	before,
	footprint,
	group,
	packed,
	peaks,
	regularAnswers
} from '../src/routes/qlora/model';
import { total, items } from '../src/lib/local-assistant/routing';
test('the 64 codes unpack to the same values as MLX, including the last high nibble', () => {
	for (const [i, n] of group.expanded.entries()) expect(packed(i + 1).approx).toBe(n);
	expect(packed(1).original).toBe(0.25390625);
	expect(packed(1).code).toBe(3);
	expect(packed(64).approx).toBe(0.12841796875);
});
test('quantization shrinks the 210 projections while trainable state stays the same', () => {
	const full = footprint('original'),
		q = footprint('four');
	expect(full.base).toBe(269030016);
	expect(q.base).toBe(116413056);
	expect(q.overhead).toBe(6635520);
	expect(q.learning).toBe(7372812);
	expect(q.learning).toBe(full.learning);
	expect(batch('four', 1).hidden).toBe(117504);
	expect(batch('four', 4).hidden).toBe(470016);
});
test('650 MB allows both replies but only the smaller four-chat training runs', () => {
	const a = peaks('original', 4, 650),
		b = peaks('four', 4, 650);
	expect(a.reply.high).toBeLessThan(650e6);
	expect(b.reply.high).toBeLessThan(650e6);
	expect(a.exceeded).toBe(5);
	expect(b.exceeded).toBe(0);
	expect(a.update.median / 1e6).toBeCloseTo(799.446, 3);
	expect(b.update.median / 1e6).toBeCloseTo(623.915, 3);
	expect(peaks('four', 1, 260).exceeded).toBe(3);
	expect(peaks('original', 1, 650).exceeded).toBe(0);
});
test('the two extra hits can be traced to two particular held-out questions', () => {
	expect(total(before, 'route')).toBe(0);
	expect(total(answers, 'route')).toBe(11);
	expect(total(answers, 'format')).toBe(15);
	const helps = items.flatMap((item, i) =>
		answers[i].text.startsWith(item.label + ' |') &&
		!regularAnswers[i].text.startsWith(item.label + ' |')
			? [i]
			: []
	);
	expect(helps).toEqual([2, 7]);
});
