<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label } from '#lib/draw/index.ts';
	import { blue, violet, green, orange, line } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { cycle } from '#lib/draw/index.ts';
	import { slowReply } from '../story';
	let { t, params, reduced }: StageProps = $props();
	const turn = $derived(Number(params.turn));
	const run = $derived(slowReply(turn));
	const accent = $derived(run.finished ? orange : green);
</script>

<g>
	<Label x={480} y={53} text="What is the capital of Japan?" size={36} weight={660} />
	{#each Array.from({ length: 8 }, (_, n) => n) as i (i)}
		{@const x = 120 + 103 * i}
		<circle
			cx={x}
			cy="126"
			r="32"
			fill={i + 1 === turn ? accent : blue}
			fill-opacity={i < turn ? 0.18 : 0.02}
			stroke={i + 1 === turn ? accent : i < turn ? blue : line}
			stroke-width="3"
		/>
		<Label
			{x}
			y={137}
			text={String(i + 1)}
			size={32}
			color={i + 1 === turn ? accent : i < turn ? blue : undefined}
			weight={650}
		/>
	{/each}
	<Label
		x={480}
		y={228}
		text={run.previous || 'No reply yet'}
		size={39}
		color={blue}
		weight={610}
	/>
	<path
		d="M624 268v42q0 26-28 26h-92"
		stroke={violet}
		stroke-dasharray="13 8"
		stroke-dashoffset={reduced ? 0 : -cycle(t, 2.4) * 126}
		stroke-width="5"
		fill="none"
	/>
	<path d="M518 323l-16 13 16 13" stroke={violet} stroke-width="5" fill="none" />
	<rect
		x="194"
		y="286"
		width="286"
		height="98"
		rx="18"
		stroke={accent}
		fill={accent}
		fill-opacity=".09"
		stroke-width="4"
	/>
	<Label x={337} y={350} text={run.now} size={45} color={accent} weight={720} />
	<Label x={748} y={344} text="Next" size={35} color={violet} />
	<Label x={480} y={449} text={run.words} size={37} weight={680} />
	<Ledger
		items={[
			{ label: 'Pieces chosen', value: turn + ' of 8', color: blue },
			{
				label: 'What happens next',
				value: run.finished ? 'Stop here' : 'Feed it back',
				color: accent
			}
		]}
	/>
</g>
