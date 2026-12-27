<script lang="ts">
	import { Label, cycle, smoothstep } from '#lib/draw/index.ts';
	import { Readout, type StageProps } from '#lib/explainer/index.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { decoded, grid, precision } from '../rounding';
	let { step, t, params, reduced, firstPass }: StageProps = $props();
	const column = $derived(Number(params.column));
	const d = $derived(decoded[column]);
	const base = $derived(32 * d.block);
	const high = $derived(d.pair >>> 4),
		low = $derived(d.pair & 15);
	const hex = $derived(d.pair.toString(16).padStart(2, '0').toUpperCase());
	const violet = 'var(--lm-weights)',
		green = 'var(--lm-local)',
		orange = 'var(--lm-token)',
		blue = 'var(--lm-hub)';
	const p = $derived(cycle(t, 3.4));
	const y = (v: number) => 196 - v * 95;
</script>

<g>
	{#if step.id === 'nibbles'}
		<Label
			x={480}
			y={63}
			text={'Block ' + d.block + ' · code byte ' + d.byte + ' · 0x' + hex}
			weight={670}
			size={36}
		/>
		{#each [true, false] as upper, j (j)}
			{@const x = 265 + 430 * j}
			{@const active = d.high === upper}
			{@const color = upper ? blue : violet}
			{@const pos = base + d.byte + (upper ? 16 : 0)}
			<rect
				x={x - 199}
				y="108"
				width="398"
				height="241"
				rx="22"
				fill={color}
				fill-opacity={active ? 0.1 : 0.02}
				stroke={color}
				stroke-width={active ? 4 : 1.75}
				stroke-dasharray={active ? undefined : '8 6'}
			/>
			<Label
				{x}
				y={154}
				text={(upper ? 'High' : 'Low') + ' · column ' + pos}
				size={30}
				{color}
				weight={650}
			/>
			{#each Array(4).keys() as i (i)}
				{@const shift = 7 - j * 4 - i}
				{@const bit = (d.pair >> shift) & 1}
				{@const at = x + (i - 1.5) * 86}
				<rect
					x={at - 36}
					y="182"
					width="72"
					height="82"
					rx="11"
					fill={color}
					fill-opacity={bit ? 0.2 : 0.04}
					stroke={color}
					stroke-width="2"
				/>
				<Label x={at} y={243} text={String(bit)} size={55} {color} weight={660} mono halo={false} />
				<Label x={at} y={315} text={'×' + 2 ** (3 - i)} size={26} {color} />
			{/each}
			<path d="M{x} 350v44" stroke={color} stroke-width="3" stroke-dasharray="5 5" />
			{#if active}
				<circle cx={x} cy={350 + 44 * (reduced ? 0.5 : cycle(t, 1.8))} r="8" fill={color} />
			{/if}
			<Label
				{x}
				y={440}
				text={'Code ' + (upper ? high : low)}
				size={35}
				{color}
				weight={active ? 720 : 530}
			/>
		{/each}
		<Readout
			id="pair"
			label="Columns sharing a byte"
			value={base + d.byte + ' and ' + (base + d.byte + 16)}
		/>
		<Ledger
			items={[
				{ label: 'Byte in hex', value: '0x' + hex },
				{ label: 'Selected half', value: d.high ? 'High' : 'Low', color: d.high ? blue : violet },
				{ label: 'Four-bit code', value: String(d.code), color: green }
			]}
		/>
	{:else}
		<Label
			x={480}
			y={58}
			text={firstPass
				? 'Layer 0 · Query · Row 0 · Column ' + column
				: 'Block ' + d.block + ' · column ' + column}
			size={35}
			weight={660}
		/>
		<path d="M48 196H912" stroke="var(--stage-line)" stroke-width="2" />
		{#each decoded.slice(base, base + 32) as item, i (i)}
			{@const x = 48 + 27 * (i + 0.5)}
			{@const active = column === base + i}
			<g opacity={active ? 1 : 0.58}>
				{#if active}
					<rect
						x={x - 13}
						y="71"
						width="26"
						height="232"
						fill={orange}
						fill-opacity=".09"
						stroke={orange}
						stroke-width="2"
						rx="5"
					/>
				{/if}
				<rect
					x={x - 7}
					y={Math.min(196, y(item.value))}
					width="14"
					height={Math.max(3, Math.abs(y(item.value) - 196))}
					rx="2"
					fill={green}
				/>
				<path d="M{x - 10} {y(item.source)}h20" stroke={violet} stroke-width="4" />
				{#if active}
					<circle cx={x} cy={y(item.source)} r="7" fill={violet} />
					<circle
						cx={x}
						cy={y(item.value)}
						r={reduced ? 6 : 5 + 4 * smoothstep(0.05, 0.5, p) * (1 - smoothstep(0.5, 0.95, p))}
						fill="var(--stage-bg)"
						stroke={green}
						stroke-width="4"
					/>
				{/if}
			</g>
		{/each}
		{#if firstPass}
			{@const bits = Number(params.bits)}
			{@const trial = grid(bits, 1, 32, d.block)}
			{@const rounded = trial.rounded[column - base]}
			<Label x={480} y={354} text="Lines show original weights · bars show Q4_0" size={27} />
			<Label
				x={480}
				y={424}
				text={'Code ' +
					d.code +
					' → ' +
					(d.code - 8) +
					' × (' +
					precision(d.scale, 5) +
					') ≈ ' +
					precision(d.value, 4)}
				size={33}
				color={green}
				weight={650}
			/>
			<Readout
				id="rule"
				label="Q4_0 code"
				value={String(d.code)}
				note={'Subtract 8, then multiply by ' + precision(d.scale, 8)}
			/>
			<Ledger
				items={[
					{ label: 'Original', value: precision(d.source, 7), color: violet },
					{ label: 'Practice · ' + bits + ' bits', value: precision(rounded, 7), color: orange },
					{ label: 'Q4_0 file', value: precision(d.value, 7), color: green }
				]}
			/>
		{:else}
			<Label
				x={480}
				y={360}
				text={'(' + d.code + ' − 8) × (' + precision(d.scale, 14) + ')'}
				size={35}
				weight={620}
				tabular
			/>
			<Label
				x={480}
				y={435}
				text={'= ' + precision(d.value, 14)}
				size={44}
				color={green}
				weight={680}
				tabular
			/>
			<Readout id="scale" label="Block scale" value={precision(d.scale, 14)} />
			<Ledger
				items={[
					{
						label: 'Original',
						value: precision(d.source, 12),
						color: violet,
						short: precision(d.source, 5)
					},
					{
						label: 'Unpacked',
						value: precision(d.value, 14),
						color: green,
						short: precision(d.value, 5)
					},
					{ label: 'Absolute error', value: precision(d.error, 14), short: precision(d.error, 5) }
				]}
			/>
		{/if}
	{/if}
</g>
