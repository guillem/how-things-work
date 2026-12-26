<script lang="ts">
	import { Label, cycle } from '#lib/draw/index.ts';
	import { Readout, type StageProps } from '#lib/explainer/index.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import Chip from '#lib/local-model/Chip.svelte';
	import Signal from '#lib/local-model/Signal.svelte';
	import { preview } from '../messages';
	let { params, t, reduced }: StageProps = $props();
	const chat = $derived(params.form === 'chat');
	const record = $derived(preview(String(params.country), chat));
	const violet = 'var(--lm-weights)',
		blue = 'var(--lm-hub)',
		green = 'var(--lm-local)',
		orange = 'var(--lm-token)';
	const color = $derived(record.answer ? green : orange);
</script>

<g>
	<rect
		x="85"
		y="34"
		width="790"
		height="83"
		rx="19"
		fill={blue}
		fill-opacity=".08"
		stroke={blue}
		stroke-width="2.5"
	/>
	<Label x={480} y={87} text={record.question} color={blue} size={36} weight={630} />
	<Label x={260} y={202} text={chat ? 'Formatted chat' : 'Plain text'} size={31} weight={650} />
	{#each Array(record.tokens).keys() as i (i)}
		{@const w = 368 / record.tokens}
		<rect
			x={76 + w * i}
			y="230"
			width={w - 2}
			height="50"
			rx="3"
			fill={chat && (i < 24 || i > 30) ? violet : blue}
			opacity={reduced ? 0.84 : 0.43 + 0.55 * cycle(t, 3, -i / record.tokens)}
		/>
	{/each}
	<Signal from={472} to={650} y={255} {t} color={violet} />
	<Chip x={784} y={232} name="Model" {t} color={violet} scale={1.04} />
	<Label
		x={480}
		y={369}
		text={record.answer ? 'First sentence · recorded' : 'First prediction · recorded'}
		size={25}
		muted
	/>
	<Label
		x={480}
		y={433}
		text={record.answer || 'End marker · no visible reply'}
		size={38}
		weight={680}
		{color}
	/>
	<Readout id="answer" label="First sentence" value={record.answer || 'No visible reply'} />
	<Ledger
		items={[
			{
				label: 'Input tokens',
				value: String(record.tokens),
				short: record.tokens + ' in',
				color: blue
			},
			{
				label: 'First output ID',
				value: String(record.first),
				short: 'ID ' + record.first,
				color: violet
			},
			{
				label: 'How it stopped',
				value: record.stop === 'limit' ? 'Token limit' : 'End marker',
				color
			}
		]}
	/>
</g>
