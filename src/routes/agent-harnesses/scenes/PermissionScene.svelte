<script lang="ts">
	import { Label, cycle } from '#lib/draw/index.ts';
	import type { StageProps } from '#lib/explainer/index.ts';
	import { blue, green, violet, orange, line } from '#lib/local-model/colors.ts';
	import Paper from '#lib/local-assistant/Paper.svelte';
	import { amount, edit, example } from '../model.ts';
	import { initial } from '../workshop.ts';
	let { params, t, reduced }: StageProps = $props();
	const row = $derived(example(Number(params.slots)));
	const allow = $derived(Boolean(params.allow));
	const state = $derived(edit(row, allow));
	const color = $derived(allow ? green : orange);
	const fields = ['kib_per_slot', 'kib_per_mib'] as const;
	const u = $derived(cycle(t, 3.8));
</script>

<g>
	<Label
		x={28}
		y={54}
		text="edit_constants"
		mono
		size={34}
		weight={670}
		color={violet}
		anchor="start"
	/>
	<Label x={932} y={54} text="cache.js" mono size={35} weight={670} anchor="end" />
	<path d="M28 80H932" stroke={line} stroke-width="2" />
	<Label x={35} y={133} text="Constant" anchor="start" size={29} weight={650} />
	<Label x={318} y={133} text="Before" size={29} weight={650} />
	<Label x={503} y={133} text="Request" size={29} weight={650} color={violet} />
	<Label x={836} y={133} text="Saved" size={29} weight={650} color={blue} />
	{#each fields as key, i (key)}
		{@const y = 205 + 98 * i}
		<rect x="28" y={y - 40} width="904" height="82" rx="13" fill={line} opacity=".2" />
		<Label
			x={38}
			y={y + 11}
			text={i === 0 ? 'KiB / slot' : 'KiB / MiB'}
			weight={600}
			anchor="start"
			size={33}
		/>
		<Label x={318} y={y + 12} text={String(initial[key])} tabular size={37} />
		<Label
			x={503}
			y={y + 12}
			text={String(state.proposed[key])}
			tabular
			size={37}
			weight={680}
			color={violet}
		/>
		<path
			d="M577 {y}h166l-12-10m12 10l-12 10"
			stroke={allow ? green : line}
			fill="none"
			stroke-width="3"
		/>
		{#if !reduced}
			<circle
				cx={580 + (allow ? 159 : 57) * u}
				cy={y}
				r="9"
				fill={color}
				opacity={Math.min(1, 8 * u, 8 * (1 - u))}
			/>
		{/if}
		<Label
			x={836}
			y={y + 12}
			text={String(state.saved[key])}
			tabular
			size={37}
			weight={680}
			color={blue}
		/>
	{/each}
	<g
		transform="translate(662 121)"
		fill="none"
		stroke={color}
		stroke-width="6"
		stroke-linecap="round"
	>
		<rect x="-18" y="-8" width="36" height="29" rx="6" />
		<path d={allow ? 'M-10 -10v-9a11 11 0 0 1 22 0' : 'M-10 -10v-9a11 11 0 0 1 22 0v9'} />
		{#if !allow}
			<path d="M0 53v164" stroke-dasharray="9 10" />
		{/if}
	</g>
	<Label
		x={480}
		y={397}
		size={35}
		weight={650}
		{color}
		text={allow ? 'Write allowed · file tested' : 'Write denied · file unchanged'}
	/>
	<Paper
		y={425}
		height={156}
		title="Qwen after the decision"
		color={blue}
		note={state.reply.input + ' input tokens'}
		text={state.reply.text}
		compact={allow ? 'Reports ' + amount(state.reply.text) : 'The file is unchanged.'}
	/>
</g>
