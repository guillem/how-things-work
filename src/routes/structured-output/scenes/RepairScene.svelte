<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { cycle } from '#lib/draw/index.ts';
	import { blue, green, violet, red } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import Paper from '#lib/local-assistant/Paper.svelte';
	import { fix, records, stages } from '../model.ts';
	let { params, t, reduced }: StageProps = $props();
	const item = $derived(fix(String(params.id), Number(params.quote)));
	const id = $derived(reduced || cycle(t, 5) < 0.5);
</script>

<g>
	<Paper
		y={15}
		height={143}
		title="Block-size question"
		text={records[2].question}
		mark="Q4_0"
		color={blue}
	/>
	<Paper
		y={176}
		height={267}
		title={item.text === records[2].strict.text ? 'Qwen reply' : 'Your edit'}
		note={'Quote from ' + item.quote.lesson}
		mark={id ? String(params.id) : item.quote.quote.includes('Q4_0') ? 'Q4_0' : 'quote'}
		text={item.text}
		color={violet}
	/>
	<Ledger
		items={[2, 3, 4].map((i) => ({
			label: stages[i],
			value: item.passes[i] ? 'Yes' : 'No',
			color: item.passes[i] ? green : red
		}))}
	/>
</g>
