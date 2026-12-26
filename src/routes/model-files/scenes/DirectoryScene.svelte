<script lang="ts">
	import { Label, cycle, clamp } from '#lib/draw/index.ts';
	import { Readout, type StageProps } from '#lib/explainer/index.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { prefix, smol } from '#lib/local-model/tensors.ts';
	import { number } from '#lib/local-model/smol.ts';
	import { header, record } from '../directory';

	let { step, t, params }: StageProps = $props();
	const matrices = $derived(step.id === 'layers');
	const layer = $derived(Number(params.layer));
	const container = $derived(!matrices && params.format === 'gguf' ? 'gguf' : 'safetensors');
	const info = $derived(record(container, layer, String(params.matrix)));
	const total = $derived(header(container).size);
	const cols = $derived(info.cols / 64),
		rows = $derived(info.rows / 64);
	const px = $derived(Math.min(32, 561 / cols));
	const x = $derived(620 - (cols * px) / 2),
		y = $derived(249 - (rows * px) / 2);
	const pos = $derived(62 + (836 * info.offset) / total);
	const hub = 'var(--lm-hub)',
		weights = 'var(--lm-weights)',
		local = 'var(--lm-local)';
</script>

<g>
	<Readout id="name" label="Tensor" value={info.name} order={0}>
		<Label x={480} y={58} text={info.name} mono size={26} weight={650} color={weights} />
		{#snippet narrow()}
			<Label
				x={480}
				y={59}
				text={'Layer ' +
					layer +
					' · ' +
					(params.matrix === 'q' ? 'query' : params.matrix === 'k' ? 'key' : 'down') +
					' · ' +
					info.type}
				size={35}
				weight={650}
				color={weights}
			/>
		{/snippet}
	</Readout>
	{#if matrices}
		<Label x={177} y={129} text={'Layer ' + layer} size={32} weight={600} />
		{#each Array(smol.layers).keys() as i (i)}
			<rect
				x={66 + (i % 5) * 46}
				y={168 + Math.floor(i / 5) * 39}
				width="38"
				height="30"
				rx="6"
				fill={i === layer ? local : hub}
				opacity={i === layer ? 1 : 0.24}
			/>
			{#if i === layer}
				<rect
					x={63 + (i % 5) * 46}
					y={165 + Math.floor(i / 5) * 39}
					width="44"
					height="36"
					rx="8"
					fill="none"
					stroke={local}
					stroke-width="2.5"
				/>
				<path
					d="M{108 + (i % 5) * 46} {183 + Math.floor(i / 5) * 39}H310L{x - 12} 249"
					stroke={local}
					stroke-width="2"
					fill="none"
					stroke-dasharray="6 6"
				/>
			{/if}
		{/each}
		{#each Array(rows * cols).keys() as i (i)}
			<rect
				x={x + (i % cols) * px}
				y={y + Math.floor(i / cols) * px}
				width={px - 3}
				height={px - 3}
				rx="3"
				fill={Math.floor(i / cols) === Math.floor(rows * cycle(t, 3)) ? local : weights}
				opacity={Math.floor(i / cols) === Math.floor(rows * cycle(t, 3))
					? 1
					: 0.29 + (i % 5) * 0.064}
			/>
		{/each}
		<Label
			x={620}
			y={444}
			text={info.rows + ' rows × ' + number(info.cols) + ' columns'}
			size={31}
			weight={620}
			tabular
		/>
		<Ledger
			items={[
				{ label: 'Inputs', value: number(info.cols), short: number(info.cols) + ' in', color: hub },
				{
					label: 'Outputs',
					value: number(info.rows),
					short: number(info.rows) + ' out',
					color: local
				},
				{ label: 'Weights', value: number(info.count), color: weights }
			]}
		/>
	{:else}
		{#each [{ x: 220, label: 'Start of data', n: prefix[container], c: hub }, { x: 706, label: 'Relative offset', n: info.relative, c: weights }] as a (a.label)}
			<Label x={a.x} y={145} size={30} text={a.label} />
			<Label x={a.x} y={211} text={number(a.n)} color={a.c} size={43} weight={680} tabular />
		{/each}
		<Label x={445} y={205} text="+" size={44} weight={660} />
		<rect x="62" y="316" width="836" height="50" rx="6" fill="var(--surface-3)" />
		<rect x="62" y="316" width={(836 * prefix[container]) / total} height="50" fill={hub} />
		<rect
			x={pos}
			y="306"
			width={Math.max(3, (836 * info.bytes) / total)}
			height="70"
			fill={weights}
		/>
		<path d="M{pos} 299l-15-23h30Z" fill={weights} />
		<path
			d="M62 341H{pos}"
			stroke={weights}
			stroke-width="4"
			stroke-dasharray="12 8"
			stroke-dashoffset={-t * 48}
		/>
		<circle cx={62 + (pos - 62) * cycle(t, 2.8)} cy="341" r="8" fill={weights} />
		<Label x={62} y={430} anchor="start" text="0" size={28} />
		<Label x={898} y={430} anchor="end" text={number(total) + ' B'} size={28} />
		<Label
			x={clamp(pos, 228, 461)}
			y={430}
			color={weights}
			text={container === 'gguf' ? 'GGUF' : 'Safetensors'}
			size={29}
			weight={600}
		/>
		<Ledger
			items={[
				{ label: 'Starts at byte', value: number(info.offset), color: local },
				{ label: 'Stored as', value: info.type },
				{ label: 'Matrix size', value: number(info.bytes) + ' B', color: weights }
			]}
		/>
	{/if}
</g>
