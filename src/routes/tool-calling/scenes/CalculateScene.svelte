<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label } from '#lib/draw/index.ts';
	import { blue, green, line, violet } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { cycle } from '#lib/draw/index.ts';
	import { bytesPerSlot, calculate, wrap, limit } from '../tool.ts';
	let { params, t, reduced }: StageProps = $props();
	const slots = $derived(Number(params.reserve));
	const amount = $derived.by(() => {
		const result = calculate(wrap(slots), slots);
		if ('error' in result) throw new Error(result.error);
		return result.MiB;
	});
	const count = $derived(slots / 512);
	const current = $derived(reduced ? -1 : Math.floor(cycle(t, 3.8) * count));
</script>

<g>
	<Label x={38} y={61} anchor="start" text="SmolLM2 · FP16" size={35} color={blue} weight={680} />
	<Label x={922} y={61} anchor="end" text="512 slots per tile" size={31} />
	{#each Array.from({ length: limit / 512 }, (_, i) => i) as i (i)}
		{@const x = 38 + 112 * (i % 8)}
		{@const y = 104 + 126 * Math.floor(i / 8)}
		{@const active = i < count}
		<rect
			{x}
			{y}
			width="100"
			height="112"
			rx="13"
			fill={blue}
			fill-opacity={active ? 0.12 : 0}
			stroke={active ? blue : line}
			stroke-width={current === i ? 5 : 2}
		/>
		{#if active}
			{#each [0, 1] as key (key)}
				{@const color = key === 0 ? blue : violet}
				<rect
					x={x + 9}
					y={y + 9 + 49 * key}
					width="82"
					height="45"
					rx="7"
					fill={color}
					fill-opacity={current === i ? 0.26 : 0.11}
				/>
				<Label
					x={x + 50}
					y={y + 43 + 49 * key}
					text={key === 0 ? 'K' : 'V'}
					size={31}
					{color}
					weight={660}
				/>
			{/each}
		{/if}
	{/each}
	<Label
		x={480}
		y={425}
		text={slots.toLocaleString('en-US') + ' × ' + bytesPerSlot / 1024 + ' KiB = ' + amount + ' MiB'}
		size={42}
		weight={660}
		color={green}
		tabular
	/>
	<Ledger
		items={[
			{ label: 'Slots', value: slots.toLocaleString('en-US'), color: blue },
			{ label: 'Per slot', value: bytesPerSlot / 1024 + ' KiB', color: violet },
			{ label: 'Reserved cache', value: amount + ' MiB', color: green }
		]}
	/>
</g>
