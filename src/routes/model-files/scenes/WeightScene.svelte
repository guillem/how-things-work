<script lang="ts">
	import { Label, cycle } from '#lib/draw/index.ts';
	import { Readout, type StageProps } from '#lib/explainer/index.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { number } from '#lib/local-model/smol.ts';
	import { query } from '#lib/local-model/query.ts';
	import { inspect } from '../directory';
	let { step, t, params }: StageProps = $props();
	const packed = $derived(step.id === 'packed');
	const column = $derived(Number(params.column));
	const sample = $derived(inspect(column));
	const byte = $derived(column % 16);
	const active = $derived(packed ? byte : column);
	const weights = 'var(--lm-weights)',
		local = 'var(--lm-local)',
		hub = 'var(--lm-hub)';
	const center = $derived(packed ? 80 + 50 * byte + 25 : 64 + 13 * column + 6);
</script>

<g>
	<Label
		x={480}
		y={64}
		text={packed ? '32 weights · 16 code bytes' : 'Layer 0 · first 64 query weights'}
		size={34}
		weight={660}
	/>
	{#if packed}
		<Label
			x={480}
			y={126}
			text={'Block ' + Math.floor(column / 32) + ' · low half above, high half below'}
			size={27}
		/>
		{#each Array(16).keys() as i (i)}
			{@const a = Math.floor(column / 32) * 32 + i}
			{#each [a, a + 16] as pos, j (pos)}
				<rect
					x={80 + i * 50}
					y={169 + j * 66}
					width="48"
					height="62"
					fill={pos === column ? weights : hub}
					fill-opacity={pos === column ? 0.19 : 0.05}
					stroke={i === active ? weights : 'var(--stage-line)'}
					stroke-width={i === active ? 3 : 1.5}
					rx="4"
				/>
				<Label
					x={104 + i * 50}
					y={210 + j * 66}
					text={String(pos)}
					size={26}
					weight={pos === column ? 750 : 450}
					color={pos === column ? weights : undefined}
					halo={false}
				/>
			{/each}
		{/each}
	{:else}
		<path d="M60 210h840" stroke="var(--stage-line)" stroke-width="2" />
		{#each query as q, i (i)}
			<rect
				x={65 + i * 13}
				y={210 - Math.max(q, 0) * 90}
				width="10"
				height={Math.max(0.7, Math.abs(q) * 90)}
				fill={i === active ? local : weights}
				opacity={i === active ? 1 : 0.54}
			/>
		{/each}
		<rect
			x={62 + column * 13}
			y="91"
			width="16"
			height="226"
			stroke={local}
			stroke-width="3"
			fill={local}
			fill-opacity=".08"
			rx="4"
		/>
	{/if}
	<path
		d="M{center} 323L480 362"
		stroke={local}
		stroke-width="3"
		stroke-dasharray="8 7"
		stroke-dashoffset={-cycle(t, 0.65) * 15}
	/>
	{#if !packed}
		<Label x={220} y={424} text={'Column ' + column} weight={610} size={35} />
		{#each [sample.low, sample.high] as h, i (i)}
			<rect
				x={382 + i * 116}
				y="367"
				width="102"
				height="80"
				rx="11"
				stroke={weights}
				stroke-width="3"
				fill={weights}
				fill-opacity=".08"
			/>
			<Label x={433 + i * 116} y={422} text={h} mono size={43} weight={700} color={weights} />
		{/each}
		<Label x={774} y={423} text="BF16" size={36} color={hub} weight={620} />
		<Ledger
			items={[
				{ label: 'First byte', value: number(sample.offset), color: local },
				{ label: 'Bytes in file order', value: sample.low + ' ' + sample.high },
				{
					label: 'BF16 value',
					value: String(sample.value),
					short: sample.value.toFixed(5),
					color: weights
				}
			]}
		/>
	{:else}
		<Label
			x={480}
			y={419}
			size={36}
			color={weights}
			weight={660}
			text={'Code byte ' + byte + ' · ' + sample.half + ' four bits'}
		/>
		<Readout
			id="pair"
			label="Columns sharing a byte"
			value={String(column) + ' and ' + (column + (sample.half === 'low' ? 16 : -16))}
		/>
		<Ledger
			items={[
				{ label: 'Scale starts at', value: number(sample.blockOffset), color: hub },
				{ label: 'Packed byte at', value: number(sample.pairOffset), color: weights },
				{
					label: 'Half for column ' + column,
					value: sample.half,
					short: sample.half + ' bits',
					color: local
				}
			]}
		/>
	{/if}
</g>
