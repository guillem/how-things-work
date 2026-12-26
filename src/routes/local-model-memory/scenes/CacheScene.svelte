<script lang="ts">
	import { Label, cycle } from '#lib/draw/index.ts';
	import { Readout, type StageProps } from '#lib/explainer/index.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { number } from '#lib/local-model/smol.ts';
	import { profile, cache, memory } from '../memory';
	let { params, t, reduced }: StageProps = $props();
	const model = $derived(profile(params.example));
	const data = $derived(
		cache(model, Number(params.context), Number(params.used), Number(params.precision))
	);
	const tensors = $derived(model.file - model.header);
	const violet = 'var(--lm-weights)',
		green = 'var(--lm-local)',
		blue = 'var(--lm-hub)';
	const ratio = $derived(856 / Math.max(data.capacity, tensors));
</script>

<g>
	<Label
		x={480}
		y={59}
		text={model.name + ' · FP' + Number(params.precision) * 8}
		size={35}
		weight={670}
	/>
	<Label x={52} y={135} text="Weights" size={30} color={violet} weight={640} anchor="start" />
	<Label
		x={908}
		y={135}
		text={memory(tensors)}
		size={30}
		color={violet}
		weight={640}
		anchor="end"
	/>
	<rect
		x="52"
		y="154"
		width={ratio * tensors}
		height="61"
		fill={violet}
		fill-opacity=".66"
		rx="6"
	/>
	<Label
		x={52}
		y={283}
		text="Reserved KV cache"
		size={30}
		color={blue}
		weight={640}
		anchor="start"
	/>
	<Label
		x={908}
		y={283}
		text={memory(data.capacity)}
		size={30}
		color={blue}
		weight={640}
		anchor="end"
	/>
	<rect
		x="52"
		y="301"
		width={ratio * data.capacity}
		height="61"
		rx="4"
		fill={blue}
		fill-opacity=".09"
		stroke={blue}
		stroke-width="3"
	/>
	{#if data.live > 0}
		<rect
			x="52"
			y="301"
			width={ratio * data.live}
			height="61"
			rx="4"
			fill={green}
			fill-opacity=".86"
		/>
		{#if !reduced}
			<path
				d="M{52 + ratio * data.live * cycle(t, 2.8)} 302v59"
				stroke="var(--stage-bg)"
				opacity=".67"
				stroke-width="4"
			/>
		{/if}
	{/if}
	<Label
		x={480}
		y={438}
		size={34}
		weight={650}
		color={green}
		text={number(data.occupied) + ' of ' + number(data.context) + ' slots filled'}
		tabular
	/>
	<Readout
		id="slots"
		label="Slots filled"
		value={number(data.occupied) + ' of ' + number(data.context)}
	/>
	<Ledger
		items={[
			{ label: 'Filled cache', value: memory(data.live), color: green },
			{ label: 'Reserved cache', value: memory(data.capacity), color: blue },
			{ label: 'Arrays + reservation', value: memory(tensors + data.capacity), color: violet }
		]}
	/>
</g>
