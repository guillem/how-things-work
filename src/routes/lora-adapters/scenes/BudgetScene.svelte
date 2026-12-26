<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label } from '#lib/draw/index.ts';
	import { blue, green, violet, line } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import Signal from '#lib/local-model/Signal.svelte';
	import { number } from '#lib/local-model/smol.ts';
	import { budget, trainedRank } from '../model.ts';
	let { params, t, reduced }: StageProps = $props();
	const rank = $derived(Number(params.rank));
	const b = $derived(budget(rank, params.projection));
	const table = $derived(params.projection === 'query' ? 'Query' : 'Value');
</script>

<g>
	<Label
		x={37}
		y={52}
		text={table + ' · ' + b.input + ' inputs, ' + b.output + ' outputs'}
		size={33}
		weight={650}
		anchor="start"
	/>
	<Label
		x={920}
		y={52}
		text={rank === trainedRank ? 'Trained rank' : 'Estimate'}
		anchor="end"
		size={30}
		color={violet}
		weight={670}
	/>
	<path d="M341 83V383M574 83V383" stroke-width="2" stroke={line} />
	{#each [{ label: 'Original', x: 176, w: b.output, h: b.input, n: b.full, c: blue }, { label: 'A', x: 457, w: rank, h: b.input, n: b.a, c: green }, { label: 'B', x: 753, w: b.output, h: rank, n: b.b, c: violet }] as box (box.label)}
		{@const width = box.w * 0.397}
		{@const height = box.h * 0.397}
		<rect
			x={box.x - width / 2}
			y={224 - height / 2}
			{width}
			{height}
			rx={Math.min(5, width / 2, height / 2)}
			fill={box.c}
			stroke={box.c}
			stroke-width="2"
			fill-opacity=".32"
		/>
		<Label x={box.x} y={95} text={box.label} size={29} weight={670} color={box.c} />
		<Label
			x={box.x}
			y={378}
			text={box.h + ' × ' + box.w}
			size={29}
			weight={610}
			color={box.c}
			tabular
		/>
		<Label x={box.x} y={426} text={number(box.n)} size={36} weight={680} tabular />
	{/each}
	<Label x={552} y={194} text={String(rank)} size={33} weight={690} color={green} />
	<Signal from={481} to={623} y={224} t={reduced ? 0 : t} color={green} />
	<Label x={552} y={265} text="values" size={27} weight={610} color={green} />
	<Ledger
		items={[
			{ label: 'Here · A and B', value: number(b.projection), color: green },
			{ label: 'Both · 30 layers', value: number(b.all), note: 'Query and value', color: violet },
			{ label: 'Share of base count', value: b.share.toFixed(2) + '%', color: blue }
		]}
	/>
</g>
