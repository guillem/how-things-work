<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label } from '#lib/draw/index.ts';
	import { blue, green, violet, line } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { cycle } from '#lib/draw/index.ts';
	let { t, reduced, params, setParam }: StageProps = $props();
	const stops = [
		{
			id: 'learn',
			title: 'Understand it',
			action: 'Learn from examples',
			next: 'Fitting patterns',
			color: blue
		},
		{ id: 'run', title: 'Run it', action: 'Load a model file', next: 'Hugging Face', color: green },
		{
			id: 'change',
			title: 'Change replies',
			action: 'Compare prompts',
			next: 'Prompting',
			color: violet
		}
	];
	const selected = $derived(stops.find((s) => s.id === params.goal) ?? stops[0]);
</script>

<g>
	<Label x={480} y={54} text="Choose your next question" size={36} weight={690} />
	{#each stops as s, i (s.id)}
		{@const y = 97 + i * 119}
		{@const on = s === selected}
		<g
			class="choice"
			role="button"
			aria-label={s.title}
			aria-pressed={on}
			tabindex="0"
			onclick={() => setParam('goal', s.id)}
			onkeydown={(event) => {
				if (event.key === 'Enter' || event.key === ' ') {
					event.preventDefault();
					setParam('goal', s.id);
				}
			}}
		>
			<rect
				x="35"
				{y}
				width="890"
				height="100"
				rx="16"
				stroke={on ? s.color : line}
				stroke-width={on ? 5 : 2}
				fill={s.color}
				fill-opacity={on ? 0.11 : 0.026}
			/>
			<circle cx="92" cy={y + 50} r="23" stroke={s.color} fill="none" stroke-width="4" />
			{#if on}<circle cx="92" cy={y + 50} r="12" fill={s.color} />{/if}
			<Label
				x={143}
				y={y + 61}
				text={s.title}
				anchor="start"
				size={32}
				weight={650}
				color={s.color}
			/>
			<path
				d={'M400 ' + (y + 48) + 'h77'}
				stroke={s.color}
				stroke-width="5"
				stroke-dasharray="9 6"
				stroke-dashoffset={!reduced && on ? -cycle(t, 2) * 75 : 0}
			/>
			<path d={'M470 ' + (y + 36) + 'l14 12-14 12'} stroke={s.color} fill="none" stroke-width="4" />
			<Label x={519} y={y + 61} text={s.action} anchor="start" size={32} weight={on ? 660 : 510} />
		</g>
	{/each}
	<Ledger
		items={[
			{ label: 'Your goal', value: selected.title, color: selected.color },
			{ label: 'Try next', value: selected.next, color: selected.color }
		]}
	/>
</g>

<style>
	.choice {
		cursor: pointer;
	}
	.choice:hover rect,
	.choice:focus-visible rect {
		stroke-width: 6;
	}
	.choice:focus-visible {
		outline: 5px solid var(--stage-ink);
		outline-offset: 6px;
	}
</style>
