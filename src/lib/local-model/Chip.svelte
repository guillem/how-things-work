<script lang="ts">
	import { Label, wave } from '#lib/draw/index.ts';
	let {
		x,
		y,
		name,
		color,
		t,
		on = true,
		scale = 1
	}: {
		x: number;
		y: number;
		name: string;
		color: string;
		t: number;
		on?: boolean;
		scale?: number;
	} = $props();
</script>

<g transform="translate({x} {y}) scale({scale})">
	{#each [0, 90, 180, 270] as angle (angle)}
		<g transform="rotate({angle})" stroke={color} stroke-width="6" stroke-linecap="round">
			{#each [-52, -26, 0, 26, 52] as pin (pin)}
				<path d="M{pin} -90v18" />
			{/each}
		</g>
	{/each}
	<rect
		x="-76"
		y="-76"
		width="152"
		height="152"
		rx="12"
		stroke={color}
		stroke-width="4"
		fill="var(--surface)"
	/>
	<rect x="-62" y="-62" width="124" height="124" rx="6" fill={color} opacity=".11" />
	<circle cx="-49" cy="-49" r="5" fill={color} />
	<Label x={0} y={5} {color} text={name} size={31} weight={730} mono halo={false} />
	{#each [-3, -2, -1, 0, 1, 2, 3] as i (i)}
		<rect
			x={i * 14 - 5}
			y="30"
			width="10"
			height="10"
			rx="2"
			fill={color}
			opacity={on ? 0.23 + 0.77 * wave(t, 1.8, -i / 7) : 0.2}
		/>
	{/each}
</g>
