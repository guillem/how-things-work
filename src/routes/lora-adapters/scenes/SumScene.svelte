<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label, cycle } from '#lib/draw/index.ts';
	import { blue, green, orange, violet, line } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { entry, signed } from '../model.ts';
	let { params, t, reduced }: StageProps = $props();
	const e = $derived(entry(params.projection, Number(params.cell)));
	const selected = $derived(Number(params.term) - 1);
	const part = $derived(e.parts[selected]);
	const max = $derived(Math.max(...e.parts.map((p) => Math.abs(p.product))));
	const through = $derived(
		reduced
			? selected + 1
			: Math.min(selected + 1, 1 + Math.floor(cycle(t, 0.9 * (selected + 3)) * (selected + 3)))
	);
	const sum = $derived(e.parts.slice(0, through).reduce((s, p) => s + p.product, 0));
</script>

<g>
	<Label
		x={480}
		y={48}
		text={'Row ' + (e.input + 1) + ' × column ' + (e.output + 1) + ' · eight products'}
		size={34}
		weight={680}
	/>
	<path d="M76 204H886" stroke={line} stroke-width="3" />
	<Label x={48} y={213} text="0" size={25} tabular />
	{#each e.parts as p, i (i)}
		{@const h = (110 * Math.abs(p.product)) / max}
		{@const x = 129 + i * 100}
		{@const color = p.product < 0 ? orange : blue}
		{#if selected === i}<rect
				x={x - 43}
				y="77"
				width="86"
				height="282"
				rx="13"
				stroke={violet}
				stroke-width="3.5"
				fill={violet}
				fill-opacity=".06"
			/>{/if}
		<rect
			x={x - 27}
			y={p.product < 0 ? 204 : 204 - h}
			width="54"
			height={h}
			rx="4"
			fill={color}
			fill-opacity={selected === i ? 1 : 0.64}
		/>
		<Label
			{x}
			y={346}
			text={String(i + 1)}
			size={27}
			weight={selected === i ? 740 : 550}
			color={selected === i ? violet : color}
		/>
	{/each}
	<path
		d="M86 366H{172 + 100 * (through - 1)}"
		stroke={green}
		stroke-width="5"
		stroke-linecap="round"
	/>
	<Label
		x={480}
		y={407}
		text={part.a.toFixed(5) + ' × ' + part.b.toFixed(5) + ' ≈ ' + signed(part.product, 6)}
		tabular
		size={32}
		weight={630}
		color={violet}
	/>
	<Label
		x={480}
		y={450}
		text={'Sum after ' + through + ' of ' + e.parts.length + ' · ' + signed(sum, 6)}
		size={27}
		color={green}
		tabular
	/>
	<Ledger
		items={[
			{ label: 'Full sum', value: signed(e.delta / 2, 6), color: blue },
			{ label: 'Scaled correction', value: signed(e.delta, 6), color: green },
			{ label: 'Device product × 2', value: signed(e.mlx, 6), color: violet }
		]}
	/>
</g>
