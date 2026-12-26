<script lang="ts">
	import { Label, cycle } from '#lib/draw/index.ts';
	import { Readout, type StageProps } from '#lib/explainer/index.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { prediction, percent } from '../inference';
	let { params, t, reduced }: StageProps = $props();
	const record = $derived(prediction(String(params.country), Number(params.decision)));
	const blue = 'var(--lm-hub)',
		violet = 'var(--lm-weights)',
		green = 'var(--lm-local)';
	const rows = $derived([...record.choices, { id: -1, label: 'All others', prob: record.other }]);
</script>

<g>
	<Label
		x={480}
		y={53}
		text={'Prediction ' + record.n + ' · ' + (params.country === 'france' ? 'France' : 'Japan')}
		size={35}
		weight={660}
	/>
	<Label
		x={480}
		y={118}
		text={record.before || 'No reply tokens yet'}
		size={Math.min(31, 1450 / Math.max(record.before.length, 1))}
		weight={600}
		color={violet}
	/>
	{#each rows as candidate, i (candidate.id)}
		{@const y = 169 + i * 76}
		{@const color = i === 0 ? green : i === 3 ? 'var(--text-muted)' : blue}
		{@const width = candidate.prob * 486}
		<Label
			x={37}
			y={y + 33}
			text={candidate.label}
			{color}
			size={Math.min(31, 356 / candidate.label.length)}
			mono={i < 3}
			weight={i === 0 ? 710 : 560}
			anchor="start"
		/>
		<rect x="274" {y} width="486" height="44" rx="6" fill={color} fill-opacity=".075" />
		<rect
			x="274"
			{y}
			{width}
			height="44"
			rx="5"
			fill={color}
			fill-opacity={i === 0 ? 0.85 : 0.57}
		/>
		{#if !reduced && i === 0}
			<path
				d="M{274 + width * cycle(t, 3)} {y + 3}v38"
				stroke="var(--stage-bg)"
				stroke-width="5"
				opacity=".7"
			/>
		{/if}
		<Label
			x={919}
			y={y + 32}
			text={percent(candidate.prob)}
			size={29}
			anchor="end"
			tabular
			weight={i === 0 ? 680 : 570}
			{color}
		/>
	{/each}
	<Readout id="before" label="Reply so far" value={record.before || 'No tokens yet'} />
	<Readout
		id="chances"
		label="Next-token scores"
		value={rows.map((c) => c.label + ' ' + percent(c.prob)).join(' · ')}
	/>
	<Ledger
		items={[
			{ label: 'Greedy choice', value: rows[0].label, color: green },
			{
				label: 'Selected ID',
				value: String(record.selected),
				short: 'ID ' + record.selected,
				color: blue
			},
			{ label: 'Before selection', value: percent(rows[0].prob), color: violet }
		]}
	/>
</g>
