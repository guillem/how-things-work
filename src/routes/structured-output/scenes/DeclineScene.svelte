<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label, cycle } from '#lib/draw/index.ts';
	import { blue, green, red, violet } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import Paper from '#lib/local-assistant/Paper.svelte';
	import { decline } from '../model.ts';
	let { params, t, reduced }: StageProps = $props();
	const question = $derived(cycle(t, 5) < 0.45);
	const item = $derived(decline(params.escape));
</script>

<g>
	<Paper
		y={14}
		height={133}
		title="Unrelated question"
		text={item.question}
		mark={question || reduced ? 'train' : ''}
		color={blue}
	/>
	<Paper
		y={162}
		height={206}
		title={params.escape === 'human' ? 'Manual correction' : 'Qwen reply'}
		text={item.text}
		mark={question && !reduced ? '' : item.declined ? 'Other' : 'Memory'}
		color={violet}
	/>
	<Label
		x={480}
		y={433}
		text={item.declined
			? 'No matching lesson · withhold the link'
			: 'Real quote · unrelated to the question'}
		size={35}
		color={item.declined ? green : red}
		weight={650}
	/>
	<Ledger
		items={[
			{ label: 'Allowed objects', value: item.possible ? '21' : '20', color: blue },
			{
				label: 'Can decline',
				value: item.possible ? 'Yes' : 'No',
				color: item.possible ? green : red
			},
			{ label: 'Declined', value: item.declined ? 'Yes' : 'No', color: item.declined ? green : red }
		]}
	/>
</g>
