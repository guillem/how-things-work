import { expect, test } from '@playwright/test';
import {
	assess,
	completion,
	decline,
	fieldTrial,
	fix,
	grades,
	quotes,
	stepAt,
	trace
} from '../src/routes/structured-output/model';
import { passage } from '../src/lib/local-assistant/library';
test('parsing, a matching schema and a real ID are different requirements', () => {
	expect(assess(fieldTrial('cut'), 'M1')[0]).toBe(false);
	for (const text of [
		'null',
		'[]',
		'{"lesson":"Memory"}',
		fieldTrial('wrongType'),
		'{"lesson":"Memory","quote":"test","extra":false}'
	]) {
		expect(assess(text, 'M1').slice(0, 2)).toEqual([true, false]);
	}
	expect(assess(fieldTrial('free'), 'M1')).toEqual([true, true, false, false, false]);
	expect(assess(fieldTrial('clean'), 'M1').every(Boolean)).toBe(true);
});
test('a real next-token preference is excluded by the compact layout', () => {
	expect(stepAt(3).preferred).toBe('":');
	expect(stepAt(3).winner).toBe('":"');
	expect(stepAt(4).legal.sort()).toEqual(['Bits', 'Chat', 'Files', 'Memory']);
	expect(stepAt(9).remaining).toBe(2);
	expect(stepAt(trace.length).prefix).toEqual(completion(0, true).text);
	expect(stepAt(trace.length).winner).toBe('END');
});
test('the grammar fixes the shape while the app must still validate the evidence', () => {
	for (const item of quotes) expect(passage(item.id).text).toContain(item.quote);
	expect(grades(false).totals).toEqual([4, 4, 2, 1, 1]);
	expect(grades(true).totals).toEqual([6, 6, 6, 3, 2]);
	expect(fix('Memory', 3).text).toBe(completion(2, true).text);
	expect(fix('Bits', 3).passes.every(Boolean)).toBe(true);
	expect(fix('Memory', 1).passes).toEqual([true, true, true, true, false]);
});
test('adding a way out does not guarantee that Qwen takes it', () => {
	expect(decline('forced').possible).toBe(false);
	expect(decline('allowed').possible).toBe(true);
	expect(decline('allowed').declined).toBe(false);
	expect(decline('human').declined).toBe(true);
});
