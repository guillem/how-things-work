<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label } from '#lib/draw/index.ts';
	import { blue, green, orange, line } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import Paper from '#lib/local-assistant/Paper.svelte';
	import { retrieval } from '../model.ts';
	let { params }: StageProps = $props();
	const count = $derived(Number(params.count));
	const result = $derived(retrieval(Number(params.query), count, false));
</script>

<g>
	<Paper
		y={12}
		height={136}
		title="Question"
		note="Cosine similarity"
		text={result.question}
		color={blue}
	/>
	{#each result.all as row, i (row.id)}
		{@const y = 178 + i * 37}
		{@const on = i < count}
		{@const color = on ? green : blue}
		<Label
			x={34}
			{y}
			text={row.id + ' · ' + row.source.title}
			size={25}
			anchor="start"
			weight={on ? 680 : 510}
			color={on ? green : undefined}
		/>
		<rect
			x={400 + Math.min(0, row.similarity) * 553}
			y={y - 20}
			width={Math.abs(row.similarity) * 553}
			height="22"
			rx="4"
			fill={row.similarity < 0 ? orange : color}
			fill-opacity={on ? 0.88 : 0.38}
		/>
		<Label
			x={919}
			{y}
			text={row.similarity.toFixed(3)}
			tabular
			anchor="end"
			size={24}
			weight={on ? 670 : 490}
			{color}
		/>
	{/each}
	<path d="M400 153V447" stroke={line} stroke-width="2" />
	<path d="M26 {151 + count * 37}H934" stroke={green} stroke-width="3.5" stroke-dasharray="12 6" />
	<Ledger
		items={[
			{ label: 'First match', value: result.all[0].source.title, color: blue },
			{ label: 'Shortlist', value: result.shortlist.map((p) => p.id).join(' · '), color: green }
		]}
	/>
</g>
