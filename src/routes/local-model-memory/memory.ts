import { ggufBytes } from '#lib/local-model/smol.ts';
import { headWidth, smol, prefix, weights } from '#lib/local-model/tensors.ts';

export const MiB = 2 ** 20,
	GiB = 2 ** 30;
export interface Profile {
	name: string;
	file: number;
	header: number;
	context: number;
	headWidth: number;
	kvHeads: number;
	layers: number[];
}

// Both profiles count the extents of the arrays on disk, without the file header.
// See scripts/data/local-model/memory.py for the independent directory walk.
export const profiles: Record<'smol' | 'qwen', Profile> = {
	smol: {
		name: 'SmolLM2 · 135M',
		file: ggufBytes.Q4_0,
		header: prefix.gguf,
		context: smol.context,
		headWidth,
		kvHeads: smol.kvHeads,
		layers: Array.from({ length: smol.layers }, (_, i) =>
			weights.reduce((sum, w) => sum + (w.layer === i ? w.bytes : 0), 0)
		)
	},
	qwen: {
		name: 'Qwen2.5 · 7B',
		file: 4_683_074_240,
		header: 5_954_240,
		context: 32_768,
		headWidth: 128,
		kvHeads: 4,
		layers: [
			149_112_832, 149_112_832, 149_112_832, 131_135_488, 131_135_488, 149_112_832, 131_135_488,
			148_639_744, 131_135_488, 131_608_576, 131_135_488, 131_608_576, 148_639_744, 131_135_488,
			149_112_832, 131_135_488, 131_135_488, 149_112_832, 131_135_488, 131_135_488, 149_112_832,
			131_135_488, 131_135_488, 149_112_832, 149_112_832, 149_112_832, 149_112_832, 149_112_832
		]
	}
};
export const profile = (value: unknown) => (value === 'smol' ? profiles.smol : profiles.qwen);
export function memory(bytes: number) {
	const n = Math.abs(bytes);
	if (!n) return '0 B';
	if (n < 1024) return n + ' B';
	if (n < MiB) return +(n / 1024).toFixed(2) + ' KiB';
	if (n < GiB) return +(n / MiB).toFixed(2) + ' MiB';
	return +(n / GiB).toFixed(2) + ' GiB';
}

export function cache(model: Profile, slots: number, used: number, precision = 2) {
	const context = Math.min(model.context, slots);
	const occupied = Math.min(context, used);
	const perLayer = model.kvHeads * model.headWidth * 2 * precision;
	const perToken = perLayer * model.layers.length;
	return {
		context,
		occupied,
		perLayer,
		perToken,
		capacity: context * perToken,
		live: occupied * perToken
	};
}
export function place(model: Profile, slots: number, request: number) {
	const kv = cache(model, slots, 0);
	const total = model.layers.length;
	const gpu = Math.min(request, total);
	// This exercise places the last N transformer layers and their own KV on the GPU.
	// The tables and final normalization remain in host memory even at the last stop.
	const tensors = model.file - model.header;
	const onDevice = model.layers.slice(total - gpu).reduce((s, n) => s + n, 0);
	const gpuKV = kv.perLayer * gpu * kv.context;
	return {
		gpu,
		total,
		context: kv.context,
		host: { weights: tensors - onDevice, kv: kv.capacity - gpuKV },
		device: { weights: onDevice, kv: gpuKV },
		shared: { weights: tensors, kv: kv.capacity }
	};
}

export function pool(load: { weights: number; kv: number }, free: number, reserve: number) {
	const need = load.weights + load.kv + reserve;
	const left = free - need;
	return { ...load, free, need, reserve, left, ok: left >= 0 };
}
export function budget(
	model: Profile,
	slots: number,
	request: number,
	ram: number,
	vram: number,
	extra: number
) {
	const placement = place(model, slots, request);
	const host = pool(placement.host, ram, extra);
	const device = pool(placement.device, vram, placement.gpu ? extra : 0);
	return { host, device, ok: host.ok && device.ok };
}
export function feasible(model: Profile, slots: number, ram: number, vram: number, extra: number) {
	return Array.from({ length: model.layers.length + 1 }, (_, i) => i).filter(
		(i) => budget(model, slots, i, ram, vram, extra).ok
	);
}
