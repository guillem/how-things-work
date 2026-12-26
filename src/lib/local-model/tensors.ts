/** SmolLM2-135M-Instruct, not a generic Llama size formula. The two pinned directories
 * and the order used here were checked with scripts/data/local-model/weights.py. */
export const smol = {
	vocab: 49_152,
	width: 576,
	hidden: 1536,
	layers: 30,
	heads: 9,
	kvHeads: 3,
	context: 8192
};
export const headWidth = smol.width / smol.heads;
const kv = headWidth * smol.kvHeads;
export const formats = {
	BF16: { block: 1, bytes: 2 },
	F32: { block: 1, bytes: 4 },
	Q8_0: { block: 32, bytes: 34 },
	Q4_0: { block: 32, bytes: 18 },
	Q4_1: { block: 32, bytes: 20 }
};
export type Storage = keyof typeof formats;
export const prefix = { safetensors: 30_536, gguf: 1_785_952 };
export type Container = keyof typeof prefix;

interface ArrayInfo {
	name: string;
	rows: number;
	cols: number;
	layer: number | null;
	type: Storage;
	count: number;
	offset: number;
	bytes: number;
}

// Both writers walked tensor names in text order: layer 10 precedes layer 2.
// GGUF shapes here are shown in rows × columns, like the source matrix.
export function directory(format: Container) {
	const gguf = format === 'gguf';
	const list: ArrayInfo[] = [];
	let offset = prefix[format];
	function add(
		layer: number | null,
		st: string,
		gg: string,
		rows: number,
		cols: number,
		storage: Storage
	) {
		const name =
			layer === null
				? gguf
					? gg
					: 'model.' + st
				: gguf
					? `blk.${layer}.${gg}`
					: `model.layers.${layer}.${st}`;
		const type = gguf ? storage : 'BF16';
		const { bytes: stride, block } = formats[type];
		const count = rows * cols,
			bytes = (count / block) * stride;
		list.push({ layer, name: name + '.weight', rows, cols, type, count, offset, bytes });
		// In this particular GGUF all byte lengths are already multiples of 32.
		offset += bytes;
	}
	const { vocab, width: w, hidden: h, layers } = smol;
	add(null, 'embed_tokens', 'token_embd', vocab, w, 'Q8_0');
	const order = Array.from({ length: layers }, (_, i) => i).sort((a, b) =>
		String(a).localeCompare(String(b), 'en', { numeric: false })
	);
	for (const i of order) {
		add(i, 'input_layernorm', 'attn_norm', 1, w, 'F32');
		add(i, 'mlp.down_proj', 'ffn_down', w, h, [0, 1, 10].includes(i) ? 'Q4_1' : 'Q4_0');
		add(i, 'mlp.gate_proj', 'ffn_gate', h, w, 'Q4_0');
		add(i, 'mlp.up_proj', 'ffn_up', h, w, 'Q4_0');
		add(i, 'post_attention_layernorm', 'ffn_norm', 1, w, 'F32');
		add(i, 'self_attn.k_proj', 'attn_k', kv, w, 'Q4_0');
		add(i, 'self_attn.o_proj', 'attn_output', w, w, 'Q4_0');
		add(i, 'self_attn.q_proj', 'attn_q', w, w, 'Q4_0');
		add(i, 'self_attn.v_proj', 'attn_v', kv, w, 'Q4_0');
	}
	add(null, 'norm', 'output_norm', 1, w, 'F32');
	return list;
}

export const weights = directory('gguf');
export const parameters = weights.reduce((sum, m) => sum + m.count, 0);
