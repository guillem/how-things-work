<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label } from '#lib/draw/index.ts';
	import { blue, green, orange, violet, line } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { MB, footprint } from '../model.ts';
	import { cycle } from '#lib/draw/index.ts';
	let { params, t, reduced }: StageProps = $props();
	const m = footprint('four');
	const parts = [
		{ name: 'Adapter', note: 'Weights', bytes: m.adapter, color: green },
		{ name: 'Gradients', note: 'Corrections', bytes: m.gradients, color: blue },
		{ name: 'AdamW', note: 'Two averages', bytes: m.optimizer, color: violet }
	];
	const count = $derived(Number(params.part));
	const total = $derived(parts.slice(0, count).reduce((s, v) => s + v.bytes, 0));
</script>

<g>
	<Label x={480} y={54} text="Beyond the frozen base" size={36} weight={680} />
	{#each parts as p, i (p.name)}
		{@const y = 96 + i * 122}
		{@const on = count > i}
		<Label x={45} y={y + 34} text={p.name} anchor="start" size={31} weight={660} color={p.color} />
		<Label x={45} y={y + 72} text={p.note} anchor="start" size={23} />
		<rect
			x="285"
			{y}
			width={(460 * p.bytes) / m.optimizer}
			height="82"
			rx="10"
			stroke={on ? p.color : line}
			fill={p.color}
			fill-opacity={on ? 0.23 : 0}
			stroke-width="3"
			stroke-dasharray={on ? undefined : '9 6'}
		/>
		{#if on}
			{#each Array.from({ length: i === 2 ? 16 : 8 }).keys() as j (j)}
				<rect
					x={296 + j * 27.5}
					y={y + 13}
					width="17"
					height="56"
					rx="4"
					fill={p.color}
					opacity={reduced || i !== count - 1 ? 0.63 : Math.floor(cycle(t, 3) * 16) === j ? 1 : 0.6}
				/>
			{/each}
		{/if}
		<Label
			x={917}
			y={y + 52}
			text={on ? MB(p.bytes) : '—'}
			anchor="end"
			size={30}
			weight={630}
			tabular
		/>
	{/each}
	<Ledger
		items={[
			{ label: 'Learning arrays', value: MB(total), color: orange },
			{ label: 'Frozen base', value: MB(m.base), color: blue },
			{ label: 'Counted so far', value: MB(m.base + total), color: green }
		]}
	/>
</g>
