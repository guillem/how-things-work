<script lang="ts">
	import { Label, cycle } from '#lib/draw/index.ts';
	import type { StageProps } from '#lib/explainer/index.ts';
	import { line, blue, violet, orange, green, red } from '#lib/local-model/colors.ts';
	import Paper from '#lib/local-assistant/Paper.svelte';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { example, trace, compare, names, number, type Harness } from '../model.ts';
	let { params, t, reduced }: StageProps = $props();
	const row = $derived(example(Number(params.slots)));
	const mode = $derived(params.harness as Harness);
	const events = $derived(trace(row, mode));
	const at = $derived(Math.min(events.length, Number(params.event)) - 1);
	const entry = $derived(events[at]);
	const outcome = $derived(compare(row, mode));
	const pitch = $derived(904 / events.length);
	const hues = [blue, violet, orange, violet];
	const compact = $derived(
		at === 0
			? 'Fix cache.js · ' + number(row.slots) + ' slots'
			: at === events.length - 1
				? outcome.amount
				: at === 1
					? mode === 'editor'
						? 'edit_constants(…)'
						: 'cache_size(' + row.slots + ')'
					: mode === 'editor'
						? (outcome.result.pass ? 'Tests passed' : 'Tests failed') +
							' · ' +
							number(outcome.result.got) +
							' MiB'
						: entry.text
	);
	const u = $derived(cycle(t, 3.8));
</script>

<g>
	<Label
		x={32}
		y={58}
		text={names[mode] + ' · ' + number(row.slots) + ' slots'}
		size={34}
		anchor="start"
		weight={650}
	/>
	<Label
		x={925}
		y={58}
		text={'Message ' + (at + 1) + ' of ' + events.length}
		size={30}
		anchor="end"
	/>
	<path d="M{28 + pitch / 2} 123H{932 - pitch / 2}" stroke={line} stroke-width="5" />
	{#each events as event, i (i)}
		{@const x = 28 + (i + 0.5) * pitch}
		{#if i === at}
			<circle
				cx={x}
				cy="123"
				r={reduced ? 37 : 33 + 10 * u}
				fill="none"
				stroke={hues[i]}
				opacity={reduced ? 0.5 : 1 - u}
				stroke-width="4"
			/>
		{/if}
		<circle
			cx={x}
			cy="123"
			r="26"
			fill="var(--stage-bg)"
			stroke={hues[i]}
			stroke-width={i === at ? 5 : 2}
		/>
		<Label
			{x}
			y={133}
			text={String(i + 1)}
			size={29}
			color={hues[i]}
			weight={i === at ? 750 : 540}
		/>
		<Label
			{x}
			y={194}
			text={event.from}
			size={30}
			weight={at === i ? 680 : 520}
			color={at === i ? hues[i] : undefined}
		/>
	{/each}
	<Paper
		y={224}
		height={234}
		title={entry.from}
		note={entry.note}
		color={hues[at]}
		text={entry.text}
		{compact}
	/>
	<Ledger
		items={[
			{
				label: 'Final reply',
				value: outcome.amount,
				short: outcome.amount.replace(' MiB per slot', ' per slot'),
				color: violet
			},
			{
				label: 'Final file · ' + (outcome.changed ? 'edited' : 'original'),
				value: number(outcome.result.got) + ' MiB · ' + (outcome.result.pass ? 'pass' : 'fail'),
				short: 'File ' + number(outcome.result.got) + ' MiB',
				color: outcome.result.pass ? green : red
			}
		]}
	/>
</g>
