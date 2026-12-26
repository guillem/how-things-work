<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label } from '#lib/draw/index.ts';
	import { green, blue, violet, line } from '#lib/local-model/colors.ts';
	import { Readout } from '#lib/explainer/index.ts';
	import { cycle } from '#lib/draw/index.ts';
	import { conversation, exchange } from '../story';
	let { step, t, reduced, params }: StageProps = $props();

	const follow = $derived(step.id === 'context');
	const earlier = $derived(follow && params.prior === true);
	const messages = $derived(follow ? conversation(earlier) : exchange(params.country));
	const history = exchange('japan');
	const u = $derived(reduced ? 1 : cycle(t, 6));
	const y = $derived(follow ? 300 : 150);
	const yy = $derived(follow ? 443 : 365);
	const progress = $derived(Math.min(1, u * 2.7));
</script>

<g>
	{#snippet bubble(x: number, top: number, w: number, s: string, ask: boolean, small = false)}
		{@const color = ask ? blue : green}
		{@const h = small ? 68 : 98}
		<g>
			<path
				d={'M' +
					(x + 24) +
					' ' +
					top +
					'h' +
					(w - 48) +
					'q24 0 24 24v' +
					(h - 48) +
					'q0 24 -24 24h' +
					(ask ? 0 : -(w - 68)) +
					(ask ? 'l13 17-44 -17' : 'l-44 17 13 -17') +
					'H' +
					(x + 24) +
					'q-24 0 -24 -24V' +
					(top + 24) +
					'q0 -24 24 -24Z'}
				fill={color}
				fill-opacity=".09"
				stroke={color}
				stroke-width="3"
			/>
			<Label
				x={x + w / 2}
				y={top + h / 2 + (small ? 10 : 13)}
				text={s}
				size={small ? 30 : 37}
				weight={630}
				{color}
				halo={false}
			/>
		</g>
	{/snippet}
	<Label
		x={480}
		y={50}
		text={follow ? 'What the app sends' : 'You ask, the model replies'}
		size={36}
		weight={680}
	/>
	{#if follow}
		{#if earlier}
			{@render bubble(306, 78, 597, history.question, true, true)}
			{@render bubble(50, 165, 613, history.answer, false, true)}
		{:else}
			<rect
				x="55"
				y="85"
				width="850"
				height="144"
				rx="22"
				fill="none"
				stroke={line}
				stroke-width="4"
				stroke-dasharray="12 9"
			/>
			<Label x={480} y={168} text="No earlier messages" size={35} muted />
		{/if}
		<path d="M56 265H904" stroke={line} stroke-width="3" />
	{/if}
	{@render bubble(follow ? 534 : 180, y, follow ? 366 : 720, messages.question, true)}
	<Label x={61} y={y + 57} text="You" size={32} color={blue} weight={660} anchor="start" />
	<Label x={898} y={yy + 56} text="Model" size={32} color={green} weight={660} anchor="end" />
	{@render bubble(54, yy, 705, messages.answer, false)}
	{#if !reduced}
		<path
			d={'M88 ' + (yy + 89) + 'h' + 637 * progress}
			stroke={green}
			stroke-width="5"
			stroke-linecap="round"
			opacity={u > 0.92 ? 0.35 : 0.82}
		/>
	{/if}
	{#if !follow}
		<g fill={violet}>
			{#each [0, 1, 2] as i (i)}
				<circle
					cx={439 + i * 41}
					cy={305}
					r="11"
					opacity={reduced ? 0.65 : 0.3 + 0.68 * (0.5 + 0.5 * Math.sin(t * 5 - i * 1.6))}
				/>
			{/each}
		</g>
		<Label x={480} y={549} size={31} text="SmolLM2 · first sentence" color={violet} />
	{/if}
	<Readout id="question" label="You" value={messages.question} />
	<Readout id="reply" label="Model" value={messages.answer} />
</g>
