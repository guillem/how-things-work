<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { blue, violet, green } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import Paper from '#lib/local-assistant/Paper.svelte';
	import { library } from '#lib/local-assistant/library.ts';
	import { cycle } from '#lib/draw/index.ts';
	let { params, t, reduced }: StageProps = $props();
	const pair = $derived(library.filter((p) => p.lesson === params.lesson));
	const split = $derived(Boolean(params.split));
</script>

<g>
	{#if split}
		{#each pair as p, i (p.id)}
			<Paper
				y={19 + 233 * i}
				height={207}
				title={p.id + ' · ' + p.title}
				note={'#' + p.step}
				text={p.text}
				color={i ? green : blue}
				compact={p.text.slice(0, 59) + '…'}
			/>
		{/each}
		<path
			d="M75 239H885"
			stroke={violet}
			stroke-width="3"
			stroke-dasharray="17 6"
			stroke-dashoffset={reduced ? 0 : -cycle(t, 3) * 92}
		/>
	{:else}
		<Paper
			y={19}
			height={440}
			title={String(params.lesson)}
			note="Two excerpts together"
			text={pair.map((p) => p.text).join(' ')}
			color={blue}
			compact={pair.map((p) => p.text.slice(0, 56) + '…').join(' ')}
		/>
	{/if}
	<Ledger
		items={[
			{ label: 'This lesson', value: split ? '2 passages' : '1 document', color: blue },
			{ label: 'Across four lessons', value: split ? '8 passages' : '4 documents', color: green }
		]}
	/>
</g>
