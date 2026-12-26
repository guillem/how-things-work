<script lang="ts">
	import { Label, cycle } from '#lib/draw/index.ts';
	import { Readout, type StageProps } from '#lib/explainer/index.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import Chip from '#lib/local-model/Chip.svelte';
	import { number } from '#lib/local-model/smol.ts';
	import { place, profile, memory } from '../memory';
	let { params, t, reduced }: StageProps = $props();
	const model = $derived(profile(params.model));
	const data = $derived(place(model, Number(params.slots), Number(params.gpu)));
	const cpu = $derived(data.total - data.gpu);
	const violet = 'var(--lm-weights)',
		green = 'var(--lm-local)',
		blue = 'var(--lm-hub)';
	const w = $derived(650 / data.total);
	const index = $derived(Math.floor(data.total * cycle(t, 4)));
</script>

<g>
	<Label
		x={480}
		y={53}
		text={model.name + ' · ' + number(data.context) + ' slots'}
		size={33}
		weight={660}
	/>
	{#each [false, true] as isGPU, j (j)}
		{@const y = 178 + 195 * j}
		{@const color = isGPU ? green : blue}
		{@const load = isGPU ? data.device : data.host}
		<Chip
			x={129}
			{y}
			{t}
			name={isGPU ? 'GPU' : 'CPU'}
			{color}
			scale={0.88}
			on={!isGPU || !!data.gpu}
		/>
		<Label
			x={252}
			y={y - 54}
			anchor="start"
			text={(isGPU ? data.gpu : cpu) + ' layers'}
			size={28}
			weight={670}
			{color}
		/>
		<Label
			x={902}
			y={y - 54}
			anchor="end"
			text={isGPU ? '' : 'Plus tables and final norm'}
			size={24}
			color={violet}
		/>
		{#each Array(data.total).keys() as i (i)}
			{@const x = 252 + w * i}
			{@const active = isGPU === i >= cpu}
			<rect
				{x}
				y={y - 32}
				width={w - 4}
				height="66"
				rx="4"
				fill={color}
				fill-opacity={active ? 0.76 : 0.035}
				stroke={color}
				stroke-opacity={active ? 1 : 0.4}
				stroke-width="1.5"
			/>
			{#if active && i === index && !reduced}
				<rect
					x={x + 3}
					y={y - 28}
					width={w - 10}
					height="58"
					fill="var(--stage-bg)"
					rx="2"
					opacity=".8"
				/>
			{/if}
		{/each}
		<Label
			x={252}
			y={y + 76}
			text={'Weights ' + memory(load.weights)}
			size={25}
			anchor="start"
			{color}
			weight={620}
		/>
		<Label
			x={902}
			y={y + 76}
			text={'KV ' + memory(load.kv)}
			size={25}
			anchor="end"
			{color}
			weight={620}
		/>
	{/each}
	<Readout
		id="layer-count"
		label="Transformer layers"
		value={cpu + ' on CPU · ' + data.gpu + ' on GPU'}
	/>
	<Ledger
		items={[
			{ label: 'RAM', value: memory(data.host.weights + data.host.kv), color: blue },
			{ label: 'VRAM', value: memory(data.device.weights + data.device.kv), color: green },
			{
				label: 'Before overhead',
				value: memory(data.shared.weights + data.shared.kv),
				color: violet
			}
		]}
	/>
</g>
