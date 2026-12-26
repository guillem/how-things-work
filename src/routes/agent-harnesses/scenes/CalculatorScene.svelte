<script lang="ts">
	import { Label, cycle } from '#lib/draw/index.ts';
	import { Readout, type StageProps } from '#lib/explainer/index.ts';
	import { blue, green, violet, red } from '#lib/local-model/colors.ts';
	import Signal from '#lib/local-model/Signal.svelte';
	import Paper from '#lib/local-assistant/Paper.svelte';
	import { example, number, amount } from '../model.ts';
	import { initial, check } from '../workshop.ts';
	import { calculate } from '../../tool-calling/tool.ts';
	let { params, t, reduced }: StageProps = $props();
	const row = $derived(example(Number(params.slots)));
	const result = $derived(calculate(row.calculator.request.text, row.slots));
	const active = $derived(reduced ? -1 : Math.floor(cycle(t, 6) * 3));
</script>

<g>
	<Paper
		y={18}
		height={144}
		title="Chat only"
		note="Qwen"
		text={row.chat.text}
		color={red}
		mark="135M"
	/>
	{#if 'MiB' in result}
		{#each ['Qwen asks', 'Calculator', 'Qwen sees'] as label, i (label)}
			{@const x = 149 + i * 331}
			{@const color = i === 1 ? green : blue}
			<rect
				x={x - 121}
				y="200"
				width="242"
				height="136"
				rx="18"
				stroke={color}
				fill={color}
				fill-opacity={active === i ? 0.13 : 0.04}
				stroke-width={active === i ? 4 : 2}
			/>
			<Label {x} y={248} text={label} size={31} weight={630} {color} />
			<Label
				{x}
				y={300}
				text={i === 0
					? number(result.slots) + ' slots'
					: i === 1
						? 'cache_size'
						: result.MiB + ' MiB'}
				size={34}
				weight={670}
				mono={i === 1}
			/>
			{#if i < 2}
				<Signal from={x + 130} to={x + 201} y={269} {t} moving={!reduced} {color} period={3} />
			{/if}
		{/each}
		<Readout id="result" order={-700} label="Calculator" value={row.calculator.message} />
	{/if}
	<Paper
		y={369}
		height={153}
		title="With calculator"
		note="Qwen"
		text={row.calculator.reply.text}
		compact={amount(row.calculator.reply.text)}
		color={violet}
		mark={amount(row.calculator.reply.text)}
	/>
	<Label
		x={480}
		y={570}
		text={'File unchanged · ' + number(check(initial, row.slots).got) + ' MiB'}
		size={32}
		weight={650}
	/>
</g>
