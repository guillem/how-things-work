<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label, cycle, smoothstep } from '#lib/draw/index.ts';
	import { blue, green, orange, violet, line } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import Paper from '#lib/local-assistant/Paper.svelte';
	import { stepAt } from '../model.ts';
	let { params, t, reduced }: StageProps = $props();
	const item = $derived(stepAt(Number(params.token)));
	const color = $derived(item.blocked ? orange : green);
	const width = $derived(860 / item.legal.length);
	const chosen = $derived(50 + (item.legal.indexOf(item.winner) + 0.5) * width);
	const progress = $derived(reduced ? 1 : smoothstep(0, 0.84, cycle(t, 3.8)));
</script>

<g>
	<Paper
		y={14}
		height={190}
		title="Already written"
		text={item.prefix || 'Nothing yet'}
		note={item.remaining === 1 ? '1 possible string' : item.remaining + ' possible strings'}
		color={blue}
	/>
	<Label x={480} y={254} text="Tokens still allowed here" size={30} weight={620} />
	{#each item.legal as token, i (token)}
		{@const x = 50 + (i + 0.5) * width}
		{@const selected = token === item.winner}
		<rect
			x={x - Math.min(width - 12, 440) / 2}
			y="278"
			width={Math.min(width - 12, 440)}
			height="89"
			rx="14"
			stroke={selected ? green : line}
			fill={green}
			fill-opacity={selected ? 0.14 : 0.025}
			stroke-width={selected ? 4 : 2}
		/>
		<Label
			{x}
			y={334}
			text={token}
			size={Math.min(37, (width - 32) / (0.62 * token.length))}
			color={selected ? green : violet}
			weight={660}
			mono
		/>
	{/each}
	<path
		d="M{chosen} 384h{(Math.min(width - 12, 440) / 2) * progress}M{chosen} 384h{-(
			Math.min(width - 12, 440) / 2
		) * progress}"
		stroke={green}
		stroke-width="6"
		stroke-linecap="round"
	/>
	<Label
		x={480}
		y={433}
		text={item.blocked ? 'Preferred token blocked' : 'Preferred token allowed'}
		{color}
		size={33}
		weight={670}
	/>
	<Ledger
		items={[
			{ label: 'Model prefers', value: item.preferred, color: violet },
			{ label: 'Chosen', value: item.winner, color: green },
			{ label: 'Options now', value: String(item.legal.length), color: blue }
		]}
	/>
</g>
