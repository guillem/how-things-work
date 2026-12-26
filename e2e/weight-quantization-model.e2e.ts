import { expect, test } from '@playwright/test';
import { cost, grid, unpack, payload, sums } from '../src/routes/weight-quantization/rounding';

test('a large neighbour costs resolution until the groups are split', () => {
	expect(grid(4).zeros).toBe(11);
	const one = grid(4, 8),
		split = grid(4, 8, 8);
	expect(one.zeros).toBe(28);
	expect(split.zeros).toBe(9);
	expect(split.error).toBeLessThan(one.error);
	expect(grid(8, 8).error).toBeLessThan(one.error);
	expect(grid(2).rounded[1]).toBe(0);
});

test('both halves and both signed scales agree with the independent GGUF read', () => {
	// Python binary16 decoding from the two on-disk blocks, including the last high nibble.
	expect(unpack(4).source).toBe(1.171875);
	expect(unpack(4).value).toBe(1.091796875);
	expect(unpack(20).value === 0).toBe(true);
	expect(unpack(34).value).toBe(1.1455078125);
	expect(unpack(63).value).toBe(-0.859130859375);
});

test('the first 64 elements give different dot-product errors depending on the input', () => {
	const ones = sums('ones');
	expect(ones[32].converted).toBe(-0.81884765625);
	expect(ones[64].source).toBeCloseTo(-3.72543335, 7);
	expect(sums('alternate')[64].converted).toBeCloseTo(-0.6890869141, 8);
	expect(sums('weights')[64].converted).toBeCloseTo(9.2737320662, 8);
});

test('all storage classes account for the exact download', () => {
	expect(payload.reduce((sum, v) => sum + v.bytes, 0)).toBe(91_893_088);
	expect(cost('Q4_0').bits).toBeCloseTo(5.46515, 5);
	expect(cost('Q4_K_M').bytes).toBe(105_454_432);
});
