import { cache, profiles, MiB } from '../local-model-memory/memory.ts';

// The editor accepts data for two constants in one fixed file. It cannot
// receive a path, a replacement expression, arbitrary code or a test command.
export interface Constants {
	kib_per_slot: number;
	kib_per_mib: number;
}
export const initial: Constants = { kib_per_slot: 25, kib_per_mib: 1000 };
export const counts = [1024, 4096, 8192];
const fields = (data: unknown): data is Record<string, unknown> =>
	typeof data === 'object' && data !== null && !Array.isArray(data);
const allowed = (n: unknown): n is number => typeof n === 'number' && n >= 1 && n <= 8192;

export function proposal(text: string): Constants {
	const match = /^<tool_call>\s*(\{[\s\S]*\})\s*<\/tool_call>$/.exec(text.trim());
	if (!match) throw Error('Expected one tool call');
	const call: unknown = JSON.parse(match[1]);
	if (!fields(call) || call.name !== 'edit_constants' || Object.keys(call).length !== 2)
		throw Error('Expected the editor');
	const args = call.arguments;
	if (
		!fields(args) ||
		Object.keys(args).length !== 2 ||
		!allowed(args.kib_per_slot) ||
		!allowed(args.kib_per_mib)
	)
		throw Error('Expected two numbers in range');
	return { kib_per_slot: args.kib_per_slot, kib_per_mib: args.kib_per_mib };
}

export function source({ kib_per_slot, kib_per_mib }: Constants) {
	if (!allowed(kib_per_slot) || !allowed(kib_per_mib)) throw Error('Invalid constant');
	return `const kib_per_slot = ${kib_per_slot};
const kib_per_mib = ${kib_per_mib};
export function cacheMiB(slots) {
  return slots * kib_per_slot / kib_per_mib;
}`;
}

// A correct ratio alone does not establish that the two unit labels are true.
const KiB = 2 ** 10;
const perSlot = cache(profiles.smol, 1, 0).perToken;
export function validUnits(c: Constants) {
	return c.kib_per_slot === perSlot / KiB && c.kib_per_mib === MiB / KiB;
}

// Recompute every result in the browser without evaluating JavaScript from a
// recording. The recorder also runs the actual on-disk fixture through Node.
export function check(constants: Constants, slots: number) {
	const got = (slots * constants.kib_per_slot) / constants.kib_per_mib;
	const want = cache(profiles.smol, slots, 0).capacity / MiB;
	return { slots, got, want, pass: got === want };
}
export function runTests(constants: Constants) {
	return counts.map((n) => check(constants, n));
}
