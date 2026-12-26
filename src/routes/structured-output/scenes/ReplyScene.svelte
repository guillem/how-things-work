<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { blue, green, red, violet } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import Paper from '#lib/local-assistant/Paper.svelte';
	import { completion } from '../model.ts';
	let { params }: StageProps = $props();
	const strict = $derived(Boolean(params.constrain));
	const item = $derived(completion(Number(params.case) - 1, strict));
</script>

<g>
	<Paper y={15} height={155} title={'Question ' + params.case} text={item.question} color={blue} />
	<Paper
		y={188}
		height={265}
		title="Qwen reply"
		note={strict ? 'Constrained' : 'Free'}
		text={item.text}
		color={violet}
		compact={item.text.length > 91 ? item.text.slice(0, 77) + '…' : ''}
	/>
	<Ledger
		items={[
			{
				label: 'Valid JSON',
				value: item.passes[0] ? 'Yes' : 'No',
				color: item.passes[0] ? green : red
			},
			{
				label: 'Known ID',
				value: item.passes[2] ? 'Yes' : 'No',
				color: item.passes[2] ? green : red
			},
			{
				label: 'Correct answer',
				value: item.passes[4] ? 'Yes' : 'No',
				color: item.passes[4] ? green : red
			}
		]}
	/>
</g>
