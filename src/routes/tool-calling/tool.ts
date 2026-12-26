import { cache, profiles, MiB } from '../local-model-memory/memory.ts';

export const limit = profiles.smol.context;
export const bytesPerSlot = cache(profiles.smol, 1, 0).perToken;

export function wrap(slots: number) {
	return `<tool_call>\n${JSON.stringify({ name: 'cache_size', arguments: { slots } })}\n</tool_call>`;
}

const object = (data: unknown): data is Record<string, unknown> =>
	typeof data === 'object' && data !== null && !Array.isArray(data);

type Refusal = { error: string };
export function inspect(text: string, expected: number | null): Refusal | { slots: number } {
	const block = /^<tool_call>\s*(\{[\s\S]*\})\s*<\/tool_call>$/.exec(text.trim());
	if (!block) return { error: 'Expected one tool call' };
	let data: unknown;
	try {
		data = JSON.parse(block[1]);
	} catch {
		return { error: 'Invalid JSON' };
	}
	if (!object(data) || data.name !== 'cache_size') return { error: 'Unknown tool' };
	const args = data.arguments;
	if (!object(args) || !Object.hasOwn(args, 'slots')) return { error: 'Missing slots' };
	if (Object.keys(data).length !== 2 || Object.keys(args).length !== 1)
		return { error: 'Unexpected field' };
	const slots = args.slots;
	if (typeof slots !== 'number' || !Number.isInteger(slots)) return { error: 'Use a whole number' };
	if (slots < 1 || slots > limit) return { error: 'Outside 1 to 8,192' };
	// In this demo the app owns the slot selector. A model cannot supply consent for it.
	if (expected === null) return { error: 'Ask how many slots' };
	if (slots !== expected) return { error: 'Slots do not match' };
	return { slots };
}

export function calculate(
	text: string,
	expected: number | null
): Refusal | { slots: number; MiB: number } {
	const check = inspect(text, expected);
	if ('error' in check) return check;
	const { slots } = check;
	return { slots, MiB: cache(profiles.smol, slots, 0).capacity / MiB };
}
