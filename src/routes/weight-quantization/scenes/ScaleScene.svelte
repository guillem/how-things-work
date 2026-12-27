<script lang="ts">
	import { Label, cycle, smoothstep, lerp } from '#lib/draw/index.ts';
	import { Readout, type StageProps } from '#lib/explainer/index.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { grid, precision } from '../rounding';
	let { step, t, params, reduced }: StageProps = $props();
	const outlier = $derived(step.id === 'outlier');
	const bits = $derived(Number(params.bits));
	const group = $derived(outlier ? Number(params.group) : 32);
	// The separate outlier experiment always starts from the original first block.
	const column = $derived(outlier ? 4 : Number(params.column));
	const data = $derived(
		grid(bits, outlier ? Number(params.gain) : 1, group, Math.floor(column / 32))
	);
	const col = $derived(column % 32);
	const unit = $derived(data.scales[0]);
	const source = $derived(data.values[col]),
		rounded = $derived(data.rounded[col]);
	const code = $derived(Math.round(rounded / unit));
	const span = $derived(Math.min(14, 2 * data.steps));
	const left = $derived(Math.max(-data.steps, Math.min(code - span / 2, data.steps - span)));
	const x = (value: number) => 90 + (780 * (value / unit - left)) / span;
	const violet = 'var(--lm-weights)',
		green = 'var(--lm-local)',
		ink = 'var(--stage-ink)';
	const p = $derived(reduced ? 1 : smoothstep(0.12, 0.77, cycle(t, 3.8)));
	const y = (value: number) => 285 - (value * 153) / data.values[4];
</script>

<g>
	{#if outlier}
		<Label
			x={480}
			y={53}
			text={data.scales.length === 1 ? 'One scale for 32 weights' : 'Four scales for 32 weights'}
			size={34}
			weight={660}
		/>
		<path d="M266 95h42" stroke={violet} stroke-width="6" />
		<Label x={322} y={104} text="Original" color={violet} size={27} anchor="start" />
		<rect x={521} y={81} width="17" height="24" rx="3" fill={green} />
		<Label x={550} y={104} text="Rounded" color={green} size={27} anchor="start" />
		<path d="M48 285H912" stroke="var(--stage-line)" stroke-width="2" />
		{#each data.values as v, i (i)}
			{@const pos = 48 + 27 * (i + 0.5)}
			{@const mark = y(v)}
			{@const result = y(data.rounded[i])}
			<rect
				x={pos - 8}
				y={Math.min(285, result)}
				width="16"
				height={Math.max(3, Math.abs(285 - result))}
				fill={green}
				rx="2"
				opacity=".8"
			/>
			<path d="M{pos - 11} {mark}h22" stroke={violet} stroke-width="4" stroke-linecap="round" />
			{#if !reduced && data.rounded[i] !== v}
				<circle cx={pos} cy={lerp(mark, result, p)} r="3.5" fill={ink} opacity={0.75 * (1 - p)} />
			{/if}
		{/each}
		{#each data.scales as scale, i (i)}
			{@const w = group * 27}
			<path
				d="M{52 + i * w} 393v13h{w - 8}v-13"
				fill="none"
				stroke="var(--stage-line)"
				stroke-width="2"
			/>
			<Label
				x={48 + (i + 0.5) * w}
				y={450}
				text={precision(scale, 4)}
				size={30}
				weight={620}
				color={green}
			/>
		{/each}
		<Readout
			id="units"
			label="Spacing per group"
			value={data.scales.map((s) => precision(s, 4)).join(' · ')}
		/>
		<Ledger
			items={[
				{ label: 'Shared scales', value: String(data.scales.length), color: violet },
				{ label: 'Rounded to zero', value: data.zeros + ' of 32', color: green },
				{ label: 'Mean absolute error', value: data.error.toFixed(5) }
			]}
		/>
	{:else}
		<Label
			x={480}
			y={58}
			text={'Column ' + column + ' · ' + (2 * data.steps + 1) + ' marks · ' + bits + ' bits'}
			size={36}
			weight={670}
		/>
		<Label
			x={480}
			y={111}
			text={bits === 8 ? 'Zoomed to 15 nearby marks' : 'All marks shown'}
			size={26}
			muted
		/>
		<path d="M90 275H870" stroke={ink} stroke-width="3" />
		{#each Array(span + 1).keys() as i (i)}
			{@const index = i + left}
			{@const pos = x(index * unit)}
			<path
				d="M{pos} 253v44"
				stroke={index === code ? green : ink}
				stroke-width={index === code ? 6 : 2}
				opacity={index === code ? 1 : 0.56}
			/>
			{#if i === 0 || i === span || i === span / 2}
				<Label x={pos} y={340} text={precision(index * unit, 4)} size={26} tabular />
			{/if}
		{/each}
		<path
			d="M{x(source)} 178L{x(rounded)} 275"
			stroke={violet}
			stroke-dasharray="6 6"
			stroke-width="3"
		/>
		<circle
			cx={x(rounded)}
			cy="275"
			r="13"
			fill="var(--stage-bg)"
			stroke={green}
			stroke-width="5"
		/>
		<circle cx={x(source)} cy="178" r="11" fill={violet} />
		<circle cx={lerp(x(source), x(rounded), p)} cy={lerp(178, 275, p)} r="8" fill={violet} />
		<Label
			x={480}
			y={423}
			text={code + ' × ' + precision(unit, 5) + ' ≈ ' + precision(rounded)}
			size={39}
			color={green}
			weight={650}
		/>
		<Ledger
			items={[
				{ label: 'Original', value: precision(source, 7), color: violet },
				{ label: 'Rounded', value: precision(rounded, 7), color: green },
				{ label: 'Absolute error', value: precision(Math.abs(rounded - source), 7) }
			]}
		/>
	{/if}
</g>
