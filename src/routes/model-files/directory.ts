import {
	directory,
	parameters,
	prefix,
	smol,
	weights,
	type Container
} from '#lib/local-model/tensors.ts';
import { query, queryBytes } from '#lib/local-model/query.ts';

const original = directory('safetensors');
const entries = { safetensors: original, gguf: weights };

export const tables = (tied: boolean) => {
	const embedding = smol.vocab * smol.width;
	return { embedding, count: parameters + (tied ? 0 : embedding), copies: tied ? 1 : 2 };
};
export function record(format: Container, layer: number, matrix: string) {
	const list = entries[format];
	const suffix =
		matrix === 'k'
			? ['k_proj', 'attn_k']
			: matrix === 'down'
				? ['down_proj', 'ffn_down']
				: ['q_proj', 'attn_q'];
	const name = suffix[format === 'gguf' ? 1 : 0];
	const tensor = list.find((m) => m.layer === layer && m.name.endsWith('.' + name + '.weight'))!;
	return { ...tensor, relative: tensor.offset - prefix[format] };
}

export function header(format: Container) {
	const list = entries[format];
	const size = list.reduce((n, r) => n + r.bytes, prefix[format]);
	return { bytes: prefix[format], size, count: list.length };
}

const hex = (n: number) => n.toString(16).padStart(2, '0').toUpperCase();
const q = record('safetensors', 0, 'q'),
	packed = record('gguf', 0, 'q');
export function inspect(column: number) {
	const within = column % 32;
	const blockOffset = packed.offset + Math.floor(column / 32) * 18;
	return {
		value: query[column],
		offset: q.offset + column * 2,
		low: hex(queryBytes[2 * column]),
		high: hex(queryBytes[2 * column + 1]),
		blockOffset,
		pairOffset: blockOffset + 2 + (within % 16),
		half: within < 16 ? 'low' : 'high'
	};
}
