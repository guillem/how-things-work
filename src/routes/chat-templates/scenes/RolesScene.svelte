<script lang="ts">
	import { Label, cycle } from '#lib/draw/index.ts';
	import { Readout, type StageProps } from '#lib/explainer/index.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { example, showPiece, text } from '#lib/local-model/replay.ts';
	import { assemble, cue, roleCost } from '../messages';
	let { step, params, t, reduced }: StageProps = $props();
	const country = $derived(String(params.country));
	const brief = $derived(step.id === 'roles' && params.instruction === 'brief');
	const plan = $derived(assemble(country, brief));
	const counts = $derived(roleCost(country, brief));
	const item = $derived(example(country));
	const record = $derived(params.cue ? item.chat : item.noCue);
	const first = $derived(record.sampled.slice(0, 4));
	const tail = $derived(record.prompt.slice(-4));
	const violet = 'var(--lm-weights)',
		blue = 'var(--lm-hub)',
		green = 'var(--lm-local)',
		orange = 'var(--lm-token)';
	const line = (value: string) => value.replaceAll('\n', '↵');
	const roles = $derived([
		{
			title: 'System',
			color: violet,
			top: 32,
			lines: [
				'<|im_start|>system↵',
				...(brief
					? [plan.instruction + '<|im_end|>↵']
					: [
							plan.instruction.split(', ')[0] + ',',
							plan.instruction.split(', ')[1] + '<|im_end|>↵'
						])
			]
		},
		{
			title: 'User',
			color: blue,
			top: 213,
			lines: ['<|im_start|>user↵', plan.question + '<|im_end|>↵']
		},
		{ title: 'Cue', color: green, top: 359, lines: [line(cue)] }
	]);
</script>

<g>
	{#if step.id === 'roles'}
		{#each roles as row, i (row.title)}
			{@const height = [161, 126, 87][i]}
			<rect
				x="31"
				y={row.top}
				width="898"
				{height}
				rx="17"
				fill={row.color}
				fill-opacity=".06"
				stroke={row.color}
				stroke-width="2.5"
			/>
			<Label
				x={104}
				y={row.top + height / 2 + 9}
				color={row.color}
				text={row.title}
				size={27}
				weight={670}
			/>
			<path
				d="M183 {row.top + 14}v{height - 28}"
				stroke={row.color}
				stroke-width="2.5"
				opacity=".56"
			/>
			{#each row.lines as phrase, j (j)}
				<Label
					x={208}
					y={row.top + height / 2 + 9 + 43 * (j - (row.lines.length - 1) / 2)}
					text={phrase}
					anchor="start"
					mono
					size={24}
					weight={j === 0 ? 620 : 500}
					color={j === 0 ? row.color : undefined}
					halo={false}
				/>
			{/each}
			{#if !reduced && Math.floor(cycle(t, 4.2) * 3) === i}
				<circle cx="183" cy={row.top + 14 + (height - 28) * cycle(t, 1.4)} r="7" fill={row.color} />
			{/if}
		{/each}
		<Readout id="system" label="System message" value={plan.instruction} />
		<Readout id="user" label="User message" value={plan.question} />
		<Ledger
			items={[
				{ label: 'Question alone', value: counts.user + ' tokens', color: blue },
				{ label: 'Everything else', value: counts.other + ' tokens', color: violet },
				{ label: 'Formatted input', value: counts.all + ' tokens', color: green }
			]}
		/>
	{:else}
		{#each [tail, first] as ids, row (row)}
			{@const color = row ? green : blue}
			{@const y = 53 + row * 217}
			<Label
				x={480}
				{y}
				text={row ? 'First four predictions' : 'Last four input tokens'}
				size={31}
				weight={660}
				{color}
			/>
			{#each ids as id, i (i)}
				{@const x = 150 + i * 220}
				{@const word = showPiece(id)}
				<rect
					x={x - 103}
					y={y + 23}
					width="206"
					height="111"
					rx="12"
					stroke={color}
					stroke-width="2.5"
					fill={color}
					fill-opacity=".07"
				/>
				<Label
					{x}
					y={y + 70}
					text={word}
					size={Math.min(30, 294 / word.length)}
					weight={650}
					{color}
					mono
				/>
				<Label {x} y={y + 113} text={'ID ' + id} size={23} tabular />
				{#if !reduced && Math.floor(cycle(t, 4) * 8) === i + row * 4}
					<path
						d="M{x - 82} {y + 134}h164"
						stroke={orange}
						stroke-width="6"
						stroke-linecap="round"
					/>
				{/if}
			{/each}
		{/each}
		<Label
			x={480}
			y={455}
			size={26}
			text={params.cue ? 'The answer starts right away' : 'The model writes the missing cue'}
			color={params.cue ? green : orange}
			weight={640}
		/>
		<Readout id="prompt" label="End of input" value={line(text(tail))} />
		<Readout id="generated" label="First four predictions" value={line(text(first))} />
		<Ledger
			items={[
				{ label: 'Input length', value: record.prompt.length + ' IDs', color: blue },
				{ label: 'First prediction', value: showPiece(first[0]), color: green },
				{
					label: 'Cue tokens generated',
					value: String(params.cue ? 0 : counts.cueCount),
					short: (params.cue ? 0 : counts.cueCount) + ' for cue',
					color: orange
				}
			]}
		/>
	{/if}
</g>
