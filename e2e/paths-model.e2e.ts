import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { parseCatalog } from '../src/lib/catalog-parse';
import { assertPaths, parsePaths, stops, place, neighbours } from '../src/lib/paths-parse';

const catalog = parseCatalog(readFileSync('docs/TOPICS.md', 'utf8'));
const source = readFileSync('docs/PATHS.md', 'utf8');
const paths = parsePaths(source);
const expected = [
	'how-chatbots-answer',
	'learning-from-data',
	'ngram-text-models',
	'gradient-descent',
	'neural-networks',
	'embeddings',
	'language-models',
	'transformers',
	'tokenization',
	'positional-encoding',
	'residual-stream-logit-lens',
	'training-a-tiny-language-model',
	'scaling-laws',
	'rlhf-alignment',
	'chain-of-thought-scratchpad',
	'kv-cache-inference',
	'speculative-decoding',
	'model-downloads',
	'model-files',
	'weight-quantization',
	'local-model-memory',
	'chat-templates',
	'local-inference',
	'prompting-and-evaluation',
	'fine-tuning',
	'lora-adapters',
	'qlora',
	'retrieval-augmented-generation',
	'structured-output',
	'tool-calling',
	'agent-harnesses'
];

const reading = (slugs: string) => `## example
- **Title:** An example
- **Promise:** Learn by reading.
- **Chapters:**
  - First: ${slugs}`;

test('the language-model path has 31 stops from a first chat to testing an agent harness in prerequisite order', () => {
	expect(() => assertPaths(paths, catalog)).not.toThrow();
	expect(paths.map((p) => p.id)).toEqual(['language-models']);
	expect(stops(paths[0])).toEqual(expected);
	expect(paths[0].chapters.map((c) => c.title)).toEqual([
		'First predictions',
		'The network',
		'The model',
		'Training and serving',
		'Files from Hugging Face',
		'Running locally',
		'Teaching a task',
		'Building an assistant'
	]);
	for (const c of paths[0].chapters) expect(c.guide).toMatch(/\?$/);
});

test('unknown stops and prerequisites placed later are actionable authoring errors', () => {
	expect(() => assertPaths(parsePaths(reading('unknown-topic')), catalog)).toThrow(
		/example.*unknown-topic/
	);
	expect(() =>
		assertPaths(parsePaths(reading('ngram-text-models, learning-from-data')), catalog)
	).toThrow(/example.*ngram-text-models.*learning-from-data.*earlier/);
	// Off-path prerequisites are allowed, without being silently added to the reading.
	const offPath = parsePaths(reading('gradient-descent'));
	expect(() => assertPaths(offPath, catalog)).not.toThrow();
	expect(stops(offPath[0])).toEqual(['gradient-descent']);
});

test('empty input is allowed and multiple paths retain their independent order', () => {
	expect(parsePaths('')).toEqual([]);
	const multiple = parsePaths(
		reading('learning-from-data') +
			'\n' +
			reading('gradient-descent').replace('## example', '## other')
	);
	expect(multiple.map((p) => p.id)).toEqual(['example', 'other']);
	expect(() => assertPaths(multiple, catalog)).not.toThrow();
});

for (const [name, input] of [
	['missing title', reading('learning-from-data').replace('- **Title:** An example', '')],
	[
		'missing promise',
		reading('learning-from-data').replace('- **Promise:** Learn by reading.', '')
	],
	['empty chapter', reading('')],
	[
		'guide before its chapter',
		reading('learning-from-data').replace('  - First:', '    > What?\n  - First:')
	],
	['empty chapter guide', reading('learning-from-data') + '\n    >'],
	['repeated chapter guide', reading('learning-from-data') + '\n    > How?\n    > What?'],
	[
		'a later chapter outside the list',
		reading('learning-from-data') + '\n- Second: gradient-descent'
	],
	['missing chapters', reading('learning-from-data').split('- **Chapters:**')[0]],
	['invalid slug', reading('Learning From Data')],
	[
		'repeated stop across chapters',
		reading('learning-from-data') + '\n  - Second: learning-from-data'
	],
	['repeated path id', reading('learning-from-data') + '\n' + reading('gradient-descent')]
]) {
	test(`rejects ${name}`, () => {
		expect(() => parsePaths(input)).toThrow(/PATHS.md.*example/);
	});
}

test('positions and navigation cross chapters and stop at the ends', () => {
	const path = paths[0];
	expect(place(path, 'gradient-descent')).toMatchObject({
		index: 4,
		chapter: { title: 'The network' }
	});
	expect(neighbours(path, 'gradient-descent')).toEqual({
		previous: 'ngram-text-models',
		next: 'neural-networks'
	});
	expect(neighbours(path, expected[0])).toEqual({ previous: undefined, next: expected[1] });
	expect(neighbours(path, 'speculative-decoding')).toEqual({
		previous: 'kv-cache-inference',
		next: 'model-downloads'
	});
	expect(neighbours(path, 'weight-quantization')).toEqual({
		previous: 'model-files',
		next: 'local-model-memory'
	});
	expect(neighbours(path, 'local-inference')).toEqual({
		previous: 'chat-templates',
		next: 'prompting-and-evaluation'
	});
	expect(neighbours(path, 'qlora')).toEqual({
		previous: 'lora-adapters',
		next: 'retrieval-augmented-generation'
	});
	expect(neighbours(path, 'tool-calling')).toEqual({
		previous: 'structured-output',
		next: 'agent-harnesses'
	});
	expect(neighbours(path, 'agent-harnesses')).toEqual({
		previous: 'tool-calling',
		next: undefined
	});
	expect(place(path, 'photosynthesis')).toBeUndefined();
	expect(neighbours(path, 'photosynthesis')).toEqual({ previous: undefined, next: undefined });
});
