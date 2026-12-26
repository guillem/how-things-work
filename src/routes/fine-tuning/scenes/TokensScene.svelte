<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label, cycle } from '#lib/draw/index.ts';
	import { blue, green, violet, line, orange } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';

	import { target, chance } from '../model.ts';
	let { params, t, reduced }: StageProps = $props();
	const pick = $derived(target(params));
	const unit = $derived(876 / (pick.row.prompt + pick.visible.length));
	// Only the prefix is visible to the prediction at the orange position.
	const prefix = $derived((pick.row.prompt + pick.at) * unit);
	const read = $derived(reduced ? 1 : Math.min(1, cycle(t, 5) * 1.5));
</script>

<g>
	<Label
		x={45}
		y={46}
		text={'Context · ' + pick.row.prompt + ' tokens'}
		anchor="start"
		color={blue}
		size={29}
		weight={640}
	/>
	<Label
		x={915}
		y={46}
		text={'Scored · ' + pick.visible.length}
		anchor="end"
		color={green}
		size={29}
		weight={640}
	/>
	{#each Array.from({ length: pick.row.prompt }).keys() as i (i)}
		<rect
			x={42 + i * unit}
			y="67"
			width={unit - 1.6}
			height="34"
			fill={blue}
			opacity=".38"
			rx="2"
		/>
	{/each}
	{#each pick.visible.keys() as i (i)}
		<rect
			x={42 + (pick.row.prompt + i) * unit}
			y="67"
			width={unit - 1.4}
			height="34"
			fill={i === pick.at ? orange : green}
			rx="2"
		/>
	{/each}
	<path d="M42 59h{prefix * read}" stroke={blue} stroke-width="5" stroke-linecap="round" />
	<circle cx={42 + prefix * read} cy="59" r="6" fill={read < 1 ? blue : orange} />
	<path
		d="M{42 + pick.row.prompt * unit} 108L42 146H918V108"
		stroke={green}
		stroke-width="2.5"
		opacity=".58"
		fill="none"
	/>
	{#each pick.visible as token, i (i)}
		{@const x = 48 + (i % 7) * 124}
		{@const y = i < 7 ? 158 : 227}
		{@const on = pick.at === i}
		<rect
			{x}
			{y}
			width="117"
			height="56"
			rx="9"
			stroke={on ? orange : line}
			stroke-width={on ? 4 : 2}
			fill={on ? orange : green}
			fill-opacity={i <= pick.at ? 0.15 : 0.026}
		/>
		<Label
			x={x + 58.5}
			y={y + 36}
			text={token}
			size={Math.min(27, 161 / token.length)}
			weight={on ? 720 : 530}
			mono
			color={on ? orange : green}
		/>
	{/each}
	<Label
		x={480}
		y={330}
		text={'Chance of ' + pick.visible[pick.at] + ' after the correct prefix'}
		size={30}
		weight={620}
	/>
	{#each [{ label: 'Before', loss: pick.before, color: violet }, { label: 'After', loss: pick.after, color: green }] as bar, i (bar.label)}
		{@const y = 374 + i * 62}
		<Label
			x={40}
			y={y + 10}
			text={bar.label}
			size={27}
			anchor="start"
			color={bar.color}
			weight={630}
		/>
		<rect x="165" y={y - 15} width="562" height="30" fill={bar.color} fill-opacity=".09" rx="6" />
		<rect
			x="165"
			y={y - 15}
			width={562 * Math.exp(-bar.loss)}
			height="30"
			fill={bar.color}
			rx="5"
		/>
		<Label
			x={913}
			y={y + 10}
			text={chance(bar.loss)}
			anchor="end"
			size={28}
			color={bar.color}
			tabular
		/>
	{/each}
	<Ledger
		items={[
			{
				label: 'Next target',
				value: pick.visible[pick.at],
				note: pick.prior ? 'After ' + pick.prior : 'First reply token',
				color: orange
			},
			{
				label: 'Loss before',
				value: pick.before.toFixed(5),
				note: chance(pick.before) + ' chance',
				color: violet
			},
			{
				label: 'Loss after',
				value: pick.after.toFixed(5),
				note: chance(pick.after) + ' chance',
				color: green
			}
		]}
	/>
</g>
