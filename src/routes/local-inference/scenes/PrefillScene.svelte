<script lang="ts">
	import { Label, cycle } from '#lib/draw/index.ts';
	import { Readout, type StageProps } from '#lib/explainer/index.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { showPiece } from '#lib/local-model/replay.ts';
	import { prefill } from '../inference';
	let { params, t, reduced }: StageProps = $props();
	const data = $derived(prefill(String(params.country), String(params.prior)));
	const blue = 'var(--lm-hub)',
		violet = 'var(--lm-weights)',
		green = 'var(--lm-local)';
	const width = $derived(852 / data.tokens.length);
	const scanned = $derived(Math.floor(cycle(t, 3) * data.evaluate));
	const boundary = $derived(54 + data.cached * width);
</script>

<g>
	<Label x={480} y={57} text={data.question} size={35} weight={650} />
	<Label
		x={54}
		y={124}
		text={data.cached ? 'Existing KV entries' : 'No previous KV entries'}
		color={violet}
		weight={600}
		anchor="start"
		size={27}
	/>
	<Label
		x={906}
		y={124}
		text={data.cached + ' reused'}
		color={violet}
		weight={640}
		anchor="end"
		size={27}
	/>
	{#each data.tokens.keys() as i (i)}
		{@const x = 54 + i * width}
		{@const cached = i < data.cached}
		<rect
			{x}
			y="147"
			width={width - 4}
			height="51"
			rx="4"
			fill={violet}
			fill-opacity={cached ? 0.75 : 0.04}
			stroke={violet}
			stroke-opacity={cached ? 0.96 : 0.33}
			stroke-width="1.5"
		/>
		<rect
			{x}
			y="267"
			width={width - 4}
			height="51"
			rx="4"
			fill={cached ? violet : blue}
			fill-opacity={cached ? 0.42 : 0.82}
		/>
		{#if cached}
			<path
				d="M{x + width / 2 - 2} 201v63"
				stroke={violet}
				stroke-width="2"
				stroke-dasharray="4 5"
				opacity=".74"
			/>
		{:else if !reduced && i === data.cached + scanned}
			<rect
				x={x + 2}
				y="271"
				width={width - 8}
				height="43"
				rx="4"
				fill="var(--stage-bg)"
				opacity=".9"
			/>
		{/if}
	{/each}
	<path d="M{boundary - 2} 137V328" stroke="var(--stage-ink)" stroke-width="3" />
	<Label x={54} y={365} text="Formatted input" color={blue} weight={600} size={27} anchor="start" />
	<Label
		x={906}
		y={365}
		text={data.evaluate + ' to evaluate'}
		color={blue}
		weight={640}
		size={27}
		anchor="end"
	/>
	<Label
		x={480}
		y={442}
		text={data.cached === 0
			? 'All positions are new'
			: data.evaluate === 1
				? 'Recompute the last position'
				: showPiece(data.last[data.cached]) +
					' → ' +
					showPiece(data.tokens[data.cached]) +
					' · first difference'}
		size={31}
		weight={650}
		color={green}
	/>
	<Readout id="client" label="Question" value={data.question} />
	<Ledger
		items={[
			{ label: 'Input IDs', value: String(data.tokens.length), short: data.tokens.length + ' in' },
			{
				label: 'Evaluated now',
				value: String(data.evaluate),
				short: data.evaluate + ' new',
				color: blue
			},
			{ label: 'First prediction', value: showPiece(data.first), color: green }
		]}
	/>
</g>
