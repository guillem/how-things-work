<script lang="ts">
	import { Label } from '#lib/draw/index.ts';
	let {
		x,
		y,
		color,
		name,
		scale = 1,
		matrix = true
	}: {
		x: number;
		y: number;
		color: string;
		name: string;
		scale?: number;
		matrix?: boolean;
	} = $props();
</script>

<g transform="translate({x} {y}) scale({scale})">
	<path
		d="M-59 -85 H28 L65 -48 V79 Q65 85 59 85 H-59 Q-65 85 -65 79 V-79 Q-65 -85 -59 -85Z"
		fill="var(--surface)"
		stroke={color}
		stroke-width="3"
	/>
	<path d="M28 -85V-48H65" stroke={color} stroke-width="3" fill={color} fill-opacity=".12" />
	{#if matrix}
		{#each Array(20).keys() as i (i)}
			<rect
				x={-43 + (i % 5) * 18}
				y={-40 + Math.floor(i / 5) * 17}
				width="14"
				height="13"
				rx="2"
				fill={color}
				opacity={0.28 + ((i * 7) % 11) * 0.065}
			/>
		{/each}
	{:else}
		{#each [56, 70, 42, 76] as w, i (i)}
			<path
				d="M{-41 + (i % 2) * 12} {-36 + i * 17}h{w}"
				stroke={color}
				stroke-linecap="round"
				stroke-width="7"
				opacity={i % 2 ? 0.6 : 1}
			/>
		{/each}
	{/if}
	<Label x={0} y={60} text={name} {color} size={22} weight={690} mono halo={false} />
</g>
