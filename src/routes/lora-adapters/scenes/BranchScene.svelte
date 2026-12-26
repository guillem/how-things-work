<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label } from '#lib/draw/index.ts';
	import { blue, green, violet, line } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import Signal from '#lib/local-model/Signal.svelte';
	import { entry, signed } from '../model.ts';
	let { params, t, reduced }: StageProps = $props();
	const sample = entry('query', 1);
	const on = $derived(Boolean(params.learned));
	const change = $derived(on ? sample.delta : 0);
</script>

<g>
	<Label x={480} y={54} text="One input · two routes to the output" size={36} weight={680} />
	<path
		d="M75 254V153H220M75 254V347H220M720 153H855V345H720"
		stroke={line}
		stroke-width="5"
		fill="none"
		stroke-linejoin="round"
	/>
	<circle cx="75" cy="254" r="39" fill="var(--surface)" stroke={blue} stroke-width="4" /><Label
		x={75}
		y={266}
		text="1"
		size={35}
		color={blue}
		weight={700}
	/>
	<Signal from={91} to={197} y={153} t={reduced ? 1 : t} color={blue} />
	<Signal from={91} to={197} y={347} t={reduced ? 1 : t} color={green} />
	<rect
		x="213"
		y="98"
		width="512"
		height="110"
		rx="18"
		stroke={blue}
		stroke-width="3"
		fill={blue}
		fill-opacity=".08"
	/>
	<Label x={469} y={141} text="Original weight · frozen" size={31} weight={660} color={blue} />
	<Label x={469} y={185} text={sample.w.toFixed(6)} size={33} tabular />
	<Label
		x={470}
		y={275}
		text={on ? 'Trained correction' : 'B starts at zero'}
		size={31}
		weight={630}
		color={green}
	/>
	{#each ['A', on ? 'B' : 'B = 0', '× 2'] as word, i (i)}
		{@const x = 213 + i * 194}
		<rect
			{x}
			y="298"
			width="124"
			height="98"
			rx="16"
			stroke={i === 2 ? violet : green}
			fill={i === 2 ? violet : green}
			fill-opacity=".1"
			stroke-width="3"
		/>
		<Label x={x + 62} y={358} text={word} size={33} weight={670} color={i === 2 ? violet : green} />
		{#if i < 2}<Signal from={x + 131} to={x + 185} y={347} t={reduced ? 1 : t} color={green} />{/if}
	{/each}
	<Signal from={733} to={841} y={153} t={reduced ? 1 : t} color={blue} />
	<Signal from={733} to={841} y={345} t={reduced ? 1 : t} color={green} />
	<circle cx="855" cy="254" r="44" stroke={violet} fill="var(--surface)" stroke-width="4" />
	<Label x={855} y={270} text="+" color={violet} weight={680} size={48} />
	<Label
		x={467}
		y={448}
		text={on ? 'Only A and B have learned' : 'No change to the result'}
		size={31}
		weight={590}
	/>
	<Ledger
		items={[
			{ label: 'Frozen', value: sample.w.toFixed(6), color: blue },
			{ label: 'Correction', value: signed(change, 6), color: green },
			{ label: 'Combined', value: (sample.w + change).toFixed(6), color: violet }
		]}
	/>
</g>
