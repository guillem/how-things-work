<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label, cycle } from '#lib/draw/index.ts';
	import { blue, green, orange, line } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { curve, snapshot, epoch } from '../model.ts';
	let { params, t, reduced }: StageProps = $props();
	const zoom = $derived(Boolean(params.zoom));
	const points = $derived(curve.filter((p) => !zoom || p.epoch > 0));
	const row = $derived(snapshot(Math.max(zoom ? 1 : 0, Number(params.look))));
	const x = (n: number) => 133 + ((n - (zoom ? 1 : 0)) / (zoom ? 11 : 12)) * 755;
	const y = (loss: number) => 403 - (302 * loss) / (zoom ? 0.4 : 6.4);
</script>

<g>
	<Label x={34} y={51} text="Loss per answer token" anchor="start" size={34} weight={680} />
	<Label x={918} y={51} text="Lower is better" anchor="end" size={30} color={green} />
	{#each zoom ? [0, 0.1, 0.2, 0.3, 0.4] : [0, 2, 4, 6] as v (v)}
		<path d="M119 {y(v)}H914" stroke={line} stroke-width="2" />
		<Label x={96} y={y(v) + 8} text={String(v)} anchor="end" size={26} tabular />
	{/each}
	<path d="M{x(epoch)} 84V410" stroke={orange} stroke-dasharray="8 6" stroke-width="3" />
	<Label
		x={x(epoch) + 16}
		y={97}
		text="Chosen"
		anchor="start"
		size={24}
		weight={640}
		color={orange}
	/>
	<path d="M{x(row.epoch)} 108V410" stroke={blue} stroke-opacity=".34" stroke-width="13" />
	{#each points as p (p.epoch)}
		<Label
			x={x(p.epoch)}
			y={445}
			text={String(p.epoch)}
			size={27}
			tabular
			weight={row.epoch === p.epoch ? 700 : 510}
		/>
	{/each}
	{#each ['train', 'dev'] as key, i (key)}
		{@const color = i ? green : blue}
		{@const level = y(i ? row.dev : row.train)}
		{@const distance = x(row.epoch) - 119}
		<path
			d="M{x(row.epoch)} {level}H119"
			stroke={color}
			opacity=".6"
			stroke-width="2.5"
			stroke-dasharray="4 6"
		/>
		{#if !reduced && distance > 30}
			<circle cx={x(row.epoch) - cycle(t, 2.8) * distance} cy={level} r="5" fill={color} />
		{/if}
		<polyline
			points={points.map((p) => x(p.epoch) + ',' + y(i ? p.dev : p.train)).join(' ')}
			stroke-width="5"
			stroke={color}
			fill="none"
			stroke-linejoin="round"
			stroke-dasharray={i ? '11 7' : undefined}
		/>
		{#each points as p (p.epoch)}
			{@const yy = y(i ? p.dev : p.train)}
			{@const radius = row.epoch === p.epoch ? 11 : 7}
			{#if i}
				<rect
					x={x(p.epoch) - radius}
					y={yy - radius}
					width={2 * radius}
					height={2 * radius}
					rx="2"
					fill={color}
					stroke="var(--surface)"
					stroke-width="2"
				/>
			{:else}
				<circle
					cx={x(p.epoch)}
					cy={yy}
					r={radius}
					fill={color}
					stroke="var(--surface)"
					stroke-width="2"
				/>
			{/if}
		{/each}
	{/each}
	<Ledger
		items={[
			{ label: 'Passes', value: String(row.epoch), short: row.epoch + ' passes', color: orange },
			{ label: 'Practice · solid', value: row.train.toFixed(5), color: blue },
			{ label: 'Validation · dashed', value: row.dev.toFixed(5), color: green }
		]}
	/>
</g>
