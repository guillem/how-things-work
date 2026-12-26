<script lang="ts">
	import { Label, cycle } from '#lib/draw/index.ts';
	import { Readout, type StageProps } from '#lib/explainer/index.ts';
	import { blue, green, orange, red, line, violet } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { example, number, version } from '../model.ts';
	import { runTests, validUnits } from '../workshop.ts';
	let { params, t, reduced }: StageProps = $props();
	const row = $derived(example(Number(params.slots)));
	const file = $derived(String(params.file));
	const c = $derived(version(row, file, Number(params.rate), Number(params.unit)));
	const formula = $derived(
		'MiB = slots × ' + number(c.kib_per_slot) + ' ÷ ' + number(c.kib_per_mib)
	);
	const tests = $derived(runTests(c));
	const passed = $derived(tests.filter((x) => x.pass).length);
	const goodUnits = $derived(validUnits(c));
	const now = $derived(reduced ? -1 : Math.floor(cycle(t, 5) * tests.length));
</script>

<g>
	<rect
		x="28"
		y="21"
		width="904"
		height="81"
		rx="14"
		stroke={violet}
		stroke-width="2"
		fill={violet}
		fill-opacity=".06"
	/>
	<Label x={480} y={76} text={formula} mono weight={630} size={38} color={violet} />
	<Readout
		id="formula"
		order={-4}
		label={file === 'mine' ? 'Your calculation' : 'cache.js'}
		value={formula}
	/>
	{#each ['Slots', 'Expected', 'File (MiB)', 'Test'] as heading, i (heading)}
		<Label x={[121, 361, 616, 845][i]} y={157} text={heading} size={31} weight={640} />
	{/each}
	{#each tests as test, i (test.slots)}
		{@const y = 222 + i * 94}
		{@const color = test.pass ? green : red}
		{@const status = test.pass ? 'Pass' : 'Fail'}
		<rect
			x="28"
			y={y - 40}
			width="904"
			height="83"
			rx="13"
			fill={color}
			fill-opacity={now === i ? 0.105 : 0.03}
			stroke={now === i ? color : line}
			stroke-width={now === i ? 3 : 1.75}
		/>
		<Label x={121} y={y + 12} text={number(test.slots)} size={35} tabular weight={650} />
		<Label
			x={361}
			y={y + 12}
			text={number(test.want)}
			size={37}
			color={blue}
			tabular
			weight={630}
		/>
		<Label x={486} y={y + 12} text={test.pass ? '=' : '≠'} size={39} {color} weight={650} />
		<Label x={616} y={y + 12} text={number(test.got)} size={35} {color} tabular weight={660} />
		<g
			transform="translate(786 {y})"
			stroke={color}
			fill="none"
			stroke-width="5"
			stroke-linecap="round"
			stroke-linejoin="round"
		>
			<path d={test.pass ? 'M-12 0l8 9 17-20' : 'M-9 -9l18 18M-9 9l18-18'} />
		</g>
		<Label x={852} y={y + 12} text={status} size={34} {color} weight={700} />
	{/each}
	<Ledger
		items={[
			{
				label: 'Output tests',
				value: passed + ' of ' + tests.length + ' pass',
				color: passed === tests.length ? green : red
			},
			{
				label: 'Conversion factors',
				value: goodUnits ? 'Both correct' : 'Check units',
				color: goodUnits ? green : orange
			}
		]}
	/>
</g>
