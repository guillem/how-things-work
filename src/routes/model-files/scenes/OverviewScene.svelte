<script lang="ts">
	import { Label, cycle, Flow } from '#lib/draw/index.ts';
	import { Readout, type StageProps } from '#lib/explainer/index.ts';
	import Signal from '#lib/local-model/Signal.svelte';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { fileSize, number } from '#lib/local-model/smol.ts';
	import { tables, header } from '../directory';

	let { step, t, params }: StageProps = $props();
	const gg = $derived(params.format === 'gguf');
	const contents = $derived(header(gg ? 'gguf' : 'safetensors'));
	const tied = $derived(params.tied === true);
	const totals = $derived(tables(tied));
	const hub = 'var(--lm-hub)',
		weights = 'var(--lm-weights)',
		local = 'var(--lm-local)';
</script>

{#snippet grid(x: number, tiedInput: boolean)}
	<rect
		x={x - 115}
		y="135"
		width="230"
		height="226"
		rx="14"
		fill="var(--surface)"
		stroke={weights}
		stroke-width="3"
	/>
	{#each Array(9).keys() as row (row)}
		{@const focus = tiedInput && row === 3}
		{#each Array(8).keys() as col (col)}
			<rect
				x={x - 100 + col * 25}
				y={151 + row * 22}
				width="21"
				height="17"
				rx="3"
				fill={focus ? local : weights}
				opacity={focus ? 1 : 0.13 + ((col * 3 + row * 5) % 9) * 0.055}
			/>
		{/each}
	{/each}
	{#if !tiedInput}
		<path d="M{x - 100} {150 + 195 * cycle(t, 2.4)}h200" stroke={local} stroke-width="4" />
	{/if}
{/snippet}

<g>
	{#if step.id === 'header'}
		<Label
			x={480}
			y={68}
			text={gg ? 'Q4_0.gguf' : 'model.safetensors'}
			weight={670}
			mono
			size={35}
			color={weights}
		/>
		<!-- Schematic, so even the small original header has room for a label. -->
		<rect
			x="60"
			y="115"
			width="252"
			height="105"
			rx="15"
			fill={hub}
			fill-opacity=".09"
			stroke={hub}
			stroke-width="3"
		/>
		<Label x={186} y={180} text="Directory" weight={640} size={35} color={hub} />
		<rect
			x="330"
			y="115"
			width="570"
			height="105"
			rx="15"
			fill={weights}
			fill-opacity=".085"
			stroke={weights}
			stroke-width="3"
		/>
		{#each Array(17).keys() as i (i)}
			<rect
				x={346 + i * 32}
				y={131}
				width="24"
				height="73"
				rx="3"
				fill={weights}
				opacity={i === Math.floor(cycle(t, 6) * 17) ? 0.87 : 0.15 + (i % 4) * 0.08}
			/>
		{/each}
		<path
			d="M185 229 V278 H783 M480 278v43 M185 278v43 M783 278v43"
			stroke={hub}
			stroke-width="3"
			fill="none"
			stroke-linejoin="round"
		/>
		<Flow d="M185 229V278H480V321" color={hub} width={7} {t} dash={8} />
		{#each ['Name', 'Shape', 'Offset'] as label, i (label)}
			{@const x = [185, 480, 783][i]}
			<circle cx={x} cy="321" r="7" fill={hub} />
			<Label {x} y={369} text={label} size={31} weight={630} />
			<Label
				{x}
				y={421}
				text={[gg ? 'attn_q' : 'q_proj', '576 × 576', gg ? '31,882,752' : '62,818,560'][i]}
				color={hub}
				size={32}
				tabular
			/>
		{/each}
		<Ledger
			items={[
				{
					label: 'Before tensor data',
					value: number(contents.bytes) + ' B',
					color: hub,
					short: gg ? '1.79 MB' : '30.5 kB'
				},
				{ label: 'Named arrays', value: String(contents.count), short: '272 arrays' },
				{ label: 'Whole file', value: fileSize(contents.size), color: weights }
			]}
		/>
	{:else}
		<Label
			x={480}
			y={66}
			text={tied ? 'Shared token table' : 'Two independent tables'}
			size={36}
			weight={670}
		/>
		{@render grid(tied ? 480 : 241, true)}
		{#if !tied}{@render grid(719, false)}{/if}
		{#if tied}
			<Signal from={84} to={340} y={225} {t} color={local} />
			<Signal from={618} to={874} y={225} {t} color={weights} />
			<Label x={199} y={175} text="One row" size={32} color={local} weight={650} />
			<Label x={752} y={175} text="All rows" size={32} color={weights} weight={650} />
			<Label x={199} y={304} text="Read" size={35} />
			<Label x={752} y={304} text="Score" size={35} />
			<path d="M386 {152 + 190 * cycle(t, 2.5)}h190" stroke={weights} stroke-width="4" />
		{:else}
			<Signal from={375} to={584} y={248} {t} color={hub} />
			<Label x={480} y={197} text="Layers" size={29} />
		{/if}
		{#each tied ? [480] : [241, 719] as x (x)}
			<Label {x} y={426} text="49,152 × 576" color={weights} size={35} weight={630} tabular />
		{/each}
		<Readout
			id="which"
			label="Sharing"
			value={tied ? 'One table for reading and scoring' : 'Separate input and output tables'}
		/>
		<Ledger
			items={[
				{ label: 'Per table', value: number(totals.embedding), short: '28.3M', color: weights },
				{
					label: 'Stored copies',
					value: String(totals.copies),
					short: tied ? '1 table' : '2 tables'
				},
				{
					label: 'All parameters',
					value: number(totals.count),
					short: (totals.count / 1e6).toFixed(1) + 'M',
					color: local
				}
			]}
		/>
	{/if}
</g>
