<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label } from '#lib/draw/index.ts';
	import { green, blue, violet, orange } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import Paper from '#lib/local-assistant/Paper.svelte';
	import { replay } from '../model.ts';
	import { choice, stopReason } from '#lib/local-assistant/routing.ts';
	import { cycle } from '#lib/draw/index.ts';
	let { params, t, reduced }: StageProps = $props();
	const index = $derived(Number(params.case));
	const on = $derived(Boolean(params.enabled));
	const r = $derived(replay(index, on));
	const found = $derived(choice(r.reply));
</script>

<g>
	<Paper
		y={14}
		height={143}
		title={index ? 'Test ' + index : 'Demo'}
		note={r.reply.input + ' input tokens'}
		text={r.question}
		color={blue}
	/>
	<path
		d="M53 210H260M695 210H906"
		stroke={on ? green : blue}
		stroke-width="5"
		stroke-dasharray="10 5"
		stroke-dashoffset={reduced ? 0 : -cycle(t, 2) * 90}
	/>
	<Label
		x={480}
		y={222}
		text={on ? 'Base + adapter' : 'Base only'}
		color={on ? green : blue}
		size={35}
		weight={680}
	/>
	<Paper
		y={260}
		height={204}
		title="Recorded reply"
		note={stopReason(r.reply)}
		text={r.reply.text}
		compact={r.reply.text.length > 71 ? r.reply.text.slice(0, 55) + '…' : ''}
		color={violet}
	/>
	<Ledger
		items={[
			{ label: 'Multiplier', value: on ? '2' : '0', color: on ? green : blue },
			{ label: 'Expected', value: r.expected, color: blue },
			{ label: 'Chosen', value: found ?? 'None', color: found === r.expected ? green : orange }
		]}
	/>
</g>
