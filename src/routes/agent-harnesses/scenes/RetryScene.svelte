<script lang="ts">
	import { Label, cycle } from '#lib/draw/index.ts';
	import type { StageProps } from '#lib/explainer/index.ts';
	import { green, red, orange, violet, blue, line } from '#lib/local-model/colors.ts';
	import Paper from '#lib/local-assistant/Paper.svelte';
	import { amount, example, followUp, edit, number } from '../model.ts';
	import { proposal } from '../workshop.ts';
	let { params, t, reduced }: StageProps = $props();
	const row = $derived(example(Number(params.slots)));
	const saved = $derived(edit(row, true));
	const passed = $derived(saved.passed === saved.tests.length);
	const next = $derived(followUp(row, Boolean(params.again)));
	const test = $derived(saved.tests.find((x) => x.slots === row.slots)!);
	const pulse = $derived(cycle(t, 5) < 0.5);
	const actions = $derived([
		{ title: 'First edit', values: saved.proposed },
		{ title: 'Retry', values: next ? proposal(next.reply.text) : null }
	]);
</script>

<g>
	<Paper
		y={18}
		height={156}
		title="Test runner"
		text={saved.message}
		color={passed ? green : red}
		compact={(passed ? 'PASS' : 'FAIL') + ' · ' + number(test.got) + ' MiB'}
		mark={pulse || reduced ? String(test.got) : ''}
	/>
	<Paper
		y={191}
		height={156}
		title="Qwen’s reply"
		text={saved.reply.text}
		compact={amount(saved.reply.text)}
		color={violet}
		mark={!pulse || reduced ? amount(saved.reply.text) : ''}
	/>
	{#each actions as action, i (action.title)}
		{@const x = 28 + i * 460}
		{@const values = action.values}
		<rect
			{x}
			y="373"
			width="444"
			height="121"
			fill={blue}
			fill-opacity={values ? 0.06 : 0}
			rx="14"
			stroke={values ? blue : line}
			stroke-width="2"
		/>
		<Label x={x + 222} y={414} size={29} text={action.title} weight={600} />
		<Label
			x={x + 222}
			y={467}
			size={34}
			mono={!!values}
			weight={670}
			color={values ? blue : undefined}
			text={values
				? '× ' + values.kib_per_slot + ' ÷ ' + values.kib_per_mib
				: passed
					? 'Not needed'
					: 'Not requested'}
		/>
	{/each}
	<Label
		x={480}
		y={558}
		size={33}
		weight={685}
		color={passed ? green : next ? orange : red}
		text={passed
			? 'All tests passed · stop'
			: next?.repeated
				? 'Same edit · stop before writing'
				: 'Tests still fail · check the file'}
	/>
</g>
