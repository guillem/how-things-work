<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label } from '#lib/draw/index.ts';
	import { blue, violet, green, line } from '#lib/local-model/colors.ts';
	import Paper from '#lib/local-assistant/Paper.svelte';
	import { cycle } from '#lib/draw/index.ts';
	import { training } from '../model.ts';
	import { reference } from '#lib/local-assistant/routing.ts';
	let { params, t, reduced }: StageProps = $props();
	const row = $derived(training[Number(params.pair) - 1]);
	const turns = $derived(Number(params.turns));
</script>

<g>
	<Label x={480} y={48} text="One practice conversation" size={37} weight={680} />
	{#each [{ title: '1 · System', note: 'Task summary', text: 'Choose a lesson and give a short tip.', color: blue }, { title: '2 · Reader', note: 'Question', text: row.question, color: violet }, { title: '3 · Assistant', note: 'Answer to learn', text: reference(row.label), color: green }] as role, i (role.title)}
		{@const y = 75 + 177 * i}
		{#if turns > i}
			<Paper
				{y}
				height={150}
				title={role.title}
				note={role.note}
				text={role.text}
				color={role.color}
			/>
		{:else}
			<rect
				x="28"
				{y}
				height="150"
				width="904"
				fill="none"
				stroke={line}
				stroke-width="3"
				rx="18"
				stroke-dasharray="14 8"
			/>
			<Label x={480} y={y + 11 + 75} text={role.note + ' goes here'} size={31} />
		{/if}
		{#if i > 0}<path
				d="M480 {y - 26}v26"
				stroke-width="5"
				stroke={turns > i ? role.color : line}
				stroke-dasharray="7 5"
				stroke-dashoffset={reduced || turns <= i ? 0 : -cycle(t, 2) * 60}
			/>{/if}
	{/each}
</g>
