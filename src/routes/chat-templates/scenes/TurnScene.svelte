<script lang="ts">
	import { Label, cycle } from '#lib/draw/index.ts';
	import { Readout, type StageProps } from '#lib/explainer/index.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { withHistory, room } from '../messages';
	import { number } from '#lib/local-model/smol.ts';
	let { params, step, t, reduced }: StageProps = $props();
	const include = $derived(!!params.history);
	const conversation = $derived(withHistory(include));
	const lines = $derived([
		...conversation.prior,
		{ role: 'User', line: conversation.latest },
		{ role: 'Assistant', line: conversation.answer }
	]);
	const context = $derived(Number(params.context));
	const plan = $derived(room(include, context, Number(params.allow)));
	const violet = 'var(--lm-weights)',
		blue = 'var(--lm-hub)',
		green = 'var(--lm-local)',
		orange = 'var(--lm-token)';
	const parts = $derived([
		plan.setup,
		plan.extra,
		plan.prompt - plan.setup - plan.extra,
		plan.allowance
	]);
	const colors = [blue, violet, green];
</script>

<g>
	{#if step.id === 'history'}
		<Label
			x={480}
			y={54}
			text={include ? 'With the previous exchange' : 'Only the latest question'}
			weight={650}
			size={34}
		/>
		{#each lines as entry, i (i)}
			{@const previous = i < conversation.prior.length}
			{@const user = entry.role === 'User'}
			{@const x = user ? 40 : 135}
			{@const y = 92 + 96 * i + (4 - lines.length) * 48}
			{@const color = previous ? violet : user ? blue : green}
			<rect
				{x}
				{y}
				width="785"
				height="77"
				rx="17"
				fill={color}
				fill-opacity=".08"
				stroke={color}
				stroke-dasharray={previous ? '8 5' : undefined}
				stroke-width="2.5"
			/>
			<Label x={x + 93} y={y + 48} size={26} text={entry.role} {color} weight={680} />
			<path d="M{x + 183} {y + 12}v53" stroke={color} opacity=".68" stroke-width="2" />
			<Label x={x + 211} y={y + 48} size={28} text={entry.line} anchor="start" weight={580} />
			{#if !reduced && Math.floor(lines.length * cycle(t, 5)) === i}
				<circle cx={x + 183} cy={y + 38} r="7" fill={color} />
			{/if}
		{/each}
		<Readout id="answer" label="Recorded reply" value={conversation.answer} />
		<Ledger
			items={[
				{ label: 'History added', value: conversation.extra + ' IDs', color: violet },
				{ label: 'Input length', value: conversation.trace.prompt.length + ' IDs', color: blue },
				{
					label: 'Reply with stop',
					value: conversation.trace.sampled.length + ' IDs',
					color: green
				}
			]}
		/>
	{:else}
		<Label
			x={480}
			y={54}
			text={number(context) + ' slots · ' + plan.available + ' left after input'}
			size={34}
			weight={660}
		/>
		{#each ['Current turn + setup', 'History', 'Reply budget'] as label, i (label)}
			{@const x = [62, 448, 668][i]}
			<rect {x} y="102" width="31" height="25" rx="5" fill={colors[i]} />
			<Label
				x={x + 42}
				y={125}
				size={26}
				text={label}
				anchor="start"
				color={colors[i]}
				weight={630}
			/>
		{/each}
		<rect
			x="53"
			y="165"
			width="854"
			height="74"
			rx="6"
			fill="var(--stage-ink)"
			fill-opacity=".025"
			stroke="var(--stage-line)"
			stroke-width="3"
		/>
		{#each parts as count, i (i)}
			{@const start = parts.slice(0, i).reduce((a, b) => a + b, 0)}
			<rect
				x={53 + (854 * start) / context}
				y="165"
				width={(854 * count) / context}
				height="74"
				fill={[blue, violet, blue, green][i]}
				fill-opacity=".8"
			/>
		{/each}
		{#if context <= 128}
			{#each Array(context - 1).keys() as i (i)}
				<path
					d="M{53 + (854 * (i + 1)) / context} 165v74"
					stroke="var(--stage-bg)"
					opacity=".8"
					stroke-width="1.5"
				/>
			{/each}
		{/if}
		<Label
			x={480}
			y={295}
			size={29}
			weight={620}
			text={plan.held ? 'Request exceeds the remaining slots' : 'Requested budget fits'}
			color={plan.held ? orange : green}
		/>
		<Label x={480} y={361} size={24} muted text="Recorded reply up to that allowance" />
		<Label
			x={480}
			y={427}
			size={36}
			weight={660}
			color={green}
			text={plan.answer + (plan.ended ? '' : '…')}
		/>
		{#if !reduced}
			{@const u = cycle(t, 3)}
			<circle
				cx={53 + (854 * (plan.prompt + u * plan.allowance)) / context}
				cy="250"
				r="7"
				fill={green}
			/>
		{/if}
		<Readout
			id="answer"
			label="Reply up to the allowance"
			value={plan.answer + (plan.ended ? '' : '…')}
		/>
		<Ledger
			items={[
				{
					label: 'Prompt tokens',
					value: String(plan.prompt),
					short: plan.prompt + ' in',
					color: blue
				},
				{
					label: 'Reply allowance',
					value: String(plan.allowance),
					short: plan.allowance + ' max',
					color: green
				},
				{
					label: 'End marker fits',
					value: plan.ended ? 'Yes' : 'No',
					color: plan.ended ? green : orange
				}
			]}
		/>
	{/if}
</g>
