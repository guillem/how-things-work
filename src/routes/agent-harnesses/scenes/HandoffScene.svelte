<script lang="ts">
	import { Label } from '#lib/draw/index.ts';
	import type { StageProps } from '#lib/explainer/index.ts';
	import { blue, violet, green, red } from '#lib/local-model/colors.ts';
	import Paper from '#lib/local-assistant/Paper.svelte';
	import Signal from '#lib/local-model/Signal.svelte';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { example, handoff, amount } from '../model.ts';

	let { params, t, reduced }: StageProps = $props();
	const row = $derived(example(Number(params.slots)));
	const mode = $derived(String(params.note));
	const hand = $derived(handoff(row, mode));
	const message = $derived(
		mode === 'log' ? 'Test log' : mode === 'both' ? 'Answer and test log' : 'Answer only'
	);
	const result = $derived(hand.passed ? 'PASS' : 'FAIL');
	const preview = $derived(
		[
			mode !== 'log' ? amount(row.editor.reply.text) : '',
			mode !== 'answer' ? 'Test log · ' + result : ''
		]
			.filter(Boolean)
			.join(' / ')
	);
</script>

<g>
	<Paper
		title={message}
		y={18}
		height={198}
		color={blue}
		note="Saved note"
		text={hand.note}
		compact={preview}
	/>
	<Label
		x={60}
		y={278}
		anchor="start"
		text={hand.reply.input + ' input tokens'}
		color={blue}
		size={32}
		tabular
		weight={650}
	/>
	<Signal from={367} to={582} y={267} {t} moving={!reduced} color={violet} />
	<Label
		x={908}
		y={278}
		anchor="end"
		text="Fresh Qwen call"
		color={violet}
		size={32}
		weight={655}
	/>
	<Paper
		title="Reviewer’s reply"
		y={313}
		height={145}
		color={violet}
		text={hand.reply.text}
		compact={hand.reply.text.split(':')[0]}
	/>
	<Ledger
		items={[
			{
				label: 'Measured test result',
				value: result,
				short: 'Tests ' + result,
				color: hand.passed ? green : red
			},
			{
				label: 'Review vs tests',
				value: hand.agrees ? 'Agrees' : 'Disagrees',
				color: hand.agrees ? green : red
			}
		]}
	/>
</g>
