import { bytesFromHex, query } from '#lib/local-model/query.ts';
import { ggufBytes } from '#lib/local-model/smol.ts';
import { parameters, prefix, weights, type Storage } from '#lib/local-model/tensors.ts';

// A deliberately simple teaching encoder with an exact zero, equal spacing and an unused code.
// No rounding of the scale itself here. Below, we decode the actual GGUF instead.
export function grid(bits: number, gain = 1, group = 32, block = 0) {
	const values = query.slice(block * 32, (block + 1) * 32);
	values[4] *= gain;
	const steps = 2 ** (bits - 1) - 1;
	const scales = Array.from(
		{ length: values.length / group },
		(_, i) => Math.max(...values.slice(i * group, (i + 1) * group).map(Math.abs)) / steps
	);
	const rounded = values.map((v, i) => {
		const unit = scales[Math.floor(i / group)];
		return unit ? unit * Math.sign(v) * Math.round(Math.abs(v) / unit) : 0;
	});
	const error = rounded.reduce((sum, v, i) => sum + Math.abs(v - values[i]), 0) / values.length;
	return { values, scales, steps, rounded, error, zeros: rounded.filter((v) => v === 0).length };
}

// First 36 bytes at file position 33,668,704 in the pinned Q4_0 GGUF.
// Extracted without re-encoding. Attribution and license in static/smollm-notice.txt.
const blocks = bytesFromHex(
	'5eb09967799d8089d7a387788a9dbb877984' + '95b0daa57088be77a79a8879aa86857a89ec'
);

function readScale(offset: number) {
	// The two scales in this sample are finite, normal IEEE binary16 numbers.
	const word = blocks[offset] + 256 * blocks[offset + 1];
	const sign = word >= 0x8000 ? -1 : 1;
	const exponent = (word >>> 10) & 31;
	return sign * (1 + (word & 1023) / 1024) * 2 ** (exponent - 15);
}

export function unpack(column: number) {
	const block = Math.floor(column / 32),
		offset = block * 18;
	const byte = column % 16,
		high = column % 32 >= 16;
	const pair = blocks[offset + 2 + byte];
	const code = high ? pair >>> 4 : pair & 15;
	const scale = readScale(offset);
	const value = (code - 8) * scale;
	const source = query[column];
	return { block, byte, high, pair, scale, code, value, source, error: Math.abs(value - source) };
}
export const decoded = query.map((_, i) => unpack(i));
export const precision = (value: number, n = 5) =>
	Number(value.toFixed(n)).toString().replace('-', '−');

export function sums(probe: string) {
	let source = 0,
		converted = 0;
	const readings = [{ source, converted }];
	for (const [i, d] of decoded.entries()) {
		const input = probe === 'weights' ? d.source : probe === 'alternate' && i % 2 ? -1 : 1;
		source += input * d.source;
		converted += input * d.value;
		readings.push({ source, converted });
	}
	return readings;
}

function storage(type: Storage) {
	return weights.filter((w) => w.type === type).reduce((sum, w) => sum + w.bytes, 0);
}
export const payload = [
	{ title: 'Q4_0 blocks', bytes: storage('Q4_0') },
	{ title: 'Token table · Q8_0', bytes: storage('Q8_0') },
	{ title: 'Q4_1 blocks', bytes: storage('Q4_1') },
	{ title: 'F32 norms', bytes: storage('F32') },
	{ title: 'Header and padding', bytes: prefix.gguf }
];
export const choices = ['Q4_0', 'Q4_K_M', 'Q8_0', 'f16'] as const;
export type Choice = (typeof choices)[number];
export function cost(file: Choice) {
	const bytes = ggufBytes[file];
	return { bytes, bits: (8 * bytes) / parameters, saving: 1 - bytes / ggufBytes.f16 };
}
