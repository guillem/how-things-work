<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label, cycle } from '#lib/draw/index.ts';
	import { blue, violet, green, line } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import Paper from '#lib/local-assistant/Paper.svelte';
	import { rows } from '../model.ts';
	let { params, t, reduced }: StageProps = $props();
	const row = $derived(rows[Number(params.example) - 1]);
	const call = $derived(
		JSON.parse(row.call.text.split('\n')[1]) as { name: string; arguments: { slots: number } }
	);
	const onArgs = $derived(params.field === 'args');
</script>

<g>
	<Paper
		title="Qwen · exact text"
		y={16}
		height={209}
		text={row.call.text}
		mark={onArgs ? String(call.arguments.slots) : call.name}
		color={violet}
		note="↵ line break"
		size={32}
	/>
	{#each ['Name', 'Arguments'] as field, i (field)}
		{@const x = 28 + 464 * i}
		{@const on = (i === 1) === onArgs}
		{@const color = i === 0 ? blue : green}
		<path
			d="M{x + 220} 229v41m-10 -10l10 10 10-10"
			fill="none"
			stroke={on ? color : line}
			stroke-width="3"
		/>
		{#if on && !reduced}
			<circle cx={x + 220} cy={230 + 39 * cycle(t, 1.8)} r="7" fill={color} />
		{/if}
		<rect
			{x}
			y="281"
			width="440"
			height="162"
			fill={color}
			fill-opacity={on ? 0.13 : 0.025}
			stroke={on ? color : line}
			stroke-width={on ? 4 : 2}
			rx="16"
		/>
		<Label x={x + 220} y={337} text={field} size={29} weight={610} {color} />
		<Label
			x={x + 220}
			y={399}
			text={i === 0 ? call.name : 'slots = ' + call.arguments.slots}
			size={39}
			mono
			weight={on ? 710 : 530}
		/>
	{/each}
	<Ledger
		items={[
			{
				label: 'Selected field',
				value: onArgs ? 'Arguments' : 'Name',
				color: onArgs ? green : blue
			},
			{
				label: 'What it tells the app',
				value: onArgs ? 'How many slots' : 'Which function',
				color: onArgs ? green : blue
			}
		]}
	/>
</g>
