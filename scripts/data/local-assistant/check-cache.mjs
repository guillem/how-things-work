// Make a fresh, private copy for each branch. The editor only substitutes
// validated numbers into a fixed template. No model text is executed.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import {
	initial,
	proposal,
	runTests,
	source
} from '../../../src/routes/agent-harnesses/workshop.ts';

const { request, permit } = JSON.parse(readFileSync(0, 'utf8'));
const dir = mkdtempSync(join(tmpdir(), 'cache-test-'));
try {
	const file = join(dir, 'cache.js');
	writeFileSync(file, source(initial), { flag: 'wx' });
	const constants = request && permit === true ? proposal(request) : initial;
	if (permit === true) writeFileSync(file, source(constants));
	const { cacheMiB } = await import(pathToFileURL(file).href);
	const tests = runTests(constants).map(({ slots, want, got }) => {
		const actual = cacheMiB(slots);
		assert.equal(actual, got);
		return { slots, got: actual, want, pass: actual === want };
	});
	console.log(JSON.stringify({ file: readFileSync(file, 'utf8'), tests }));
} finally {
	rmSync(dir, { recursive: true });
}
