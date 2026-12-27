<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label } from '#lib/draw/index.ts';
	import { blue, green, red, violet, orange } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import Paper from '#lib/local-assistant/Paper.svelte';
	import ReplyPaper from '#lib/local-assistant/ReplyPaper.svelte';
	import { cycle } from '#lib/draw/index.ts';
	import {
		items,
		checks,
		checkName,
		stopReason,
		choice,
		type Measure
	} from '#lib/local-assistant/routing.ts';
	import { trial } from '../model.ts';
	let { params, step, t, reduced }: StageProps = $props();
	const demo = $derived(step.id === 'job');
	const index = $derived(demo ? 0 : Number(params.case));
	const item = $derived(items[index]);
	const reply = $derived(trial(index, demo ? params.prompt : params.style));
	// Keep the disputed claim visible on a phone. The full recording also
	// appears verbatim in the readouts.
	const excerpt = $derived(
		demo && params.prompt === 'bare' ? reply.text.split(',')[0] : reply.text.slice(0, 55)
	);
	const score = $derived(checks(reply, item.label));
	const metrics: Measure[] = ['route', 'format', 'exact'];
	const tints = [blue, violet, green];
	const counts = $derived([
		item.bare.input,
		item.instruction.input - item.bare.input,
		item.examples.input - item.instruction.input
	]);
</script>

<g>
	<Paper
		y={14}
		height={155}
		title={demo ? 'Reader' : 'Test ' + index}
		note={'Wanted · ' + item.label}
		text={item.question}
		color={blue}
	/>
	<ReplyPaper
		y={187}
		height={211}
		title={demo && params.prompt !== 'examples'
			? 'Recorded reply · unverified claim'
			: 'Recorded reply'}
		{t}
		{reduced}
		verdict={reply.ended ? stopReason(reply) : ''}
		{reply}
		compact={reply.text.length > 71 ? excerpt + '…' : ''}
		color={violet}
	/>
	{#if demo}
		<rect x="34" y="426" height="22" width="892" rx="8" fill={blue} fill-opacity=".08" />
		{#each counts as count, i (i)}
			{@const x = 34 + (892 * counts.slice(0, i).reduce((a, b) => a + b, 0)) / item.examples.input}
			{#if i === 0 || (i === 1 && params.prompt !== 'bare') || params.prompt === 'examples'}
				<rect
					{x}
					y="426"
					height="22"
					width={(892 * count) / item.examples.input - 2}
					rx="6"
					fill={tints[i]}
				/>
			{/if}
		{/each}
		{#if !reduced}
			<circle
				cx={34 + ((892 * reply.input) / item.examples.input) * cycle(t, 3)}
				cy="437"
				r="6"
				fill="var(--surface)"
			/>
		{/if}
		<Ledger
			items={[
				{ label: 'Input tokens', value: String(reply.input), color: blue },
				{ label: 'New tokens', value: String(reply.chosen), color: violet },
				{
					label: 'First label',
					value: choice(reply) ?? 'None',
					color: score.route ? green : orange
				}
			]}
		/>
	{:else}
		<Label
			x={480}
			y={450}
			text={choice(reply) ? 'Chosen · ' + choice(reply) : 'No recognised label'}
			size={31}
			weight={630}
			color={score.route ? green : red}
		/>
		<Ledger
			items={metrics.map((k) => ({
				label: checkName[k],
				value: score[k] ? 'Pass' : 'Fail',
				short:
					k === 'route'
						? score[k]
							? 'Lesson ✓'
							: 'Lesson ×'
						: k === 'format'
							? score[k]
								? 'Format ✓'
								: 'Format ×'
							: score[k]
								? 'Exact ✓'
								: 'Exact ×',
				color: score[k] ? green : red
			}))}
		/>
	{/if}
</g>
