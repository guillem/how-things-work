<script lang="ts">
	import { Label, cycle } from '#lib/draw/index.ts';
	import { Readout, type StageProps } from '#lib/explainer/index.ts';
	import { blue, violet, green, orange, red, line } from '#lib/local-model/colors.ts';
	import Signal from '#lib/local-model/Signal.svelte';
	import Paper from '#lib/local-assistant/Paper.svelte';
	import { compare, example, names, number } from '../model.ts';

	let { params, t, reduced }: StageProps = $props();
	const row = $derived(example(Number(params.slots)));
	const modes = ['chat', 'calculator', 'editor'] as const;
	const colors = [violet, blue, orange];
	const lanes = $derived(modes.map((mode) => compare(row, mode)));
	const active = $derived(reduced ? -1 : Math.floor(cycle(t, 6) * 3));
</script>

<g>
	{#if !params.full}
		<Paper
			title="Same question"
			note="Qwen2.5 · 0.5B"
			y={18}
			height={156}
			color={blue}
			text={row.question}
			compact={'Fix cache.js · ' + number(row.slots) + ' slots'}
			mark={String(row.slots)}
		/>
		<Label x={51} y={225} text="Harness" size={30} anchor="start" weight={670} />
		<Label x={484} y={225} text="Reply" size={30} weight={670} />
		<Label x={789} y={225} text="File output" size={30} weight={670} />
	{/if}
	{#each modes as mode, i (mode)}
		{@const item = lanes[i]}
		{@const color = colors[i]}
		{@const y = 290 + i * 115}
		{@const verdict = item.result.pass ? 'Pass' : 'Fail'}
		{@const file = number(item.result.got) + ' MiB'}
		{@const note =
			(item.changed ? 'Edited file' : 'Original file') + ' · ' + file + ' · ' + verdict}
		{#if params.full}
			<Paper
				y={18 + i * 192}
				height={178}
				title={names[mode]}
				{note}
				{color}
				text={item.answer.text}
				compact={item.amount}
				mark={active === i || reduced ? item.amount.split(' ')[0] : ''}
			/>
		{:else}
			<rect
				x="28"
				y={y - 47}
				width="904"
				height="98"
				rx="17"
				stroke={active === i ? color : line}
				fill={color}
				fill-opacity={active === i ? 0.09 : 0.028}
				stroke-width={active === i ? 3 : 1.6}
			/>
			<g
				transform="translate(69 {y})"
				fill="none"
				stroke={color}
				stroke-width="4"
				stroke-linecap="round"
				stroke-linejoin="round"
			>
				{#if mode === 'chat'}
					<path d="M-25 -18h50v32H1l-14 12V14h-12zM-12 -6h24M-12 3h13" />
				{:else if mode === 'calculator'}
					<rect x="-21" y="-25" width="42" height="52" rx="6" />
					<path d="M-10 -12h20M-10 2h2m8 0h2m8 0h1m-21 11h2m8 0h2m8 0h1" />
				{:else}
					<path d="M-13 -13l-13 13 13 13M13 -13l13 13-13 13M6 -24l-12 48" />
				{/if}
			</g>
			<Label x={111} y={y + 11} text={names[mode]} size={33} anchor="start" weight={650} {color} />
			<Signal from={293} to={349} {y} {t} {color} moving={active === i} />
			<Label
				x={484}
				y={item.amount.includes('per slot') ? y - 7 : y + 12}
				text={item.amount.replace(' per slot', '')}
				size={37}
				weight={660}
				tabular
			/>
			{#if item.amount.includes('per slot')}
				<Label x={484} y={y + 35} text="per slot" size={29} color={red} weight={620} />
			{/if}
			<path d="M633 {y - 32}v64" stroke={line} stroke-width="2" />
			<Label x={789} y={y - 2} text={file} size={34} weight={675} tabular />
			<Label
				x={789}
				y={y + 34}
				text={(item.changed ? 'Edited' : 'Original') + ' · ' + verdict}
				size={28}
				weight={620}
				color={item.result.pass ? green : red}
			/>
			<Readout id={mode} order={i + 1} label={names[mode]} value={item.amount} {note} />
		{/if}
	{/each}
</g>
