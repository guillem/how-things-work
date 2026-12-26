<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label } from '#lib/draw/index.ts';
	import { blue, green, orange, violet, red } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import Paper from '#lib/local-assistant/Paper.svelte';
	import { run } from '../model.ts';
	import { passage } from '#lib/local-assistant/library.ts';
	let { step, params }: StageProps = $props();
	const check = $derived(step.id === 'cite');
	const example = $derived(run(params.evidence));
	const missing = $derived(example.key === 'missing'),
		edited = $derived(example.key === 'edited');
	const text = $derived(example.text ?? 'No matching passage');
	const color = $derived(edited ? red : missing ? orange : blue);
</script>

<g>
	<Paper
		y={14}
		height={220}
		title={(check ? 'Cited · ' : 'Sent · ') + (example.id ?? 'Unknown')}
		note={edited ? 'Edited copy · false figure' : missing ? 'M1 removed' : 'Original'}
		{text}
		{color}
		compact={text.split('. ').at(-1)}
	/>
	{#if check}
		<Paper
			y={253}
			height={177}
			x={28}
			width={440}
			title="Amount first"
			text={example.reply.text}
			color={violet}
		/>
		<Paper
			y={253}
			height={177}
			x={491}
			width={440}
			title="Citation first"
			text={example.citation.text}
			color={blue}
		/>
		<Ledger
			items={[
				{ label: 'ID supplied', value: example.found ? 'Yes' : 'No', color: blue },
				{
					label: 'Original text',
					value: example.unchanged ? 'Match' : 'Edited',
					color: example.unchanged ? green : red
				},
				{
					label: 'Supports the amount',
					value: example.supports ? 'Yes' : 'No',
					color: example.supports ? green : red
				}
			]}
		/>
	{:else}
		<Label
			x={480}
			y={284}
			text={missing ? 'Only M2 was sent' : passage('M2').id + ' also sent · no change'}
			size={30}
			weight={600}
		/>
		<Paper y={312} height={143} title="Qwen reply" text={example.reply.text} color={violet} />
		<Ledger
			items={[
				{ label: 'In the prompt', value: example.copies ? 'Yes' : 'No', color },
				{ label: 'Published figure', value: example.amount, color: green },
				{
					label: 'Answer check',
					value: example.correct ? 'Correct' : missing ? 'Declined' : 'Wrong',
					color: example.correct ? green : color
				}
			]}
		/>
	{/if}
</g>
