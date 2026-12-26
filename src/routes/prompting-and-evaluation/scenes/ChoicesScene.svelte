<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label } from '#lib/draw/index.ts';
	import { blue, green, violet, orange, line } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { cycle } from '#lib/draw/index.ts';
	import { counts, total } from '#lib/local-assistant/routing.ts';
	import { replies } from '../model.ts';
	let { params, t, reduced }: StageProps = $props();
	const rows = $derived(replies(params.style));
	const labels = $derived(counts(rows));
	const peak = $derived(labels.reduce((a, b) => (b.count > a.count ? b : a)));
</script>

<g>
	<Label x={34} y={54} text="First word" anchor="start" size={32} weight={660} />
	<Label x={916} y={54} text="3 expected per lesson" anchor="end" size={29} color={green} />
	{#each labels as row, i (row.label)}
		{@const y = 108 + 62 * i}
		{@const color = i === 5 ? orange : blue}
		<Label x={36} y={y + 11} text={row.label} size={31} anchor="start" weight={610} {color} />
		{#each rows.slice(1).keys() as j (j)}
			<rect
				x={223 + 42 * j}
				y={y - 17}
				width="36"
				height="34"
				rx="6"
				stroke={j < row.count ? color : line}
				stroke-width="2"
				fill={color}
				fill-opacity={j >= row.count
					? 0.02
					: !reduced && j === Math.floor(cycle(t, 5) * 15)
						? 0.5
						: 0.92}
			/>
		{/each}
		<Label
			x={921}
			y={y + 11}
			text={String(row.count)}
			tabular
			anchor="end"
			size={32}
			weight={660}
			{color}
		/>
	{/each}
	<path d="M346 78V379" stroke={green} stroke-width="4" stroke-dasharray="9 6" />
	<Ledger
		items={[
			{ label: 'Most common', value: peak.label + ' · ' + peak.count, color: violet },
			{ label: 'Correct lessons', value: total(rows, 'route') + ' of 15', color: green }
		]}
	/>
</g>
