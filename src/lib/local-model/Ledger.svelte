<script lang="ts">
	import { Label } from '#lib/draw/index.ts';
	import { Readout } from '#lib/explainer/index.ts';
	interface Reading {
		label: string;
		value: string;
		color?: string;
		note?: string;
		/** A short caption for the drawing. The full value stays legible below it. */
		short?: string;
	}
	let { items }: { items: Reading[] } = $props();
	const width = $derived(904 / items.length);
</script>

<g>
	<path d="M28 479 H932" stroke="var(--stage-line)" stroke-width="1.5" />
	{#each items as item, i (item.label)}
		{@const x = 28 + width * (i + 0.5)}
		{@const color = item.color ?? 'var(--stage-ink)'}
		{#if i}
			<path d="M{28 + i * width} 506 v56" stroke="var(--stage-line)" stroke-width="1.5" />
		{/if}
		<Readout
			id={'result-' + i}
			label={item.label}
			value={item.value}
			note={item.note}
			order={i + 1}
		>
			<Label {x} y={510} text={item.label} size={19} />
			<Label
				{x}
				y={553}
				text={item.value}
				size={Math.min(31, width / (Math.max(1, item.value.length) * 0.64))}
				{color}
				weight={680}
				tabular
			/>
			{#snippet narrow()}
				{@const word = item.short ?? item.value}
				<Label
					{x}
					y={539}
					text={word}
					size={Math.min(41, width / (Math.max(1, word.length) * 0.66))}
					{color}
					weight={690}
					tabular
				/>
			{/snippet}
		</Readout>
	{/each}
</g>
