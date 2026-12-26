import { expect, test } from '@playwright/test';
import { library } from '../src/lib/local-assistant/library';
import { retrieval, run, value, small } from '../src/routes/retrieval-augmented-generation/model';
import { spec as memory } from '../src/routes/local-model-memory/steps';
import { spec as chat } from '../src/routes/chat-templates/steps';
import { spec as bits } from '../src/routes/weight-quantization/steps';
import { spec as files } from '../src/routes/model-downloads/steps';

test('each passage can be found on the step that it cites', () => {
	for (const p of library) {
		const step = [memory, chat, bits, files]
			.find((s) => s.slug === p.slug)
			?.steps.find((s) => s.id === p.step);
		expect(step?.body.replace(/<[^>]*>/g, '').replace(/\s+/g, ' '), p.id).toContain(p.text);
	}
});
test('reranking rescues the preallocation passage only if it was in the shortlist', () => {
	expect(retrieval(1, 3, false).ranked[0].id).toBe('C2');
	expect(retrieval(1, 3, true).ranked[0].id).toBe('M1');
	expect(retrieval(1, 2, true).ranked.map((p) => p.id)).not.toContain('M1');
	expect(retrieval(2, 3, false).ranked[0].id).toBe('F2');
	expect(retrieval(2, 3, true).ranked[0].id).toBe('C2');
});
test('the actual prompt contains the top passages and gives the models the same text', () => {
	const ranked = retrieval(0, 3, true).ranked;
	const context = ranked
		.slice(0, 2)
		.map((p) => '[' + p.id + '] ' + p.source.text)
		.join('\n');
	expect(value.replies.normal.context).toBe(context);
	expect(small.replies.normal.context).toBe(context);
	expect(value.replies.normal.input).toBe(166);
	expect(value.replies.only.input).toBe(117);
	expect(small.replies.normal.ended).toBe(false);
});
test('editing the evidence changes the amount but keeping the ID cannot validate it', () => {
	expect(run('normal').supports).toBe(true);
	const edited = run('edited'),
		missing = run('missing');
	expect(edited.reply.text).toBe('31.5 MiB');
	expect(edited.copies).toBe(true);
	expect(edited.unchanged).toBe(false);
	expect(edited.supports).toBe(false);
	expect(missing.reply.text).toBe('Not given');
	expect(missing.id).toBe('M2');
	expect(missing.found).toBe(true);
	expect(missing.supports).toBe(false);
});
