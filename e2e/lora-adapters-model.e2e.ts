import { expect, test } from '@playwright/test';
import {
	adapterBytes,
	budget,
	entry,
	loadFiles,
	tile,
	replay
} from '../src/routes/lora-adapters/model';
import { items } from '../src/lib/local-assistant/routing';
test('the rank-eight counts match the saved tensors and adapter file', () => {
	expect(budget(8, 'query').projection).toBe(9216);
	expect(budget(8, 'value').projection).toBe(6144);
	expect(budget(8, 'value').all).toBe(460800);
	expect(budget(16, 'query').all).toBe(921600);
	expect(budget(8, 'query').bytes).toBe(1843200);
	expect(adapterBytes).toBe(1855888);
	expect(loadFiles('different').matched).toBe(false);
	expect(loadFiles('original').needed).toBe(270916440);
});
test('reconstruct the saved updates and compare with independent CPU and MLX products', () => {
	// NumPy float64 products from the checkpoint, including the multiplier.
	expect(entry('query', 1).delta).toBeCloseTo(0.05614164938649943, 13);
	expect(entry('value', 36).delta).toBeCloseTo(0.004944445335495606, 13);
	expect(entry('query', 1).effective).toBeCloseTo(0.31004789939, 9);
	for (const matrix of ['query', 'value']) {
		// The on-device matrix product differed by up to 0.00003469 here.
		for (const cell of tile(matrix)) expect(Math.abs(cell.delta - cell.mlx)).toBeLessThan(0.000035);
	}
});
test('turning off the adapter gives the original reply to every question', () => {
	for (const [i, item] of items.entries())
		expect(replay(i, false).reply.text).toBe(item.instruction.text);
	expect(replay(0, true).reply.text).toBe('Memory | Allow space for weights and the KV cache.');
	expect(replay(15, true).reply.text).toContain('Memory');
	expect(replay(15, true).expected).toBe('Files');
});
