<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label } from '#lib/draw/index.ts';
	import { green, blue, red, line } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { grades, stages, names } from '../model.ts';
	import { cycle } from '#lib/draw/index.ts';
	let { params, t, reduced }: StageProps = $props();
	const report = $derived(grades(Boolean(params.scoreStrict)));
	const focus = $derived(reduced ? -1 : Math.floor(cycle(t, 6) * 5));
</script>

<g>
	<Label
		x={38}
		y={50}
		text={params.scoreStrict ? 'Constrained replies' : 'Free replies'}
		size={33}
		weight={670}
		anchor="start"
	/>
	<Label x={922} y={50} text="Six questions" size={30} anchor="end" color={blue} />
	{#each stages as name, j (name)}
		{@const x = 280 + j * 142}
		<rect
			x={x - 68}
			y="78"
			width="136"
			height="375"
			rx="13"
			stroke={focus === j ? blue : line}
			stroke-width="2"
			fill={blue}
			fill-opacity={focus === j ? 0.1 : 0.025}
		/>
		<Label {x} y={116} text={name} size={22} weight={670} color={blue} />
	{/each}
	{#each report.rows as row, i (i)}
		{@const y = 157 + i * 52}
		<Label x={39} y={y + 10} text={names[i]} size={28} weight={610} anchor="start" />
		{#each row as ok, j (j)}
			{@const x = 280 + j * 142}
			{@const skip = j > 0 && !row[j - 1]}
			{#if ok}
				<circle
					cx={x}
					cy={y}
					r="18"
					stroke={green}
					stroke-width="2.5"
					fill={green}
					fill-opacity=".1"
				/>
				<path
					d="M{x - 10} {y}l7 7 12-15"
					stroke-linecap="round"
					fill="none"
					stroke={green}
					stroke-width="4.5"
				/>
			{:else if skip}
				<path d="M{x - 9} {y}h18" stroke={line} stroke-width="4" stroke-linecap="round" />
			{:else}
				<path
					d="M{x - 11} {y - 11}l22 22m0 -22l-22 22"
					stroke={red}
					stroke-width="5"
					stroke-linecap="round"
				/>
			{/if}
		{/each}
	{/each}
	<Ledger
		items={[0, 2, 4].map((i) => ({
			label: stages[i],
			value: report.totals[i] + ' of 6',
			color: i === 4 ? green : blue
		}))}
	/>
</g>
