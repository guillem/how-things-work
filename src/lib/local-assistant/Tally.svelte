<script lang="ts">
	import { cycle, Label } from '#lib/draw/index.ts';
	import { blue, green, red, line } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { checkName, measure, results, trials, type Reply } from './routing.ts';
	let {
		check,
		rows,
		t,
		reduced
	}: { check: unknown; rows: { title: string; replies: Reply[] }[]; t: number; reduced: boolean } =
		$props();
	const metric = $derived(measure(check));
	const scores = $derived(rows.map((row) => ({ ...row, marks: results(row.replies, metric) })));
	const selected = $derived(reduced ? -1 : Math.floor(cycle(t, 9) * trials));
</script>

<g>
	<Label x={480} y={54} text={checkName[metric]} size={39} weight={690} />
	<Label x={480} y={100} text="One column per test question" size={29} />
	{#each scores as row, i (row.title)}
		{@const y = 144 + (i * 300) / scores.length}
		<Label
			x={37}
			y={y + 12}
			text={row.title}
			weight={640}
			color={i === 0 ? blue : green}
			size={30}
			anchor="start"
		/>
		{#each row.marks as ok, j (j)}
			{@const x = 65 + 59.3 * j}
			{@const color = ok ? green : red}
			<rect
				x={x - 24}
				y={y + 25}
				width="48"
				height="48"
				rx={ok ? 24 : 9}
				stroke={color}
				stroke-width="2.5"
				fill={color}
				fill-opacity={selected === j ? 0.24 : 0.08}
			/>
			<path
				d={ok ? `M${x - 12} ${y + 49}l9 9l16 -19` : `M${x - 9} ${y + 40}l18 18m0 -18l-18 18`}
				fill="none"
				stroke={color}
				stroke-width="5"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
		{/each}
	{/each}
	{#each scores[0].marks.keys() as j (j)}
		<Label x={65 + 59.3 * j} y={452} text={String(j + 1)} size={26} tabular />
	{/each}
	{#if selected >= 0}<rect
			x={36 + 59.3 * selected}
			y="160"
			width="58"
			height={scores.length === 2 ? 223 : 268}
			rx="14"
			fill="none"
			stroke={line}
			stroke-width="3"
		/>{/if}
	<Ledger
		items={scores.map((s, i) => ({
			label: s.title,
			value: `${s.marks.filter(Boolean).length} of ${trials}`,
			note: checkName[metric],
			color: i === 0 ? blue : green
		}))}
	/>
</g>
