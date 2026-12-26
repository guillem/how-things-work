<script lang="ts">
	import { Label, cycle } from '#lib/draw/index.ts';
	import { Readout, type StageProps } from '#lib/explainer/index.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { inspect } from '../messages';
	import { marker, showPiece } from '#lib/local-model/replay.ts';
	let { params, t, reduced }: StageProps = $props();
	const data = $derived(inspect(String(params.country), !!params.special, Number(params.position)));
	const violet = 'var(--lm-weights)',
		blue = 'var(--lm-hub)',
		green = 'var(--lm-local)',
		orange = 'var(--lm-token)';
	const w = $derived(870 / data.ids.length);
	const color = (token: number) => (marker(token) ? violet : token === 198 ? orange : blue);
	const next = $derived(data.ids.slice(data.left, data.left + 5));
	const start = $derived(45 + w * (data.position + 0.5));
	const focus = $derived(132 + (data.position - data.left) * 174);
</script>

<g>
	<Label
		x={480}
		y={56}
		text={params.special ? 'Special markers recognized' : 'Markers read as ordinary text'}
		size={33}
		weight={650}
	/>
	{#each data.ids as token, i (i)}
		<rect
			x={45 + w * i}
			y="109"
			width={w - 2}
			height="59"
			rx="3"
			fill={color(token)}
			opacity={data.position === i ? 1 : 0.44}
		/>
	{/each}
	<rect
		x={start - w / 2 - 3}
		y="103"
		width={w + 4}
		height="71"
		rx="4"
		fill="none"
		stroke="var(--stage-ink)"
		stroke-width="3"
	/>
	<path d="M{start} 175L{focus} 255" stroke={green} stroke-width="3" stroke-dasharray="6 4" />
	{#if !reduced}
		{@const u = cycle(t, 2.1)}
		<circle cx={start + (focus - start) * u} cy={175 + u * 80} r="7" fill={green} />
	{/if}
	{#each next as id, i (i)}
		{@const word = showPiece(id)}
		{@const x = 132 + 174 * i}
		{@const pos = i + data.left}
		{@const active = pos === data.position}
		<rect
			x={x - 82}
			y="255"
			width="164"
			height="172"
			rx="12"
			fill={active ? green : color(id)}
			fill-opacity={active ? 0.12 : 0.04}
			stroke={active ? green : color(id)}
			stroke-width={active ? 4 : 1.75}
		/>
		<Label {x} y={295} text={'#' + pos} size={24} muted />
		<Label
			{x}
			y={351}
			text={word}
			mono
			weight={680}
			size={Math.min(32, 242 / word.length)}
			color={color(id)}
		/>
		<Label {x} y={402} text={String(id)} tabular size={30} weight={650} />
	{/each}
	<Readout id="pos" label="Position" value={String(data.position)} />
	<Ledger
		items={[
			{ label: 'Selected piece', value: showPiece(data.id), color: color(data.id) },
			{ label: 'Token ID', value: String(data.id), short: 'ID ' + data.id, color: green },
			{ label: 'Whole prompt', value: data.ids.length + ' IDs' }
		]}
	/>
</g>
