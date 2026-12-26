<script lang="ts">
	/**
	 * Stopping distances from 100 km/h on the chosen road: a locked wheel, the best constant pedal
	 * (found by bisection), ABS, and the floor set by the peak friction held all the way.
	 */
	import { Label, niceMax, scale } from '#lib/draw/index.ts';
	import { Readout, type StageProps } from '#lib/explainer/index.ts';
	import { useReadouts } from '#lib/explainer/readouts.svelte.ts';
	import { compareStops, SURFACES, type Surface } from '../model';

	let { params }: StageProps = $props();

	const surface = $derived(String(params.surface ?? 'dry') as Surface);

	const list = $derived(compareStops(surface));
	const readouts = useReadouts();
	const narrow = $derived(readouts?.out ?? false);
	const sx = $derived(scale([0, niceMax(list[0].d * 1.05)], [290, narrow ? 790 : 880]));
	const colour = (i: number) =>
		i === 0 ? 'var(--ab-lock)' : i === 3 ? 'var(--ab-band)' : `var(--ab-${surface})`;
</script>

<g class="ab-compare">
	<Label
		x={480}
		y={60}
		text="Stopping from 100 km/h on {SURFACES[surface].label.toLowerCase()}"
		anchor="middle"
		size={narrow ? 36 : 20}
		weight={700}
	/>
	{#each list as r, i (r.label)}
		{@const y = narrow ? 156 + i * 119 : 130 + i * 105}
		{@const distance = `${r.d.toFixed(0)} m`}
		<Readout id="ab-bar-{i}" order={i + 1} label={r.label} value="{distance} ({r.note})">
			{#snippet narrow()}
				<Label
					x={266}
					y={y + 12}
					text={i === 3 ? 'Peak grip' : r.label}
					anchor="end"
					size={34}
					weight={600}
				/>
			{/snippet}
			<Label x={270} y={y + 6} text={r.label} anchor="end" size={16} weight={600} />
			<Label x={270} y={y + 28} text={r.note} anchor="end" size={12} muted />
		</Readout>
		<rect
			role="img"
			aria-label="{r.label}, {distance}"
			x={sx(0)}
			y={y - (narrow ? 26 : 16)}
			width={sx(r.d) - sx(0)}
			height={narrow ? 52 : 40}
			rx="6"
			fill={colour(i)}
			opacity={i === 3 ? (narrow ? 0.65 : 0.35) : 0.85}
		/>
		<Label
			x={sx(r.d) + (narrow ? 17 : 10)}
			y={y + (narrow ? 13 : 10)}
			text={distance}
			anchor="start"
			size={narrow ? 36 : 18}
			weight={700}
			tabular
		/>
	{/each}
</g>
