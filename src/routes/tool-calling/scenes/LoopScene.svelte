<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label } from '#lib/draw/index.ts';
	import { blue, violet, green, orange, line } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { cycle } from '#lib/draw/index.ts';
	import { rows, simulate } from '../model.ts';
	import Signal from '#lib/local-model/Signal.svelte';
	let { params, t, reduced }: StageProps = $props();
	const repeat = $derived(Boolean(params.repeat));
	const cap = $derived(Number(params.budget));
	const row = $derived(rows[Number(params.example) - 1]);
	const state = $derived(simulate(cap, repeat, row));
	const phase = $derived(
		reduced ? -1 : Math.floor(cycle(t, 1.8 * state.results.length) * state.results.length)
	);
</script>

<g>
	<Label
		x={38}
		y={57}
		text={repeat ? 'Simulated repeat' : 'Recorded exchange'}
		size={35}
		anchor="start"
		weight={670}
		color={repeat ? orange : blue}
	/>
	<Label x={923} y={57} text="{row.slots!.toLocaleString('en-US')} slots" size={31} anchor="end" />
	{#each ['Request', 'Calculator', 'Next step'] as field, i (field)}
		<Label x={173 + 307 * i} y={118} text={field} size={29} weight={640} />
	{/each}
	{#each state.results as amount, i (i)}
		{@const y = 178 + i * 78}
		{@const stop = i + 1 === state.results.length}
		{@const tint = repeat ? orange : green}
		<rect
			x="30"
			y={y - 34}
			width="900"
			height="68"
			rx="14"
			fill={blue}
			fill-opacity={phase === i ? 0.11 : 0.03}
			stroke={phase === i ? blue : line}
			stroke-width="2"
		/>
		<Label x={173} y={y + 11} text={'Call ' + (i + 1)} size={33} color={violet} weight={650} />
		{#if phase === i && !reduced}
			<Signal from={289} to={349} {y} {t} color={blue} period={1.8} />
			<Signal from={611} to={671} {y} {t} color={blue} period={1.8} />
		{:else}
			<path
				d="M289 {y}h60m-11-10 11 10-11 10M611 {y}h60m-11-10 11 10-11 10"
				stroke={blue}
				fill="none"
				stroke-width="3"
			/>
		{/if}
		<Label x={480} y={y + 11} text={amount + ' MiB'} size={33} color={blue} weight={650} />
		<Label
			x={787}
			y={y + 11}
			text={stop ? (repeat ? 'Stop' : 'Answer') : 'Ask again'}
			size={33}
			color={tint}
			weight={670}
		/>
	{/each}
	{#if state.results.length <= 2}
		<Label
			x={480}
			y={380}
			text={repeat ? 'No more calls allowed' : 'Qwen answered after one call'}
			color={repeat ? orange : green}
			size={37}
			weight={650}
		/>
	{/if}
	<Ledger
		items={[
			{ label: 'Tool calls', value: state.results.length + ' of ' + cap, color: blue },
			{
				label: 'Final reply',
				value: repeat ? 'None' : state.results[0] + ' MiB',
				color: repeat ? orange : green
			},
			{ label: 'Outcome', value: state.stopped, color: repeat ? orange : green }
		]}
	/>
</g>
