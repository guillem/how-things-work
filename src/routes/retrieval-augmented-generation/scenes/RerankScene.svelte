<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label } from '#lib/draw/index.ts';
	import { blue, green, violet, line } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import Paper from '#lib/local-assistant/Paper.svelte';
	import { retrieval } from '../model.ts';
	import { cycle } from '#lib/draw/index.ts';
	let { params, t, reduced }: StageProps = $props();
	const on = $derived(Boolean(params.rerank));
	const result = $derived(retrieval(Number(params.query), Number(params.count), on));
</script>

<g>
	<Paper y={11} height={135} title="Question" text={result.question} color={blue} />
	<Label x={43} y={190} text="Similarity" color={blue} anchor="start" size={28} weight={670} />
	<Label
		x={915}
		y={190}
		text={on ? 'Pair score' : 'Same order'}
		color={green}
		anchor="end"
		size={28}
		weight={670}
	/>
	{#each result.shortlist as row, i (row.id)}
		{@const y = 227 + i * 62}
		{@const j = result.ranked.indexOf(row)}
		{@const yy = 227 + j * 62}
		{@const c = i === j ? blue : violet}
		<Label
			x={44}
			y={y + 11}
			text={row.id + ' · ' + row.source.title}
			anchor="start"
			size={26}
			color={c}
			weight={640}
		/>
		<Label x={377} y={y + 11} text={row.similarity.toFixed(2)} size={25} tabular anchor="end" />
		<path
			d="M393 {y}C497 {y} 495 {yy} 589 {yy}"
			stroke={c}
			stroke-width={j === 0 ? 5 : 3}
			stroke-dasharray="9 5"
			stroke-dashoffset={reduced ? 0 : -cycle(t, 2) * 84}
			fill="none"
		/>
		<path d="M576 {yy - 10}l14 10 -14 10" stroke={c} stroke-width="3.5" fill="none" />
		<rect
			x="603"
			y={yy - 25}
			width="318"
			height="51"
			rx="10"
			stroke={j === 0 ? green : line}
			stroke-width={j === 0 ? 3 : 2}
			fill={green}
			fill-opacity={j === 0 ? 0.12 : 0.03}
		/>
		<Label
			x={623}
			y={yy + 10}
			text={j + 1 + ' · ' + row.id}
			anchor="start"
			size={28}
			weight={670}
			color={j === 0 ? green : c}
		/>
		<Label
			x={901}
			y={yy + 10}
			text={(on ? row.logit : row.similarity).toFixed(2)}
			size={28}
			tabular
			anchor="end"
		/>
	{/each}
	<Ledger
		items={[
			{ label: 'Initially first', value: result.shortlist[0].source.title, color: blue },
			{ label: 'First now', value: result.ranked[0].source.title, color: green }
		]}
	/>
</g>
