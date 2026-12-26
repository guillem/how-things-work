<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label, cycle } from '#lib/draw/index.ts';
	import { blue, green, orange, violet, line } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { footprint, MB } from '../model.ts';
	let { params, t, reduced }: StageProps = $props();
	const m = $derived(footprint(params.format));
	const whole = footprint('original').base;
	const blocks = $derived([
		{ name: m.overhead ? 'Packed codes' : '16-bit tables', size: m.codes, c: blue },
		{ name: 'Scales and offsets', size: m.overhead, c: orange },
		{ name: 'Unchanged', size: m.unchanged, c: violet }
	]);
	const width = (n: number) => (874 * n) / whole;
	const pieces = $derived(blocks.filter((b) => b.size > 0));
	const current = $derived(reduced ? undefined : pieces[Math.floor(cycle(t, 6) * pieces.length)]);
</script>

<g>
	<Label x={480} y={53} text="Frozen base · memory in MB" size={37} weight={680} />
	<rect x="43" y="95" width="874" height="70" rx="8" fill="none" stroke={line} stroke-width="3" />
	{#each blocks as b, i (b.name)}
		{@const x = 43 + width(blocks.slice(0, i).reduce((sum, item) => sum + item.size, 0))}
		{@const y = 237 + 81 * i}
		{#if b === current}
			<rect x="41" y={y - 32} width="879" height="64" rx="14" fill={b.c} opacity=".1" />
			<path d="M{x} 177h{width(b.size)}" stroke={b.c} stroke-width="7" stroke-linecap="round" />
		{/if}
		{#if b.size}
			<rect {x} y="95" width={width(b.size)} height="70" fill={b.c} rx="5" />
			<Label
				x={x + width(b.size) / 2}
				y={141}
				text={String(i + 1)}
				size={width(b.size) < 40 ? 20 : 32}
				weight={720}
				color="var(--surface)"
				halo={false}
			/>
		{/if}
		<circle cx="74" cy={y} r="23" stroke={b.c} stroke-width="3" fill={b.c} fill-opacity=".09" />
		<Label x={74} y={y + 9} text={String(i + 1)} size={26} weight={670} color={b.c} />
		<Label x={121} y={y + 11} text={b.name} anchor="start" size={32} color={b.c} weight={640} />
		<Label x={911} y={y + 11} text={MB(b.size)} size={34} anchor="end" tabular weight={650} />
	{/each}
	<Ledger
		items={[
			{ label: 'Base', value: MB(m.base), color: blue },
			{ label: 'Saved', value: MB(whole - m.base), color: green },
			{ label: 'Adapter', value: MB(m.adapter), color: violet }
		]}
	/>
</g>
