<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label } from '#lib/draw/index.ts';
	import { blue, green, violet } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import Paper from '#lib/local-assistant/Paper.svelte';
	import { rows } from '../model.ts';
	import Chip from '#lib/local-model/Chip.svelte';
	import Signal from '#lib/local-model/Signal.svelte';
	let { params, t }: StageProps = $props();
	const row = $derived(rows[Number(params.example) - 1]);
</script>

<g>
	<Paper title="Your question" y={18} height={160} text={row.question} color={blue} />
	<Chip x={158} y={324} {t} name="Qwen" color={violet} scale={1.22} />
	<Signal from={294} to={650} y={319} {t} color={blue} />
	<Label x={474} y={282} text="Tool request" size={38} weight={650} color={blue} />
	<Label x={474} y={381} text="Text only" size={30} />
	<rect
		x="675"
		y="221"
		width="247"
		height="206"
		fill={green}
		fill-opacity=".08"
		stroke={green}
		stroke-width="3"
		rx="21"
	/>
	<path d="M675 262H922" stroke={green} stroke-width="3" />
	{#each [702, 725, 748] as x (x)}<circle cx={x} cy="242" r="6" fill={green} />{/each}
	<Label x={799} y={334} text="App" size={45} color={green} weight={690} />
	<Label x={799} y={387} text="Received" size={32} />
	<Ledger
		items={[
			{ label: 'Slots requested', value: row.slots!.toLocaleString('en-US'), color: blue },
			{ label: 'Input tokens', value: String(row.call.input), color: violet },
			{ label: 'Tool runs', value: '0', color: green }
		]}
	/>
</g>
