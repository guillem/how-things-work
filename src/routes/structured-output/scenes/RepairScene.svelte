<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { blue, green, violet, red } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import Paper from '#lib/local-assistant/Paper.svelte';
	import { fix, records, stages } from '../model.ts';
	let { params }: StageProps = $props();
	const item = $derived(fix(String(params.id), Number(params.quote)));
</script>

<g>
	<Paper y={15} height={143} title="Block-size question" text={records[2].question} color={blue} />
	<Paper
		y={176}
		height={267}
		title={item.text === records[2].strict.text ? 'Qwen reply' : 'Your edit'}
		note={'Quote from ' + item.quote.lesson}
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
