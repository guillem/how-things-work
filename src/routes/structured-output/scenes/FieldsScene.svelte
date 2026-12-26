<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label } from '#lib/draw/index.ts';
	import { blue, green, red, line } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import Paper from '#lib/local-assistant/Paper.svelte';
	import { assess, fieldTrial, stages } from '../model.ts';
	import Signal from '#lib/local-model/Signal.svelte';
	let { params, t, reduced }: StageProps = $props();
	const text = $derived(fieldTrial(params.fault));
	const passed = $derived(assess(text, 'M1').slice(0, 3));
	const manual = $derived(params.fault === 'cut' || params.fault === 'wrongType');
</script>

<g>
	<Paper
		y={17}
		height={257}
		title="Cache question"
		note={manual ? 'Manual edit' : 'Qwen reply'}
		{text}
		color={blue}
		compact={text.length > 90 ? text.slice(0, 78) + '…' : ''}
	/>
	{#each passed as ok, i (i)}
		{@const x = 166 + i * 314}
		{@const skip = i > 0 && !passed[i - 1]}
		{@const color = ok ? green : skip ? line : red}
		<circle
			cx={x}
			cy="373"
			r="52"
			stroke={color}
			fill={color}
			fill-opacity=".08"
			stroke-width="4"
		/>
		<Label
			{x}
			y={389}
			text={ok ? '✓' : skip ? '–' : '×'}
			size={49}
			color={skip ? undefined : color}
			weight={690}
		/>
		{#if i < 2}<Signal
				from={x + 68}
				to={x + 246}
				y={373}
				t={reduced || !ok ? 0 : t}
				color={ok ? green : line}
			/>{/if}
	{/each}
	<Ledger
		items={passed.map((ok, i) => ({
			label: stages[i],
			value: ok ? 'Pass' : i === 0 || passed[i - 1] ? 'Fail' : 'Skipped',
			color: ok ? green : i === 0 || passed[i - 1] ? red : undefined
		}))}
	/>
</g>
