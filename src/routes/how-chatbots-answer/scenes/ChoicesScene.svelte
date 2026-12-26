<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label } from '#lib/draw/index.ts';
	import { green, blue, violet } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { cycle } from '#lib/draw/index.ts';
	import { nextCity } from '../story';
	let { params, t, reduced }: StageProps = $props();
	const q = $derived(nextCity(params.country));
</script>

<g>
	<Label x={480} y={56} text={q.prefix + ' …'} size={40} weight={680} />
	<Label x={480} y={120} text="Three leading guesses · out of 100" size={30} muted />
	{#each q.choices as c, i (c.name)}
		{@const col = i === 0 ? green : i === 1 ? blue : violet}
		{@const y = 163 + 96 * i}
		<Label
			x={56}
			y={y + 43}
			text={c.name}
			size={35}
			weight={i === 0 ? 700 : 550}
			color={col}
			anchor="start"
		/>
		{#each Array.from({ length: 20 }, (_, n) => n) as j (j)}
			<rect x={273 + j * 26} {y} width="22" height="56" rx="5" fill={col} opacity=".1" />
			<rect
				x={273 + j * 26}
				{y}
				width={22 * Math.max(0, Math.min(1, c.chance * 20 - j))}
				height="56"
				rx="5"
				fill={col}
				opacity={reduced || i !== 0
					? 0.86
					: 0.72 + 0.25 * Math.cos(2 * Math.PI * cycle(t, 2.6, -j / 20))}
			/>
		{/each}
		<Label
			x={907}
			y={y + 43}
			text={String(Math.round(100 * c.chance))}
			size={40}
			weight={660}
			color={col}
			anchor="end"
		/>
	{/each}
	<Ledger
		items={[
			{ label: 'Piece chosen', value: q.choices[0].name, color: green },
			{
				label: 'Biggest share',
				value: 'About ' + Math.round(q.choices[0].chance * 100) + ' in 100',
				color: blue
			}
		]}
	/>
</g>
