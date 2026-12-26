<script lang="ts">
	import { Label, cycle } from '#lib/draw/index.ts';
	import { Readout, type StageProps } from '#lib/explainer/index.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { example } from '#lib/local-model/replay.ts';
	import { seconds, timeToReply } from '../inference';
	let { params, t, reduced }: StageProps = $props();
	const run = example('france').chat;
	const timing = $derived(
		timeToReply(
			Number(params.startup),
			run.prompt.length,
			Number(params.promptRate),
			run.sampled.length,
			Number(params.decodeRate)
		)
	);
	const green = 'var(--lm-local)',
		violet = 'var(--lm-weights)',
		blue = 'var(--lm-hub)';
	const rows = $derived([
		{ label: 'Startup', length: timing.startupMs, color: violet },
		{ label: '37 prompt IDs', length: timing.prefillMs, color: blue },
		{ label: '15 more passes', length: timing.decodeMs, color: green }
	]);
	const scale = $derived(850 / timing.total);
	const marker = $derived(55 + scale * timing.first);
</script>

<g>
	<Label x={480} y={57} text="Estimated time · 16 predictions" size={34} weight={670} />
	{#each rows as row, i (row.label)}
		{@const x = 175 + i * 305}
		{@const left = 55 + scale * rows.slice(0, i).reduce((s, r) => s + r.length, 0)}
		<Label {x} y={133} text={row.label} size={26} weight={630} color={row.color} />
		<Label
			{x}
			y={187}
			text={seconds(row.length)}
			tabular
			size={37}
			weight={670}
			color={row.color}
		/>
		<rect
			x={left}
			y="250"
			width={scale * row.length}
			height="74"
			fill={row.color}
			fill-opacity=".75"
		/>
	{/each}
	{#each Array(run.sampled.length - 1).keys() as i (i)}
		{@const x = marker + ((i + 1) * (905 - marker)) / (run.sampled.length - 1)}
		<path d="M{x} 250v74" stroke="var(--stage-bg)" stroke-width="2" />
		<circle cx={x} cy="338" r="4" fill={green} />
	{/each}
	{#if !reduced}
		<path d="M{55 + 850 * cycle(t, 5)} 243v88" stroke="var(--stage-ink)" stroke-width="4" />
	{/if}
	<path d="M{marker} 228V372L480 389" stroke="var(--stage-ink)" stroke-width="3" fill="none" />
	<circle cx={marker} cy="338" r="8" fill="var(--stage-ink)" />
	<Label x={480} y={439} text="First token appears" size={33} weight={660} />
	<Readout
		id="phases"
		label="Startup, prompt, then decode"
		value={rows.map((row) => seconds(row.length)).join(' · ')}
	/>
	<Ledger
		items={[
			{ label: 'Time to first token', value: seconds(timing.first), color: blue },
			{ label: 'After the first', value: seconds(timing.decodeMs), color: green },
			{ label: 'End to end', value: seconds(timing.total), color: violet }
		]}
	/>
</g>
