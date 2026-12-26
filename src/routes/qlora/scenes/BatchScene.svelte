<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label } from '#lib/draw/index.ts';
	import { blue, green, violet, line } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { batch, MB } from '../model.ts';
	import { smol } from '#lib/local-model/tensors.ts';
	import { cycle } from '#lib/draw/index.ts';
	let { params, t, reduced }: StageProps = $props();
	const sample = $derived(batch('four', params.batch));
	const focus = $derived(reduced ? 0 : Math.floor(cycle(t, 6) * sample.slots));
</script>

<g>
	<Label x={480} y={51} text="One activation table per chat" size={36} weight={670} />
	<Label
		x={526}
		y={104}
		text={sample.slots + ' positions · ' + smol.width + ' numbers each'}
		size={29}
		weight={590}
		color={blue}
	/>
	{#each [1, 2, 3, 4] as n, i (n)}
		{@const y = 132 + i * 83}
		{@const on = sample.batch >= n}
		<Label
			x={36}
			y={y + 44}
			text={'Chat ' + n}
			size={26}
			weight={640}
			anchor="start"
			color={on ? blue : undefined}
		/>
		<rect
			x="146"
			{y}
			width="777"
			height="62"
			rx="10"
			stroke={on ? blue : line}
			fill="none"
			stroke-dasharray={on ? undefined : '8 6'}
			stroke-width="2.5"
		/>
		{#if on}
			{#each Array.from({ length: sample.slots }).keys() as j (j)}
				<rect
					x={157 + j * 7.42}
					y={y + 8}
					width="5.6"
					height="46"
					rx="2"
					fill={j === focus ? violet : blue}
					opacity={j === focus ? 1 : 0.53}
				/>
			{/each}
		{/if}
	{/each}
	<Ledger
		items={[
			{ label: 'Positions', value: String(sample.batch * sample.slots), color: blue },
			{ label: 'Array · bytes', value: sample.hidden.toLocaleString('en-US'), color: green },
			{ label: 'Gradients', value: MB(sample.gradients), color: violet }
		]}
	/>
</g>
