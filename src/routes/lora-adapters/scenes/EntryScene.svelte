<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label, cycle, smoothstep } from '#lib/draw/index.ts';
	import { blue, orange, violet, line, ink } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { entry, signed, tile } from '../model.ts';
	let { params, t, reduced }: StageProps = $props();
	const cells = $derived(tile(params.projection));
	const pos = $derived(Number(params.cell));
	const e = $derived(entry(params.projection, pos));
	const reach = $derived(reduced ? 1 : smoothstep(0, 0.66, cycle(t, 4.5)));
</script>

<g>
	<Label
		x={480}
		y={49}
		text={(params.projection === 'value' ? 'Value' : 'Query') + ' corrections · layer 30'}
		size={35}
		weight={670}
	/>
	{#each cells as s, i (i)}
		{@const on = pos === i + 1}
		{@const x = 69 + s.output * 62}
		{@const y = 92 + s.input * 62}
		{@const color = s.delta >= 0 ? blue : orange}
		<rect
			{x}
			{y}
			width="54"
			height="54"
			rx="7"
			stroke={on ? ink : line}
			stroke-width={on ? 5 : 1.2}
			fill={color}
			fill-opacity={0.08 + (0.83 * Math.abs(s.delta)) / 0.06}
		/>
		<Label
			x={x + 27}
			y={y + 36}
			text={s.delta < 0 ? '−' : '+'}
			size={32}
			color={ink}
			weight={on ? 690 : 530}
		/>
	{/each}
	<!-- The guides meet at the chosen weight. Keep the signs unobstructed. -->
	<g stroke={violet} stroke-width="3" fill="none" stroke-linecap="round">
		<path d="M66 {89 + e.input * 62}h{(60 + e.output * 62) * reach}" />
		<path d="M{66 + e.output * 62} 89v{(60 + e.input * 62) * reach}" />
	</g>
	{#each [1, 2, 3, 4, 5, 6] as n, i (n)}
		<Label
			x={96 + 62 * i}
			y={80}
			text={String(n)}
			size={23}
			color={i === e.output ? violet : ink}
			weight={i === e.output ? 720 : 500}
		/>
		<Label
			x={40}
			y={128 + 62 * i}
			text={String(n)}
			size={23}
			color={i === e.input ? violet : ink}
			weight={i === e.input ? 720 : 500}
		/>
	{/each}
	<Label
		x={702}
		y={140}
		text={'Input row ' + (e.input + 1)}
		size={38}
		weight={650}
		color={violet}
	/>
	<Label
		x={702}
		y={196}
		text={'Output column ' + (e.output + 1)}
		size={36}
		weight={650}
		color={violet}
	/>
	<path d="M502 232H904" stroke={line} stroke-width="2" />
	<Label
		x={702}
		y={291}
		text={signed(e.delta, 6)}
		size={49}
		color={e.delta >= 0 ? blue : orange}
		weight={720}
		tabular
	/>
	<Label
		x={702}
		y={343}
		text={e.delta >= 0 ? 'Adds to the weight' : 'Subtracts from it'}
		size={32}
		weight={560}
	/>
	<Label x={702} y={418} text="Stronger colour = larger change" size={23} />
	<Ledger
		items={[
			{ label: 'Frozen entry', value: e.w.toFixed(6), color: violet },
			{ label: 'Correction', value: signed(e.delta, 6), color: e.delta >= 0 ? blue : orange },
			{ label: 'Combined', value: e.effective.toFixed(6) }
		]}
	/>
</g>
