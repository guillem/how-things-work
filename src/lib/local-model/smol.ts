/** Pinned inventories in docs/DATA-SOURCES.md. All file sizes in bytes, excluding the cache's filesystem overhead. */
export const original = {
	repo: 'HuggingFaceTB/SmolLM2-135M-Instruct',
	revision: '12fd25f77366fa6b3b4b768ec3050bf629380bac',
	files: 25,
	bytes: 1_969_841_187
};
export const conversion = {
	repo: 'bartowski/SmolLM2-135M-Instruct-GGUF',
	revision: '09816acd5d99df7be770d85ea30822623dab342c',
	files: 26,
	bytes: 2_529_785_379
};
export const ggufBytes = {
	Q4_0: 91_893_088,
	Q4_K_M: 105_454_432,
	Q8_0: 144_811_360,
	f16: 270_885_952
};
export const originalWeights = 269_060_552;
export const ggufFile = 'SmolLM2-135M-Instruct-Q4_0.gguf';
export const number = (n: number) => n.toLocaleString('en-US');
export const fileSize = (n: number) =>
	n === 0 ? '0 B' : n >= 1e9 ? `${(n / 1e9).toFixed(2)} GB` : `${(n / 1e6).toFixed(1)} MB`;
