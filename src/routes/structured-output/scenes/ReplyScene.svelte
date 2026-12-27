<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { blue, green, red, violet } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import Paper from '#lib/local-assistant/Paper.svelte';
	import ReplyPaper from '#lib/local-assistant/ReplyPaper.svelte';
	import { completion } from '../model.ts';
	let { params, t, reduced, firstPass }: StageProps = $props();
	const strict = $derived(Boolean(params.constrain));
	const item = $derived(completion(Number(params.case) - 1, strict));
	const unreadable = $derived(!item.passes[0]);
</script>

<g>
	<Paper y={15} height={155} title={'Question ' + params.case} text={item.question} color={blue} />
	<ReplyPaper
		y={188}
		height={265}
		title="Qwen reply"
		{t}
		{reduced}
		limit={96}
		verdict={strict ? 'Constrained' : 'Free'}
		reply={item}
		color={violet}
		compact={item.text.length > 91 ? item.text.slice(0, 77) + '…' : ''}
	/>
	<Ledger
		items={[
			{
				label: firstPass ? 'Readable JSON' : 'Valid JSON',
				value: item.passes[0] ? 'Yes' : 'No',
				color: item.passes[0] ? green : red
			},
			{
				label: 'Known ID',
				value: unreadable ? 'Couldn’t check' : item.passes[2] ? 'Yes' : 'No',
				color: unreadable ? undefined : item.passes[2] ? green : red
			},
			{
				label: firstPass ? 'Answers the question' : 'Correct answer',
				value: unreadable ? 'Couldn’t check' : item.passes[4] ? 'Yes' : 'No',
				color: unreadable ? undefined : item.passes[4] ? green : red
			}
		]}
	/>
</g>
