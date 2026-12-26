<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Label } from '#lib/draw/index.ts';
	import { Readout } from '#lib/explainer/index.ts';
	import { ink } from '#lib/local-model/colors.ts';
	let {
		y,
		height,
		title,
		text,
		color,
		note = '',
		mark = '',
		rule,
		compact = '',
		size = 32,
		x = 28,
		width = 904
	}: {
		y: number;
		height: number;
		title: string;
		text: string;
		color: string;
		note?: string;
		/** A literal word, field or unit to trace in the original text. */
		mark?: string;
		rule?: Snippet<[x: number, y: number, length: number]>;
		compact?: string;
		size?: number;
		x?: number;
		width?: number;
	} = $props();

	// Keep the entire recording in view. Reflow it for the SVG and give phones
	// the original text below the stage, even when only a short cue fits above.
	function wrap(message: string, n: number) {
		const lines: string[] = [];
		let line = '';
		for (let word of message.replaceAll('\n', ' ↵ ').trim().split(/\s+/)) {
			if (line && line.length + word.length + 1 > n) {
				lines.push(line);
				line = '';
			}
			while (word.length > n) {
				lines.push(word.slice(0, n));
				word = word.slice(n);
			}
			line += (line ? ' ' : '') + word;
		}
		if (line) lines.push(line);
		return lines;
	}
	function fit(value: string, max: number) {
		for (let font = max; font >= 10; font--) {
			const lines = wrap(value, Math.floor((width - 52) / (0.62 * font)));
			if (lines.length * font * 1.22 <= height - 55 || font === 10) return { lines, font };
		}
		return { lines: [], font: 10 };
	}
	const layout = $derived(fit(text, size));
	const short = $derived(fit(compact || text, 38));
	const heading = $derived(Math.min(26, (width - 64) / (0.62 * (title.length + note.length))));
</script>

<g>
	<rect
		{x}
		{y}
		{width}
		{height}
		rx="18"
		stroke={color}
		stroke-width="2.5"
		fill={color}
		fill-opacity=".056"
	/>
	{#if rule}
		{@render rule(x + 25, y + 49, width - 50)}
	{:else}
		<path d="M{x + 25} {y + 49} h{width - 50}" stroke={color} stroke-width="2" opacity=".27" />
	{/if}
	<Label x={x + 25} y={y + 34} text={title} size={heading} weight={690} {color} anchor="start" />
	<Label
		x={x + width - 25}
		y={y + 34}
		text={note}
		size={heading}
		weight={590}
		{color}
		anchor="end"
	/>
	{#snippet lines(block: typeof layout)}
		{#each block.lines as row, i (i)}
			{@const baseline =
				y +
				48 +
				(height - 48) / 2 +
				block.font * (0.31 + 1.22 * (i - (block.lines.length - 1) / 2))}
			{@const at = mark ? row.indexOf(mark) : -1}
			{#if at < 0}
				<Label
					x={x + 25}
					y={baseline}
					text={row}
					color={ink}
					size={block.font}
					anchor="start"
					mono
					halo={!mark}
				/>
			{:else}
				<!-- A tspan follows the real glyph positions, including spaces, at any scale. -->
				<text
					x={x + 25}
					y={baseline}
					text-anchor="start"
					font-size={block.font}
					font-weight="500"
					style:font-family="var(--font-mono)"
					fill={ink}
					>{row.slice(0, at)}<tspan fill={color} font-weight="700" text-decoration="underline"
						>{mark}</tspan
					>{row.slice(at + mark.length)}</text
				>
			{/if}
		{/each}
	{/snippet}
	<Readout id={'paper-' + x + '-' + y} order={y - 1000} label={title} value={text} {note}>
		{@render lines(layout)}
		{#snippet narrow()}{@render lines(short)}{/snippet}
	</Readout>
</g>
