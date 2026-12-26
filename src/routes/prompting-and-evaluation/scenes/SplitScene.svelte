<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label } from '#lib/draw/index.ts';
	import { blue, green, red, violet } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import Paper from '#lib/local-assistant/Paper.svelte';
	import { cycle } from '#lib/draw/index.ts';
	import { grouping } from '../model.ts';
	let { params, t, reduced }: StageProps = $props();
	const leak = $derived(Boolean(params.leak));
	const groups = $derived(grouping(leak));
	const color = $derived(leak ? red : green);
</script>

<g>
	<Paper
		y={20}
		height={146}
		title="Practice"
		note="Question A"
		text="Why does my GPU fill when a long conversation grows?"
		color={blue}
	/>
	<path
		d="M480 168v61"
		stroke={color}
		stroke-dasharray="8 5"
		stroke-dashoffset={reduced ? 0 : -cycle(t, 2) * 65}
		stroke-width="5"
	/>
	<Paper
		y={232}
		height={148}
		title={leak ? 'Test' : 'Practice'}
		note="Rewording of A"
		text="My graphics card runs out of space as the chat gets longer."
		{color}
	/>
	<Label x={480} y={443} size={38} weight={660} text={groups.warning} {color} />
	<Ledger
		items={[
			{
				label: 'Practice',
				value: String(groups.training),
				short: groups.training + ' practice',
				color: blue
			},
			{
				label: 'To choose a model',
				value: String(groups.development),
				short: '10 to choose',
				color: violet
			},
			{ label: 'Test', value: String(groups.testing), short: groups.testing + ' test', color }
		]}
	/>
</g>
