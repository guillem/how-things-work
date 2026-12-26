<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label, cycle } from '#lib/draw/index.ts';
	import { blue, orange, green, red, line } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { MB, peaks } from '../model.ts';
	let { params, t, reduced }: StageProps = $props();
	const m = $derived(peaks(params.format, params.batch, Number(params.budget)));
	const x = (n: number) => 50 + (860 * n) / 900e6;
	const color = $derived(m.exceeded ? red : green);
	const samples = $derived(params.format === 'original' ? 'BF16 base' : 'Four-bit base');
</script>

<g>
	<Label
		x={44}
		y={51}
		text={samples + ' · ' + params.batch + (params.batch === '1' ? ' chat' : ' chats')}
		size={33}
		weight={680}
		anchor="start"
	/>
	<Label
		x={913}
		y={51}
		text={'Limit ' + MB(m.budget, 0)}
		color={orange}
		size={31}
		weight={630}
		anchor="end"
	/>
	{#each [{ label: 'One reply', r: m.reply, c: blue }, { label: 'One training update', r: m.update, c: color }] as item, i (item.label)}
		{@const y = 148 + i * 176}
		{@const trial = reduced ? -1 : Math.floor(cycle(t, 8) * item.r.dots.length)}
		{@const reading = item.r.dots[trial] ?? item.r.median}
		{@const margin = m.budget - reading}
		{@const tint = margin >= 0 ? green : red}
		<Label
			x={46}
			y={y - 37}
			text={item.label}
			anchor="start"
			size={28}
			weight={630}
			color={item.c}
		/>
		<Label
			x={914}
			y={y - 37}
			text={MB(item.r.low).slice(0, -3) + ' – ' + MB(item.r.high)}
			size={27}
			anchor="end"
			tabular
		/>
		<rect
			x="50"
			y={y - 7}
			width="860"
			height="38"
			rx="7"
			stroke={line}
			stroke-width="2"
			fill={item.c}
			fill-opacity=".05"
		/>
		<rect
			x="50"
			y={y - 7}
			width={x(item.r.median) - 50}
			height="38"
			rx="7"
			fill={item.c}
			fill-opacity=".48"
		/>
		<path d="M{x(m.budget)} {y - 20}v88" stroke={orange} stroke-width="5" />
		<path
			d="M{x(reading)} {y + 54}H{x(m.budget)}"
			stroke={tint}
			stroke-width="4"
			stroke-dasharray="6 4"
		/>
		<Label
			x={50}
			y={y + 61}
			text={MB(Math.abs(margin), 1) + (margin >= 0 ? ' spare' : ' over')}
			size={22}
			tabular
			weight={650}
			anchor="start"
			color={tint}
		/>
		{#each item.r.dots as n, j (j)}
			<circle
				cx={x(n)}
				cy={y - 8 + j * 11}
				r={trial === j ? 8 : 5.1}
				fill={item.c}
				stroke="var(--surface)"
				stroke-width="1.1"
			/>
		{/each}
	{/each}
	{#each [0, 150, 300, 450, 600, 750, 900] as n (n)}
		<path d="M{x(n * 1e6)} 392v12" stroke={line} stroke-width="3" />
		<Label x={x(n * 1e6)} y={439} text={String(n)} size={24} tabular />
	{/each}
	<Ledger
		items={[
			{
				label: 'Reply · median',
				value: MB(m.reply.median),
				color: blue,
				note: MB(m.reply.low) + ' to ' + MB(m.reply.high)
			},
			{
				label: 'Update · median',
				value: MB(m.update.median),
				color,
				note: MB(m.update.low) + ' to ' + MB(m.update.high)
			},
			{ label: 'Updates over limit', value: m.exceeded + ' of 5', color }
		]}
	/>
</g>
