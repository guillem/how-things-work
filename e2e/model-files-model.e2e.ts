import { expect, test } from '@playwright/test';
import { header, inspect, record, tables } from '../src/routes/model-files/directory';
import { bf16 } from '../src/lib/local-model/query';

test('both reconstructed directories end at the last byte listed by the Hub', () => {
	expect(header('gguf').size).toBe(91_893_088);
	expect(header('safetensors').size).toBe(269_060_552);
	expect(tables(true).count).toBe(134_515_008);
	expect(tables(false).count).toBe(162_826_560);
});

test('the first row is at the addresses read from the two model headers, even past layer 10', () => {
	// Independent offsets from the reference files, including the out-of-numeric-order records.
	for (const [layer, st, gg] of [
		[0, 62849096, 33668704],
		[10, 77009480, 37769824],
		[2, 147811400, 57722464],
		[29, 218613320, 77675104]
	]) {
		expect(record('safetensors', layer, 'q').offset).toBe(st);
		expect(record('gguf', layer, 'q').offset).toBe(gg);
	}
	expect(record('gguf', 10, 'down').bytes).toBe(552960);
	expect(record('safetensors', 0, 'k').count).toBe(110592);
});

test('decode actual little-endian BF16 values and locate their packed halves', () => {
	expect(bf16(0, 0x3f)).toBe(0.5);
	expect(inspect(0).value).toBe(-0.0751953125);
	expect(inspect(4).value).toBe(1.171875);
	expect(inspect(63).value).toBe(-0.88671875);
	expect(inspect(0).pairOffset).toBe(33668706);
	expect(inspect(16).pairOffset).toBe(inspect(0).pairOffset);
	expect(inspect(32).pairOffset).toBe(33668724);
	expect(inspect(63).pairOffset).toBe(33668739);
});
