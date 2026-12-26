import { conversion, ggufBytes, original, originalWeights } from '#lib/local-model/smol.ts';

// A sufficient set for the fast tokenizer and this Transformers checkpoint, not a universal list.
const bundle = [
	['model.safetensors', originalWeights],
	['config.json', 861],
	['generation_config.json', 132],
	['tokenizer.json', 2_104_556],
	['tokenizer_config.json', 3764],
	['special_tokens_map.json', 655]
] as const;
export const bundleBytes = bundle.reduce((n, [, size]) => n + size, 0);

export function inventory(gguf: boolean) {
	const repo = gguf ? conversion : original;
	const examples = gguf
		? [
				{ name: 'Q4_0.gguf', bytes: ggufBytes.Q4_0 },
				{ name: 'Q8_0.gguf', bytes: ggufBytes.Q8_0 },
				{ name: 'f16.gguf', bytes: ggufBytes.f16 }
			]
		: [
				{ name: bundle[0][0], bytes: originalWeights },
				{ name: bundle[1][0], bytes: bundle[1][1] },
				{ name: bundle[3][0], bytes: bundle[3][1] }
			];
	return { ...repo, examples, rest: repo.files - examples.length };
}

export function match(runtime: string, pack: string) {
	const gguf = pack === 'gguf';
	const complete = pack !== 'weights';
	const result =
		runtime === 'llama'
			? gguf
				? 'Ready'
				: 'Convert first'
			: gguf
				? 'Use GGUF import'
				: complete
					? 'Ready'
					: 'Missing files';
	return {
		gguf,
		complete,
		result,
		files: pack === 'bundle' ? bundle.length : 1,
		bytes: gguf ? ggufBytes.Q4_0 : complete ? bundleBytes : originalWeights
	};
}

/** Ideal payload time. No latency, retries or competing traffic. */
export function seconds(bytes: number, mbps: number) {
	return (8 * bytes) / (mbps * 1_000_000);
}

/** Start with one cached Q4_0 blob. Count new file contents rather than directory entries. */
export function request(variant: 'Q4_0' | 'Q8_0', offline: boolean) {
	const present = variant === 'Q4_0';
	const missing = !present && offline;
	const transfer = present || offline ? 0 : ggufBytes[variant];
	return {
		present,
		missing,
		transfer,
		stored: ggufBytes.Q4_0 + transfer,
		status: present ? 'Cache hit' : missing ? 'Offline miss' : 'New file'
	};
}
