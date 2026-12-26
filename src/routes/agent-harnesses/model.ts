import data from './recordings.json' with { type: 'json' };
import { check, initial, proposal, runTests, source } from './workshop.ts';

export const { runs, instruction, review, retry, original, denial } = data;
export type Run = (typeof runs)[number];
export type Harness = 'chat' | 'calculator' | 'editor';
export const names = { chat: 'Chat', calculator: 'Calculator', editor: 'Coding' } as const;
export const number = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 4 });
export function example(slots: number) {
	return runs.find((row) => row.slots === slots)!;
}

export function first(row: Run, mode: Harness) {
	return mode === 'chat' ? row.chat : row[mode].request;
}
export function last(row: Run, mode: Harness) {
	return mode === 'chat' ? row.chat : row[mode].reply;
}

// A literal excerpt for the small overview. Keep “per slot” even though it
// makes the answer wrong. The full sentences are available in the trace.
export function amount(reply: string) {
	const match = /(\d+(?:\.\d+)?)\s*MiB( per slot)?/.exec(reply);
	return match ? match[1] + ' MiB' + (match[2] ?? '') : 'No amount';
}

export function edit(row: Run, allowed: boolean) {
	const proposed = proposal(row.editor.request.text);
	const saved = allowed ? proposed : initial;
	const tests = runTests(saved);
	const passed = tests.filter((r) => r.pass).length;
	return {
		proposed,
		saved,
		tests,
		passed,
		message: allowed ? row.editor.message : denial,
		reply: allowed ? row.editor.reply : row.editor.denied,
		changed: source(saved) !== source(initial)
	};
}

export function compare(row: Run, mode: Harness) {
	const constants = mode === 'editor' ? proposal(row.editor.request.text) : initial;
	const result = check(constants, row.slots);
	const answer = last(row, mode);
	return {
		answer,
		amount: amount(answer.text),
		result,
		changed: source(constants) !== source(initial)
	};
}

export function followUp(row: Run, enabled: boolean) {
	const { retry, request } = row.editor;
	if (!retry || !enabled) return;
	const again = proposal(retry.text);
	return { reply: retry, repeated: source(again) === source(proposal(request.text)) };
}

export function handoff(row: Run, mode: string) {
	const item = row.handoff[mode === 'both' ? 'both' : mode === 'log' ? 'log' : 'answer'];
	const verdict = /^(PASS|FAIL)\b/.exec(item.reply.text)?.[1];
	const passed = row.editor.saved.tests.every((t) => t.pass);
	return { ...item, passed, agrees: verdict === (passed ? 'PASS' : 'FAIL') };
}

export function trace(row: Run, mode: Harness) {
	const request = first(row, mode);
	const question = { from: 'Reader', text: row.question, note: 'Same question' };
	const start = {
		from: 'Qwen',
		text: request.text,
		note: request.input + ' in · ' + request.chosen + ' out'
	};
	if (mode === 'chat') return [question, start];
	const { message, reply } = row[mode];
	return [
		question,
		start,
		{ from: mode === 'editor' ? 'Test runner' : 'Calculator', text: message, note: 'Tool result' },
		{ from: 'Qwen', text: reply.text, note: reply.input + ' in · ' + reply.chosen + ' out' }
	];
}

// Equal slider spacing makes 1,000 and 1,024 both easy to reach on a phone.
// The last pair keeps the same ratio but mislabels both physical quantities.
export const factors = {
	kib_per_slot: [20, 21, 22, 22.5, 23, 24, 25, 45],
	kib_per_mib: [1000, 1008, 1016, 1024, 1032, 1040, 2048]
};
export function version(row: Run, file: string, rate: number, unit: number) {
	if (file === 'original') return initial;
	if (file === 'model') return proposal(row.editor.request.text);
	return { kib_per_slot: factors.kib_per_slot[rate], kib_per_mib: factors.kib_per_mib[unit] };
}
