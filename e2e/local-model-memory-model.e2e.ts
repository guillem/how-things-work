import { expect, test } from '@playwright/test';
import {
	profiles,
	cache,
	GiB,
	MiB,
	place,
	budget,
	pool,
	feasible
} from '../src/routes/local-model-memory/memory';
const { smol, qwen } = profiles;

test('one FP16 conversation accounts for the observed small-model cache and GQA', () => {
	const small = cache(smol, 1024, 512);
	expect(small.perToken).toBe(23040);
	expect(small.capacity / MiB).toBe(22.5);
	expect(small.live / MiB).toBe(11.25);
	expect(cache(smol, 8192, 0).capacity / MiB).toBe(180);
	expect(cache(qwen, 32768, 32768).live / GiB).toBe(1.75);
	expect(cache(qwen, 32768, 32768, 4).capacity / GiB).toBe(3.5);
});
test('switching to a smaller model cannot overfill its slots or address extra layers', () => {
	const smaller = cache(smol, 32768, 32768);
	expect(smaller.occupied).toBe(8192);
	expect(place(qwen, 32768, 30).host.weights).toBe(753_643_520);
	expect(place(smol, 8192, 30).host.weights).toBe(30_083_328);
	expect(place(qwen, 8192, 1).device.weights).toBe(149_112_832);
});
test('all placements conserve array and cache bytes on both machines', () => {
	for (const model of [smol, qwen]) {
		const total = place(model, 8192, 0).shared;
		for (let i = 0; i <= model.layers.length; i++) {
			const { host, device, shared } = place(model, 8192, i);
			expect(host.weights + device.weights).toBe(total.weights);
			expect(host.kv + device.kv).toBe(total.kv);
			expect(shared).toEqual(total);
		}
	}
});
test('two layer splits fit the starting example and a longer window eliminates both', () => {
	expect(feasible(qwen, 8192, 4 * GiB, 2 * GiB, 512 * MiB)).toEqual([9, 10]);
	expect(feasible(qwen, 32768, 4 * GiB, 2 * GiB, 512 * MiB)).toEqual([]);
	const cpu = budget(qwen, 8192, 0, 6 * GiB, 0, 512 * MiB);
	expect(cpu.ok).toBe(true);
	expect(cpu.device.need).toBe(0);
	expect(budget(qwen, 8192, 14, 4 * GiB, 2 * GiB, GiB / 2).device.left / MiB).toBeCloseTo(-576, 2);
});
test('shortening the allocated context can free just enough unified memory', () => {
	const first = pool(place(qwen, 8192, 14).shared, 5 * GiB, 512 * MiB);
	const next = pool(place(qwen, 2048, 0).shared, 5 * GiB, 512 * MiB);
	expect(first.ok).toBe(false);
	expect(next.left / MiB).toBeCloseTo(35.55, 2);
	expect(pool(place(qwen, 2048, 28).shared, next.need, 512 * MiB).ok).toBe(true);
});
