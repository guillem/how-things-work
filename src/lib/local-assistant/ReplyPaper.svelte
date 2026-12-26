<script lang="ts">
	import { cycle } from '#lib/draw/index.ts';
	import { line } from '#lib/local-model/colors.ts';
	import Paper from './Paper.svelte';
	import { stopReason, type Reply } from './routing.ts';

	let {
		y,
		height,
		title,
		reply,
		color,
		limit = 32,
		verdict = '',
		compact = '',
		t,
		reduced
	}: {
		y: number;
		height: number;
		title: string;
		reply: Reply;
		color: string;
		limit?: number;
		verdict?: string;
		compact?: string;
		t: number;
		reduced: boolean;
	} = $props();

	// Advance one slot at a time, including the end marker when the model
	// chose it. Runs in each comparison used the same token cap.
	const at = $derived(reduced ? limit : Math.floor(cycle(t, 6.4) * limit * 1.25));
	const length = $derived(reply.ended ? reply.chosen + ' tokens' : stopReason(reply));
</script>

<Paper
	{y}
	{height}
	{title}
	text={reply.text}
	{compact}
	{color}
	note={verdict ? verdict + ' · ' + length : length}
>
	{#snippet rule(x, top, width)}
		{@const pitch = width / limit}
		<g transform="translate({x} {top})" aria-hidden="true">
			{#each Array.from({ length: limit }).keys() as i (i)}
				{@const on = i < reply.chosen}
				{@const active = on && i === at}
				<rect
					x={i * pitch}
					y={active ? -6 : -3.5}
					width={pitch - 4}
					height={active ? 12 : 7}
					rx="2"
					fill={on ? color : line}
					opacity={on && i > at ? 0.38 : 1}
				/>
			{/each}
		</g>
	{/snippet}
</Paper>
