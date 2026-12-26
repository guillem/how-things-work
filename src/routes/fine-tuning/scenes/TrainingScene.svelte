<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label } from '#lib/draw/index.ts';
	import { blue, green, violet, line, red } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import Paper from '#lib/local-assistant/Paper.svelte';
	import { snapshot, curve } from '../model.ts';
	import { items, choice, stopReason } from '#lib/local-assistant/routing.ts';
	import { cycle } from '#lib/draw/index.ts';
	let { params, t, reduced }: StageProps = $props();
	const row = $derived(snapshot(Number(params.epoch)));
	const color = $derived(choice(row.demo) === items[0].label ? green : red);
</script>

<g>
	<Label x={480} y={48} text="Saved checkpoints · passes through 80 chats" size={32} weight={680} />
	<path d="M79 112H880" stroke={line} stroke-width="5" />
	<path
		d="M79 112H{79 + (row.epoch / 12) * 801}"
		stroke={blue}
		stroke-width="5"
		stroke-dasharray="10 5"
		stroke-dashoffset={reduced ? 0 : -cycle(t, 2) * 90}
	/>
	{#each curve as point (point.epoch)}
		{@const on = point.epoch === row.epoch}
		{@const x = 79 + (point.epoch / 12) * 801}
		<circle
			cx={x}
			cy="112"
			r={on ? 29 : 22}
			stroke={blue}
			fill={on ? blue : 'var(--surface)'}
			stroke-width="3"
		/>
		<Label
			{x}
			y={121}
			text={String(point.epoch)}
			size={26}
			weight={650}
			color={on ? 'var(--surface)' : blue}
			halo={false}
		/>
	{/each}
	<Label x={480} y={192} text="Demo · out of memory after a download" size={32} weight={610} />
	<Paper
		y={221}
		height={223}
		title={row.epoch
			? 'After ' + row.epoch + (row.epoch === 1 ? ' pass' : ' passes')
			: 'Before training'}
		note={stopReason(row.demo)}
		text={row.demo.text}
		color={violet}
	/>
	<Ledger
		items={[
			{
				label: 'Examples seen',
				value: String(row.epoch * 80),
				note: 'Counting repeats',
				color: blue
			},
			{ label: 'Updates', value: String(row.epoch * 20), color: blue },
			{ label: 'Chosen lesson', value: choice(row.demo) ?? 'None', color }
		]}
	/>
</g>
