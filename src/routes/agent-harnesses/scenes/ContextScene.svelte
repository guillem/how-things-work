<script lang="ts">
	import { Label, cycle } from '#lib/draw/index.ts';
	import { Readout, type StageProps } from '#lib/explainer/index.ts';
	import { blue, green, violet, red, line } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import Paper from '#lib/local-assistant/Paper.svelte';
	import data from '../recordings.json' with { type: 'json' };
	import { example, first, instruction, number, original, type Harness } from '../model.ts';

	import { initial } from '../workshop.ts';

	let { params, t, reduced }: StageProps = $props();
	const row = $derived(example(Number(params.slots)));
	const mode = $derived(params.harness as Harness);
	const input = $derived(first(row, mode).input);
	const tool = $derived(mode === 'chat' ? undefined : data[mode].function);
	const parts = $derived([
		{ label: 'Always', value: 'Rules + question' },
		{ label: 'Tool', value: tool?.name },
		{ label: 'File', value: mode === 'editor' ? 'Code + failure' : undefined }
	]);
	const progress = $derived(reduced ? 1 : cycle(t, 5));
	const fileLines = original.file.split('\n');
	const failure = $derived(row.editor.context.split('\n').at(-1)!);
</script>

<g>
	<Label x={30} y={53} anchor="start" text="First input · 0–400 tokens" size={35} weight={670} />
	<Label x={928} y={53} anchor="end" text={number(row.slots) + ' slots'} size={31} />
	{#each parts as part, i (part.label)}
		{@const x = 28 + 306 * i}
		{@const on = !!part.value}
		<rect
			{x}
			y="85"
			width="292"
			height="120"
			rx="15"
			stroke={on ? blue : line}
			stroke-width="2.5"
			fill={blue}
			fill-opacity={on ? 0.07 : 0}
			stroke-dasharray={on ? undefined : '9 7'}
		/>
		<Label
			x={x + 146}
			y={127}
			text={part.label}
			size={28}
			weight={600}
			muted={!on}
			color={on ? blue : undefined}
		/>
		<Label
			x={x + 146}
			y={174}
			text={part.value ?? 'None'}
			size={i === 0 ? 29 : 31}
			weight={650}
			muted={!on}
		/>
	{/each}
	<!-- Same 0–400 token scale for every recording. -->
	<rect x="28" y="229" width="904" height="24" rx="6" fill={line} opacity=".45" />
	<rect x="28" y="229" width={(904 * input) / 400} height="24" rx="6" fill={violet} opacity=".76" />
	{#each [100, 200, 300] as n (n)}
		<path d="M{28 + (904 * n) / 400} 224v34" stroke="var(--stage-bg)" stroke-width="5" />
	{/each}
	{#if !reduced}
		<rect
			x={28 + ((904 * input) / 400 - 14) * progress}
			y="223"
			height="36"
			width="14"
			rx="5"
			fill={violet}
		/>
	{/if}
	{#if mode === 'editor'}
		<rect
			x="28"
			y="270"
			width="904"
			height="194"
			rx="14"
			fill={green}
			fill-opacity=".055"
			stroke={green}
			stroke-width="2"
		/>
		<Readout id="source" order={-1} label="cache.js" value={original.file} note={failure}>
			{#each fileLines as code, i (i)}
				<Label
					x={code.startsWith(' ') ? 77 : 49}
					y={301 + i * 29}
					mono
					text={code.trim()}
					size={24}
					anchor="start"
					color={i < 2 ? green : undefined}
					weight={i < 2 ? 640 : 500}
				/>
			{/each}
			<Label x={49} y={449} text={failure} size={23} weight={630} anchor="start" color={red} mono />
			{#snippet narrow()}
				<Label
					x={54}
					y={318}
					text="cache.js"
					size={35}
					mono
					weight={680}
					color={green}
					anchor="start"
				/>
				<Label
					x={54}
					y={377}
					text={'slots × ' + initial.kib_per_slot + ' ÷ ' + initial.kib_per_mib}
					mono
					size={39}
					anchor="start"
				/>
				{@const test = original.tests.find((test) => test.slots === row.slots)!}
				<Label
					x={54}
					y={438}
					text={'FAIL · ' + number(test.got) + ' vs ' + number(test.want) + ' MiB'}
					size={34}
					color={red}
					anchor="start"
					weight={640}
				/>
			{/snippet}
		</Readout>
	{:else}
		<Paper
			y={278}
			height={181}
			title={tool ? 'Tool description' : 'Shared instruction'}
			text={tool?.description ?? instruction}
			color={blue}
			compact={tool ? 'Calculate KV cache in MiB' : '22.5 KiB per slot · 1024 KiB per MiB'}
		/>
	{/if}
	<Ledger
		items={[
			{ label: 'First input', value: input + ' tokens', color: violet },
			{
				label: 'Compared with chat',
				value: '+' + (input - row.chat.input) + ' tokens',
				short: '+' + (input - row.chat.input) + ' vs chat'
			}
		]}
	/>
</g>
