<script lang="ts">
	import { Label, cycle } from '#lib/draw/index.ts';
	import { Readout, type StageProps } from '#lib/explainer/index.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { profile, budget, place, pool, feasible, GiB, MiB, memory } from '../memory';
	let { params, step, t, reduced }: StageProps = $props();
	const model = $derived(profile(params.model));
	const shared = $derived(step.id === 'shared');
	const slots = $derived(Number(params.slots)),
		layers = $derived(Number(params.gpu));
	const mapping = $derived(place(model, slots, layers));
	const extra = $derived(Number(params.reserve) * MiB);
	const ram = $derived(Number(params.ram) * GiB),
		vram = $derived(Number(params.vram) * GiB);
	const split = $derived(budget(model, slots, layers, ram, vram, extra));
	const together = $derived(pool(mapping.shared, Number(params.unified) * GiB, extra));
	const options = $derived(feasible(model, slots, ram, vram, extra));
	const ok = $derived(shared ? together.ok : split.ok);
	const verdict = $derived(
		ok
			? 'Within budget'
			: shared
				? 'Over budget'
				: !split.device.ok && !split.host.ok
					? 'Both over budget'
					: split.device.ok
						? 'Over RAM budget'
						: 'Over VRAM budget'
	);
	const violet = 'var(--lm-weights)',
		blue = 'var(--lm-hub)',
		green = 'var(--lm-local)',
		orange = 'var(--lm-token)',
		red = 'var(--lm-limit)';
	const colors = [violet, blue, orange];
	const rows = $derived(shared ? [together] : [split.host, split.device]);
	const unit = $derived(848 / Math.max(...rows.flatMap((r) => [r.free, r.need])));
	const spacing = $derived(838 / mapping.total);
	const margin = (n: number) => memory(n) + (n >= 0 ? ' left' : ' over');
</script>

<g>
	<Label x={480} y={53} text={verdict} size={38} color={ok ? green : red} weight={710} />
	{#each ['Weights', 'KV cache', 'Extra space'] as title, i (title)}
		{@const x = 120 + 256 * i}
		<rect {x} y="78" width="31" height="23" rx="4" fill={colors[i]} />
		<Label
			x={x + 43}
			y={100}
			text={title}
			size={26}
			color={colors[i]}
			weight={620}
			anchor="start"
		/>
	{/each}
	{#each rows as row, i (i)}
		{@const y = shared ? 213 : 167 + i * 114}
		{@const name = shared ? 'Shared' : i ? 'VRAM' : 'RAM'}
		{@const color = row.ok ? green : red}
		{@const limit = 56 + row.free * unit}
		<Label
			x={56}
			{y}
			text={name + ' · ' + memory(row.need) + ' needed'}
			size={27}
			anchor="start"
			weight={650}
		/>
		<Label
			x={904}
			{y}
			text={memory(row.free) + ' free'}
			size={27}
			anchor="end"
			{color}
			weight={650}
		/>
		<rect
			x="56"
			y={y + 19}
			width={row.free * unit}
			height="48"
			rx="4"
			stroke="var(--stage-line)"
			stroke-width="2"
			fill="var(--stage-ink)"
			fill-opacity=".06"
		/>
		{#each [row.weights, row.kv, row.reserve] as bytes, j (j)}
			{@const left = j === 0 ? 0 : j === 1 ? row.weights : row.weights + row.kv}
			<rect
				x={56 + left * unit}
				y={y + 21}
				width={bytes * unit}
				height="44"
				fill={colors[j]}
				fill-opacity=".84"
			/>
		{/each}
		{#if !row.ok}
			<rect
				x={limit}
				y={y + 15}
				width={-row.left * unit}
				height="56"
				stroke={red}
				stroke-width="3"
				stroke-dasharray="7 5"
				fill={red}
				fill-opacity=".13"
			/>
		{/if}
		<path d="M{limit} {y + 10}v66" stroke={color} stroke-width="4" />
		<path d="M{limit - 9} {y + 10}h18l-9 10Z" fill={color} />
		{#if !reduced && row.need > 0}
			<path
				d="M{56 + cycle(t, 3) * unit * row.need} {y + 21}v44"
				stroke="var(--stage-bg)"
				stroke-width="4"
				opacity=".62"
			/>
		{/if}
		<Readout
			id={'pool-' + i}
			label={name + ' needed / free'}
			value={memory(row.need) + ' / ' + memory(row.free)}
		/>
	{/each}
	{#if shared}
		<Label
			x={480}
			y={345}
			text={mapping.total - mapping.gpu + ' layers on CPU · ' + mapping.gpu + ' on GPU'}
			size={30}
			weight={620}
		/>
		{#each model.layers.keys() as i (i)}
			{@const w = 844 / mapping.total}
			<rect
				x={58 + w * i}
				y="378"
				width={w - 5}
				height="49"
				rx="4"
				fill={i < mapping.total - mapping.gpu ? blue : green}
				fill-opacity=".8"
			/>
		{/each}
		<Ledger
			items={[
				{ label: 'Weights', value: memory(together.weights), color: violet },
				{ label: 'Cache', value: memory(together.kv), color: blue },
				{ label: 'Shared margin', value: margin(together.left), color: ok ? green : red }
			]}
		/>
	{:else}
		<Label
			x={480}
			y={395}
			text={options.length ? 'Green dots fit both budgets' : 'No layer split fits'}
			size={26}
			color={options.length ? green : red}
			weight={650}
		/>
		{#each Array(mapping.total + 1).keys() as i (i)}
			{@const pos = 61 + spacing * i}
			{@const fits = options.includes(i)}
			<circle
				cx={pos}
				cy="435"
				r={fits ? 9 : 5}
				fill={fits ? green : 'var(--text-muted)'}
				opacity={fits ? 1 : 0.5}
			/>
			{#if i === mapping.gpu}
				<circle cx={pos} cy="435" r="15" stroke="var(--stage-ink)" stroke-width="3" fill="none" />
			{/if}
		{/each}
		<Ledger
			items={[
				{ label: 'RAM margin', value: margin(split.host.left), color: split.host.ok ? green : red },
				{
					label: 'VRAM margin',
					value: margin(split.device.left),
					color: split.device.ok ? green : red
				},
				{
					label: 'GPU layers that fit',
					value:
						options.length > 1
							? options[0] + '–' + options[options.length - 1]
							: options.length === 1
								? String(options[0])
								: 'None',
					color: options.length ? green : red
				}
			]}
		/>
	{/if}
</g>
