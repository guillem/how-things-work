<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label } from '#lib/draw/index.ts';
	import { blue, green, violet } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import Paper from '#lib/local-assistant/Paper.svelte';
	import { cycle } from '#lib/draw/index.ts';
	import { shots, items, labels } from '#lib/local-assistant/routing.ts';
	let { params, t, reduced }: StageProps = $props();
	const index = $derived(Number(params.pair) - 1);
</script>

<g>
	<Label x={480} y={51} text="Five conversations before the question" size={35} weight={670} />
	{#each labels as name, i (name)}
		{@const x = 32 + 181 * i}
		{@const on = i === index}
		<rect
			{x}
			y="81"
			width="171"
			height="61"
			rx="13"
			stroke={on ? green : blue}
			stroke-width={on ? 5 : 1.6}
			fill={on ? green : blue}
			fill-opacity={on ? 0.14 : 0.03}
		/>
		<Label
			x={x + 85}
			y={122}
			text={name}
			size={30}
			color={on ? green : blue}
			weight={on ? 700 : 510}
		/>
	{/each}
	<path
		d="M{117 + 181 * index} 143v33"
		stroke={green}
		stroke-width="4"
		stroke-dasharray="6 4"
		stroke-dashoffset={reduced ? 0 : -cycle(t, 1.5) * 50}
	/>
	<Paper y={179} height={130} title="Reader" text={shots[2 * index]} color={blue} />
	<Paper y={328} height={132} title="Example answer" text={shots[2 * index + 1]} color={green} />
	<Ledger
		items={[
			{
				label: 'Extra input tokens',
				value: '+' + (items[0].examples.input - items[0].instruction.input),
				color: violet
			},
			{ label: 'Weights', value: 'Unchanged', color: green }
		]}
	/>
</g>
