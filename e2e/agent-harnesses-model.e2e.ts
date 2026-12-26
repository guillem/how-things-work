import { expect, test } from '@playwright/test';
import {
	compare,
	edit,
	example,
	followUp,
	handoff,
	original,
	runs,
	trace
} from '../src/routes/agent-harnesses/model';
import { calculate } from '../src/routes/tool-calling/tool';
import {
	check,
	initial,
	proposal,
	runTests,
	source,
	validUnits
} from '../src/routes/agent-harnesses/workshop';

test('the replay and independent on-disk runs agree for all three files and the calculator', () => {
	expect(source(initial)).toBe(original.file);
	expect(runTests(initial)).toEqual(original.tests);
	for (const r of runs) {
		const approved = edit(r, true);
		expect(source(approved.saved)).toBe(r.editor.saved.file);
		expect(approved.tests).toEqual(r.editor.saved.tests);
		const observed = calculate(r.calculator.request.text, r.slots);
		expect(observed).toEqual(JSON.parse(r.calculator.message));
		expect(observed).toEqual({ slots: r.slots, MiB: check(initial, r.slots).want });
		expect(trace(r, 'chat').map((item) => item.text)).toEqual([r.question, r.chat.text]);
		for (const m of ['editor', 'calculator'] as const) {
			expect(trace(r, m).map((item) => item.text)).toEqual([
				r.question,
				r[m].request.text,
				r[m].message,
				r[m].reply.text
			]);
		}
	}
});
test('a correct sentence can coexist with a broken file, including after a duplicate retry', () => {
	const row = example(4096);
	expect(compare(row, 'chat').amount).toBe('59.33 MiB');
	expect(compare(row, 'calculator')).toMatchObject({
		amount: '90 MiB',
		changed: false,
		result: { got: 102.4, pass: false }
	});
	expect(compare(row, 'editor')).toMatchObject({
		amount: '90.0 MiB',
		changed: true,
		result: { got: 92.16, want: 90, pass: false }
	});
	expect(followUp(row, true)?.repeated).toBe(true);
	expect(followUp(row, false)).toBeUndefined();
	expect(compare(example(1024), 'editor').amount).toBe('22.5 MiB per slot');
});
test('permission controls the file and test outcome even when the requested edit is correct', () => {
	const row = example(8192);
	const blocked = edit(row, false);
	expect(blocked.changed).toBe(false);
	expect(blocked.tests).toEqual(original.tests);
	expect(blocked.reply.text).toContain('unchanged');
	const allowed = edit(row, true);
	expect(allowed.passed).toBe(3);
	expect(allowed.tests.map((t) => t.got)).toEqual([22.5, 90, 180]);
	expect(followUp(row, true)).toBeUndefined();
	// The exercise also works away from the three recordings.
	expect(check(allowed.saved, 512)).toMatchObject({ got: 11.25, want: 11.25, pass: true });
	expect(check({ kib_per_slot: 24, kib_per_mib: 1024 }, 512)).toMatchObject({
		got: 12,
		want: 11.25,
		pass: false
	});
});
test('a fresh review can miss an explicit failure, and its reply cannot change the measured result', () => {
	const r = example(4096);
	expect(handoff(r, 'answer').reply.text).toBe('PASS');
	expect(handoff(r, 'both').note).toContain('FAIL');
	expect(handoff(r, 'both')).toMatchObject({
		passed: false,
		agrees: false,
		reply: { text: 'PASS' }
	});
	expect(handoff(r, 'log')).toMatchObject({ passed: false, agrees: true, reply: { text: 'FAIL' } });
	expect(handoff(example(1024), 'both').agrees).toBe(true);
	expect(handoff(example(8192), 'log').passed).toBe(true);
});
test('the fixture accepts two bounded numbers only, never a path or a command', () => {
	const text = example(8192).editor.request.text;
	for (const bad of [
		text + text,
		text.replace('edit_constants', 'shell'),
		text.replace('1024', '0'),
		text.replace('1024', '1e400'),
		text.replace('22.5', '"22.5"'),
		text.replace('1024', '1024,"path":"elsewhere"')
	])
		expect(() => proposal(bad)).toThrow();
});

test('the same physical outputs can come from two incorrect conversion factors', () => {
	const doubled = { kib_per_slot: 45, kib_per_mib: 2048 };
	expect(runTests(doubled).map((x) => x.got)).toEqual([22.5, 90, 180]);
	expect(validUnits(doubled)).toBe(false);
	expect(validUnits(edit(example(8192), true).saved)).toBe(true);
});
