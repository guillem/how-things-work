<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label } from '#lib/draw/index.ts';
	import { blue, green, orange, violet, line } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { adapterBytes, loadFiles } from '../model.ts';
	import { number, original, originalWeights } from '#lib/local-model/smol.ts';
	import { cycle } from '#lib/draw/index.ts';
	let { params, t, reduced }: StageProps = $props();
	const files = $derived(loadFiles(params.base));
	const color = $derived(files.matched ? green : orange);
</script>

<g>
	<Label x={480} y={49} text="What needs to be loaded?" size={36} weight={680} />
	{#each [{ title: 'Base weights', note: !files.present ? 'Missing' : files.matched ? original.revision.slice(0, 12) : 'Unverified', desc: !files.present ? 'No base' : files.matched ? number(originalWeights) + ' B' : 'Different revision', color: files.matched ? blue : orange }, { title: 'Adapter', note: '120 small tables', desc: number(adapterBytes) + ' B', color: violet }] as f, i (f.title)}
		{@const x = 53 + i * 470}
		<path
			d="M{x} 92h331l53 53v157h-384Z"
			stroke={f.color}
			stroke-width="3"
			stroke-dasharray={i === 0 && !files.present ? '12 8' : undefined}
			stroke-dashoffset={i === 0 && !files.present && !reduced ? -cycle(t, 3) * 80 : 0}
			fill={f.color}
			fill-opacity=".08"
		/>
		<path d="M{x + 331} 92v53h53" fill="none" stroke={f.color} stroke-width="3" />
		<Label x={x + 192} y={163} text={f.title} size={34} weight={670} color={f.color} />
		<Label x={x + 192} y={217} text={f.desc} size={29} tabular />
		<Label x={x + 192} y={267} text={f.note} size={27} mono color={f.color} />
		{#if !i && files.present && !files.matched}
			<path
				d="M{x + 104} 278h176"
				stroke={orange}
				stroke-width="4"
				stroke-dasharray="10 6"
				stroke-dashoffset={reduced ? 0 : -cycle(t, 3) * 64}
			/>
		{/if}
		<path
			d="M{x + 192} 302V354H480V383"
			stroke-width="4"
			stroke={files.matched ? f.color : line}
			fill="none"
			stroke-dasharray="9 6"
			stroke-dashoffset={!files.matched || reduced ? 0 : -cycle(t, 2) * 120}
		/>
	{/each}
	<Label x={480} y={432} text={files.verdict} size={37} {color} weight={660} />
	<Ledger
		items={[
			{ label: 'Adapter', value: (adapterBytes / 1e6).toFixed(2) + ' MB', color: violet },
			{ label: 'Verified weight files', value: (files.needed / 1e6).toFixed(2) + ' MB', color }
		]}
	/>
</g>
