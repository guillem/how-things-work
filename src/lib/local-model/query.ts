/** First 64 BF16 values of model.layers.0.self_attn.q_proj.weight from HuggingFaceTB.
 * Unmodified bytes represented in hex. See static/smollm-notice.txt (Apache 2.0). */
const source =
	'9abd263ecbbd3bbf963ff3bda53d2f3f1a3e803d72be2dbff4be383e23be073f' +
	'3cbe863eb63d30beb8bce63b29bf89bec3bb023e96bca4bddebe043dab3d24bd' +
	'b2bebd3e923f0c3c5fbf063e3a3ea2be3a3ccebd76be873ecc3e94be5cbe0fbf' +
	'3ebf98beda3d263dc8be183ea2bee9bd153dad3d86be1a3d49bd0e3e273c63bf';

export const bytesFromHex = (hex: string) =>
	Array.from({ length: hex.length / 2 }, (_, i) => parseInt(hex.slice(2 * i, 2 * i + 2), 16));
export const queryBytes = bytesFromHex(source);

/** BF16 is the upper half of the 32-bit floating-point layout. */
export function bf16(low: number, high: number) {
	const bits = new DataView(new ArrayBuffer(4));
	bits.setUint8(0, high);
	bits.setUint8(1, low);
	return bits.getFloat32(0, false);
}
export const query = Array.from({ length: queryBytes.length / 2 }, (_, i) =>
	bf16(queryBytes[2 * i], queryBytes[2 * i + 1])
);
