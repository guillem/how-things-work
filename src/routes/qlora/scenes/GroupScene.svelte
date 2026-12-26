<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label, cycle } from '#lib/draw/index.ts';
	import { blue, green, orange, violet, line, ink } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { packed, group } from '../model.ts';
	let { params, t, reduced }: StageProps = $props();
	const cells = Array.from({ length: 64 }, (_, i) => packed(i + 1));
	const index = $derived(Number(params.position) - 1);
	const item = $derived(cells[index]);
	const operation = $derived(reduced ? -1 : Math.floor(cycle(t, 6) * 3));
</script>

<g>
	<Label x={237} y={52} text="64 four-bit codes" size={32} weight={670} />
	{#each cells as cell, i (i)}
		{@const x = 43 + (i % 8) * 49}
		{@const y = 78 + Math.floor(i / 8) * 48}
		{@const active = i === index}
		<rect
			{x}
			{y}
			width="43"
			height="42"
			rx="6"
			stroke={active ? ink : line}
			stroke-width={active ? 4 : 1.5}
			fill={active ? orange : blue}
			fill-opacity={active ? 0.31 : 0.04 + cell.code * 0.022}
		/>
		<Label
			x={x + 21.5}
			y={y + 29}
			text={String(cell.code)}
			size={23}
			tabular
			weight={active ? 730 : 560}
		/>
	{/each}
	{#each [{ name: 'Code', value: String(item.code), c: orange }, { name: 'Multiply by scale', value: group.scale.toFixed(7), c: blue }, { name: 'Add offset', value: group.bias.toFixed(7), c: violet }] as part, i (part.name)}
		{@const y = 74 + i * 142}
		{#if operation === i}
			<rect
				x="502"
				y={y - 36}
				width="380"
				height="112"
				rx="16"
				stroke={part.c}
				stroke-width="3"
				fill={part.c}
				fill-opacity=".09"
			/>
		{/if}
		<Label x={692} {y} text={part.name} size={29} weight={600} />
		<Label x={692} y={y + 55} text={part.value} color={part.c} size={42} weight={690} tabular />
		{#if i < 2}<path d="M518 {y + 91}H866" stroke={line} stroke-width="2" />{/if}
	{/each}
	<Ledger
		items={[
			{ label: 'Original', value: item.original.toFixed(6), color: blue },
			{ label: 'Recovered', value: item.approx.toFixed(6), color: green },
			{ label: 'Difference', value: item.error.toFixed(6), color: orange }
		]}
	/>
</g>
