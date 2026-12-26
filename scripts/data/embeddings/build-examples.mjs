#!/usr/bin/env node
// Rebuild the first two steps from the shipped file, without redownloading
// GloVe or rerunning the map layout. Keep the original quantised rows exactly.
import { writeFileSync } from 'node:fs';
import { DIMS, WORDS, VECTORS } from '../../../src/routes/embeddings/glove-data.ts';
import { spec } from '../../../src/routes/embeddings/steps.ts';

const words = new Set();
for (const step of spec.steps) {
	if (step.scene !== 'vectors') continue;
	for (const control of step.controls ?? []) {
		if (control.type === 'select') for (const option of control.options) words.add(option.value);
	}
}

const vocabulary = WORDS.split(' ');
const vectors = Buffer.from(VECTORS, 'base64');
const rows = Array.from(words, (word) => {
	const i = vocabulary.indexOf(word);
	if (i < 0) throw new Error(`Missing GloVe example: ${word}`);
	return vectors.subarray(i * DIMS, (i + 1) * DIMS);
});
const out = new URL('../../../src/routes/embeddings/glove-examples.ts', import.meta.url);
writeFileSync(
	out,
	`// GloVe 6B, Pennington, Socher & Manning (2014), PDDL 1.0.
// Exact rows from glove-data.ts. Regenerate with node scripts/data/embeddings/build-examples.mjs
export const DIMS = ${DIMS};
export const WORDS = '${[...words].join(' ')}';
export const VECTORS =
	'${Buffer.concat(rows).toString('base64')}';
`
);
