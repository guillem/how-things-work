<script lang="ts">
	import { Label, cycle } from '#lib/draw/index.ts';
	import { Readout, type StageProps } from '#lib/explainer/index.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { showPiece, example, text } from '#lib/local-model/replay.ts';
	import { reply } from '../inference';
	let { step, params, t, reduced }: StageProps = $props();
	const stop = $derived(step.id === 'stop');
	const result = $derived(
		reply(String(params.country), Number(stop ? params.limit : params.decision))
	);
	const question = $derived(text(example(params.country).raw.prompt));
	const lines = $derived(result.text.split(/(?<=\.) /));
	const blue = 'var(--lm-hub)',
		violet = 'var(--lm-weights)',
		green = 'var(--lm-local)',
		orange = 'var(--lm-token)';
	const color = $derived(result.ended ? green : orange);
	const p = $derived(cycle(t, 3.8));
	const slots = $derived(stop ? Number(params.limit) : result.cached);
	const unit = $derived(852 / slots);
</script>

<g>
	<Label
		x={480}
		y={54}
		text={stop ? question : 'Positions with cached keys and values'}
		size={34}
		weight={660}
	/>
	{#if stop}
		<Label x={54} y={119} text="Predicted IDs" color={blue} size={26} anchor="start" weight={630} />
		<Label
			x={906}
			y={119}
			text={result.ids.length + ' of ' + slots + ' used'}
			size={26}
			color={blue}
			weight={630}
			anchor="end"
		/>
	{:else}
		<Label
			x={54}
			y={119}
			text={result.input + ' prompt tokens'}
			size={27}
			anchor="start"
			color={blue}
			weight={630}
		/>
		<Label
			x={906}
			y={119}
			text={result.passes +
				(result.passes === 1 ? ' reply token fed back' : ' reply tokens fed back')}
			size={27}
			anchor="end"
			color={violet}
			weight={630}
		/>
	{/if}
	{#each Array(slots).keys() as i (i)}
		{@const x = 54 + i * unit}
		{@const filled = !stop || i < result.ids.length}
		{@const tokenColor = stop
			? result.ids[i] === 2
				? green
				: blue
			: i < result.input
				? blue
				: violet}
		<rect
			{x}
			y="139"
			width={unit - 4}
			height="65"
			rx="4"
			stroke={tokenColor}
			stroke-width="1.7"
			fill={tokenColor}
			fill-opacity={filled ? 0.32 : 0.025}
			stroke-opacity={filled ? 0.96 : 0.44}
		/>
		{#if stop && filled}
			<Label
				x={x + unit / 2 - 2}
				y={180}
				text={result.ids[i] === 2 ? '■' : String(i + 1)}
				size={27}
				color={tokenColor}
				weight={670}
				tabular
				halo={false}
			/>
		{/if}
	{/each}
	{#if !reduced}
		{@const start = stop ? 54 + unit * (result.ids.length - 1) : 54}
		<path
			d="M{start} 215H{stop ? start + unit - 4 : 54 + 852 * p}"
			stroke={stop ? color : violet}
			stroke-width="5"
			stroke-linecap="round"
			opacity={stop ? 0.45 + 0.48 * p : 0.9}
		/>
	{/if}
	{#if stop}
		<Label
			x={480}
			y={270}
			text={result.ended
				? '■  End marker · ID 2'
				: 'Last piece  ' + showPiece(result.last) + '  ·  ID ' + result.last}
			{color}
			size={30}
			weight={650}
		/>
	{:else}
		<Label
			x={480}
			y={270}
			text={'Prediction ' +
				result.ids.length +
				' → ' +
				showPiece(result.last) +
				' · ID ' +
				result.last}
			color={result.ended ? green : violet}
			size={31}
			weight={650}
		/>
	{/if}
	<rect
		x="48"
		y="303"
		width="864"
		height="141"
		rx="16"
		stroke={green}
		stroke-width="2.5"
		fill={green}
		fill-opacity=".06"
	/>
	{#each lines as line, i (i)}
		<Label
			x={480}
			y={386 + (i - (lines.length - 1) / 2) * 54}
			text={line}
			size={Math.min(37, 1310 / line.length)}
			weight={620}
			color={green}
		/>
	{/each}
	<Readout id="text" label="Visible reply" value={result.text} />
	{#if stop}
		<Ledger
			items={[
				{ label: 'Limit', value: String(slots), short: slots + ' max', color: blue },
				{
					label: 'New IDs',
					value: String(result.ids.length),
					short: result.ids.length + ' new',
					color: violet
				},
				{ label: 'Stop reason', value: result.ended ? 'End marker' : 'Token limit', color }
			]}
		/>
	{:else}
		<Ledger
			items={[
				{
					label: 'Cached positions',
					value: String(result.cached),
					short: result.cached + ' cached',
					color: blue
				},
				{
					label: 'Decode passes',
					value: String(result.passes),
					short: result.passes + (result.passes === 1 ? ' pass' : ' passes'),
					color: violet
				},
				{ label: 'Latest prediction', value: showPiece(result.last), color: green }
			]}
		/>
	{/if}
</g>
