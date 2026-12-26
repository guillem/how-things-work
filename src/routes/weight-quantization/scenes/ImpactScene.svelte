<script lang="ts">
	import { Label, cycle, smoothstep } from '#lib/draw/index.ts';
	import { Readout, type StageProps } from '#lib/explainer/index.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { ggufBytes, fileSize } from '#lib/local-model/smol.ts';
	import { sums, precision, choices, cost, type Choice, payload } from '../rounding';
	let { step, t, params, reduced }: StageProps = $props();
	const violet = 'var(--lm-weights)',
		green = 'var(--lm-local)',
		orange = 'var(--lm-token)',
		blue = 'var(--lm-hub)';
	const series = $derived(sums(String(params.probe)));
	const count = $derived(Number(params.count));
	const result = $derived(series[count]);
	const ends = $derived(series.flatMap((v) => [v.source, v.converted]));
	const max = $derived(Math.max(...ends)),
		min = $derived(Math.min(...ends));
	const x = (i: number) => 104 + 12.5 * i;
	const y = (v: number) => 135 + ((max - v) * 248) / (max - min);
	const focus = $derived(reduced ? count : Math.round(smoothstep(0, 0.82, cycle(t, 5)) * count));
	const file = $derived(params.variant as Choice);
	const bill = $derived(cost(file));
	const segments = [violet, blue, orange, green, 'var(--stage-ink)'];
	const w = (bytes: number) => (bytes * 868) / ggufBytes.Q4_0;
</script>

<g>
	{#if step.id === 'dot'}
		<Label x={480} y={47} text="Running sum" weight={670} size={35} />
		<path d="M225 90H289" stroke={violet} stroke-width="5" />
		<Label x={304} y={99} text="Original" color={violet} size={27} anchor="start" />
		<path d="M515 90H579" stroke={green} stroke-width="5" stroke-dasharray="9 5" />
		<Label x={594} y={99} text="Unpacked" color={green} size={27} anchor="start" />
		<path d="M104 116V405M104 {y(0)}H904" stroke="var(--stage-line)" stroke-width="2.5" />
		{#each [max, min] as value (value)}
			<Label x={90} y={y(value) + 7} text={precision(value, 1)} size={22} anchor="end" muted />
		{/each}
		{#each [0, 16, 32, 48, 64] as i (i)}
			<path
				d="M{x(i)} 116V405"
				stroke="var(--stage-line)"
				stroke-width="1.5"
				stroke-dasharray="4 5"
			/>
			<Label x={x(i)} y={442} text={String(i)} size={26} muted />
		{/each}
		<path d="M{x(count)} 117V404" stroke={orange} stroke-width="3" />
		{#each ['source', 'converted'] as key, i (key)}
			{@const points = series.map(
				(v, j) => x(j) + ',' + y(key === 'source' ? v.source : v.converted)
			)}
			{@const color = i ? green : violet}
			<g
				fill="none"
				stroke={color}
				stroke-dasharray={i ? '10 6' : undefined}
				stroke-linejoin="round"
				stroke-width="4"
			>
				<polyline points={points.join(' ')} opacity=".21" />
				<polyline points={points.slice(0, count + 1).join(' ')} />
			</g>
			{#if !reduced}
				<circle
					cx={x(focus)}
					cy={y(i ? series[focus].converted : series[focus].source)}
					r="6"
					fill={color}
				/>
			{/if}
			<circle
				cx={x(count)}
				cy={y(i ? result.converted : result.source)}
				r={i ? 6 : 10}
				stroke={color}
				stroke-width="4"
				fill="var(--stage-bg)"
			/>
		{/each}
		<Ledger
			items={[
				{ label: 'Original sum', value: precision(result.source, 6), color: violet },
				{ label: 'Unpacked sum', value: precision(result.converted, 6), color: green },
				{ label: 'Change', value: precision(result.converted - result.source, 6), color: orange }
			]}
		/>
	{:else}
		<Label x={480} y={54} text="Four downloads · same model" weight={670} size={34} />
		{#each choices as item, i (item)}
			{@const bytes = ggufBytes[item]}
			{@const width = (bytes * 532) / ggufBytes.f16}
			{@const active = item === file}
			{@const color = active ? green : violet}
			{@const pos = 95 + i * 59}
			<Label
				x={36}
				y={pos + 24}
				text={item}
				size={28}
				weight={active ? 700 : 520}
				mono
				anchor="start"
				{color}
			/>
			<rect
				x="198"
				y={pos}
				{width}
				height="32"
				fill={color}
				opacity={active ? 0.76 : 0.36}
				rx="6"
			/>
			{#if active}
				<rect
					x="198"
					y={pos}
					{width}
					height="32"
					rx="6"
					fill="none"
					stroke={color}
					stroke-width="3"
				/>
				{#if !reduced}
					<path
						d="M{200 + (width - 5) * cycle(t, 3)} {pos + 3}v26"
						stroke="var(--stage-bg)"
						stroke-width="5"
						opacity=".7"
					/>
				{/if}
			{/if}
			<Label
				x={926}
				y={pos + 24}
				text={fileSize(bytes)}
				size={29}
				weight={active ? 700 : 540}
				anchor="end"
				{color}
				tabular
			/>
		{/each}
		<Label x={480} y={359} text="Inside the Q4_0 download" size={27} weight={620} />
		{#each payload as part, i (part.title)}
			{@const start = payload.slice(0, i).reduce((sum, r) => sum + w(r.bytes), 0)}
			<rect
				x={46 + start}
				y="380"
				width={w(part.bytes)}
				height="32"
				fill={segments[i]}
				opacity=".83"
			/>
		{/each}
		<Label x={314} y={452} text="Q4_0 · 58.2 MB" color={violet} size={27} weight={640} />
		<Label x={737} y={452} text="Table · 30.1 MB" color={blue} size={27} weight={640} />
		<Readout
			id="parts"
			label="Q4_0 file"
			value={payload.map((v) => v.title + ' ' + fileSize(v.bytes)).join(' · ')}
		/>
		<Ledger
			items={[
				{ label: 'Selected file', value: fileSize(bill.bytes), color: green },
				{
					label: 'Bits per weight',
					value: bill.bits.toFixed(2),
					short: bill.bits.toFixed(2) + ' bits'
				},
				{ label: 'Smaller than f16', value: (100 * bill.saving).toFixed(1) + '%', color: violet }
			]}
		/>
	{/if}
</g>
