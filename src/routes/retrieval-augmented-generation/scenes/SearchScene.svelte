<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label, cycle } from '#lib/draw/index.ts';
	import { blue, green, orange, line } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import Paper from '#lib/local-assistant/Paper.svelte';
	import { retrieval } from '../model.ts';
	let { step, params, t, reduced }: StageProps = $props();
	// Replaying the second query must not overwrite the reader’s first shortlist.
	const fresh = $derived(step.id === 'context' && params.phase === 'fresh');
	const count = $derived(fresh ? 2 : Number(params.count));
	const result = $derived(retrieval(fresh ? 0 : Number(params.query), count, false));
	const scanning = $derived(reduced ? -1 : Math.floor(cycle(t, 6.4) * result.all.length));
</script>

<g>
	<Paper
		y={12}
		height={136}
		title={fresh ? 'Cache size · new search' : params.phase ? 'Before typing' : 'Question'}
		note={params.phase ? 'Searched all ' + result.all.length + ' passages' : 'Cosine similarity'}
		text={result.question}
		color={blue}
	/>
	{#each result.all as row, i (row.id)}
		{@const y = 178 + i * 37}
		{@const on = i < count}
		{@const color = on ? green : blue}
		{#if scanning === i}
			<rect x="25" y={y - 25} width="910" height="32" fill={color} fill-opacity=".09" rx="6" />
			<circle
				cx={400 + row.similarity * 553}
				cy={y - 9}
				r="8"
				fill={color}
				stroke="var(--surface)"
				stroke-width="2"
			/>
		{/if}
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
