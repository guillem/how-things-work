<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label } from '#lib/draw/index.ts';
	import { green, blue, muted, orange, line } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { cycle } from '#lib/draw/index.ts';
	import { practice } from '../story';
	let { params, t, reduced }: StageProps = $props();
	const p = $derived(practice(params.clue === 'long'));
</script>

<g>
	<Label x={480} y={55} text="What follows this clue?" size={37} weight={700} />
	<Label x={480} y={124} text={'“' + p.clue + ' …”'} size={44} color={blue} weight={680} />
	{#each p.rows as r, i (r.city)}
		{@const y = 178 + i * 116}
		{@const color = r.match ? green : muted}
		<rect
			x="38"
			{y}
			width="884"
			height="90"
			rx="14"
			fill={color}
			fill-opacity=".06"
			stroke={r.match ? color : line}
			stroke-width="3"
		/>
		<text x="66" y={y + 58} font-size="35" font-weight="570" fill={r.match ? blue : muted}
			>{r.lead}</text
		>
		<path
			d={'M540 ' + (y + 45) + 'h130'}
			stroke={color}
			stroke-width="4"
			stroke-dasharray={r.match ? '10 6' : '4 9'}
			stroke-dashoffset={r.match && !reduced ? -cycle(t, 2.5) * 112 : 0}
		/>
		<Label x={789} y={y + 58} text={r.city} size={39} weight={690} {color} />
		{#if !r.match}<path
				d={'M555 ' + (y + 21) + 'l50 48m0 -48-50 48'}
				stroke={orange}
				stroke-width="7"
				stroke-linecap="round"
			/>{/if}
	{/each}
	<Label x={480} y={446} size={29} text="A word counter with two examples" muted />
	<Ledger
		items={[
			{ label: 'Matching examples', value: p.answers.length + ' of 2', color: blue },
			{ label: 'Possible endings', value: p.answers.join(' or '), color: green }
		]}
	/>
</g>
