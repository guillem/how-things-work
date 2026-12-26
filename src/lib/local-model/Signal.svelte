<script lang="ts">
	import { cycle, smoothstep } from '#lib/draw/index.ts';
	let {
		from,
		to,
		y,
		t,
		color,
		period = 2.2,
		reverse = false,
		moving = true
	}: {
		from: number;
		to: number;
		y: number;
		t: number;
		color: string;
		period?: number;
		reverse?: boolean;
		/** Hide the in-flight marks on an inactive route or a still diagram. */
		moving?: boolean;
	} = $props();
</script>

<g stroke={color} stroke-width="3" stroke-linecap="round" fill="none">
	<path d="M{from} {y}H{to}" opacity=".36" />
	<path
		d={reverse ? `M${from + 12} ${y - 10}l-12 10 12 10` : `M${to - 12} ${y - 10}l12 10 -12 10`}
	/>
	{#if moving}
		{#each [0, 0.5] as offset (offset)}
			{@const u = cycle(t, period, offset)}
			<rect
				x={from + (to - from) * (reverse ? 1 - u : u) - 8}
				y={y - 8}
				width="16"
				height="16"
				rx="4"
				fill={color}
				stroke="none"
				opacity={smoothstep(0, 0.1, u) * (1 - smoothstep(0.86, 1, u))}
			/>
		{/each}
	{/if}
</g>
