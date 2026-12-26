<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label } from '#lib/draw/index.ts';
	import { blue, violet, green, line } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { cycle } from '#lib/draw/index.ts';
	import { exchange } from '../story';
	let { params, t, reduced }: StageProps = $props();

	const q = $derived(exchange(params.country));
	const active = $derived(Number(params.part) - 1);
	const widths = $derived(q.pieces.map((p) => p.length * 18 + 35));
	const start = $derived((960 - widths.reduce((a, b) => a + b + 8, 0) + 8) / 2);
	const left = (i: number) => start + widths.slice(0, i).reduce((a, b) => a + b + 8, 0);
	const center = $derived(left(active) + widths[active] / 2);
	const u = $derived(cycle(t, 2.4));
</script>

<g>
	<Label x={480} y={58} text={q.question} size={40} weight={650} />
	{#each q.pieces as p, i (i)}
		{@const w = widths[i]}
		{@const selected = i === active}
		<rect
			x={left(i)}
			y="115"
			width={w}
			height="77"
			rx="10"
			stroke={selected ? violet : line}
			stroke-width={selected ? 4 : 2}
			fill={selected ? violet : blue}
			fill-opacity={selected ? 0.16 : 0.06}
		/>
		<Label
			x={left(i) + w / 2}
			y={164}
			text={p}
			size={28}
			weight={selected ? 740 : 540}
			color={selected ? violet : blue}
			mono
			halo={false}
		/>
	{/each}
	<path
		d={'M' + center + ' 195 C' + center + ' 265 480 242 480 304'}
		fill="none"
		stroke={violet}
		stroke-opacity=".62"
		stroke-width="4"
		stroke-dasharray="11 9"
		stroke-dashoffset={reduced ? 0 : -u * 120}
	/>
	<rect
		x="111"
		y="305"
		width="738"
		height="125"
		rx="20"
		fill="var(--surface)"
		stroke={violet}
		stroke-width="3"
	/>
	<Label x={269} y={384} text={q.pieces[active]} size={46} mono weight={680} color={violet} />
	<path
		d="M420 366H540l-17-17m17 17-17 17"
		stroke={green}
		stroke-width="6"
		stroke-linecap="round"
		fill="none"
	/>
	<Label
		x={686}
		y={384}
		text={String(q.ids[active])}
		color={green}
		size={50}
		tabular
		weight={680}
	/>
	<Ledger
		items={[
			{ label: 'Piece', value: active + 1 + ' of ' + q.ids.length, color: blue },
			{ label: 'Text', value: q.pieces[active], color: violet },
			{ label: 'Token number', value: String(q.ids[active]), color: green }
		]}
	/>
</g>
