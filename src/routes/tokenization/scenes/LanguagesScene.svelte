<script lang="ts">
	/**
	 * One request in eleven languages, each cut by GPT-2's tokenizer: one block per token, so the
	 * bar's length is the cost and its blocks show how fragmented the text is. Characters and
	 * UTF-8 bytes under each sentence.
	 */
	import { Readout, type StageProps } from '#lib/explainer/index.ts';
	import { useReadouts } from '#lib/explainer/readouts.svelte.ts';
	import { Label, smoothstep } from '#lib/draw/index.ts';
	import { LANGUAGES, type Gpt2 } from '../gpt2';
	import { tokenizer } from './shared';

	let { t }: StageProps = $props();
	const readouts = useReadouts();
	const narrow = $derived(readouts?.out ?? false);

	let g = $state<Gpt2 | null>(null);
	let failed = $state(false);
	$effect(() => {
		tokenizer().then(
			(x) => (g = x),
			() => (failed = true)
		);
	});

	const enc = new TextEncoder();
	const rows = $derived(
		g
			? LANGUAGES.map((l) => ({
					...l,
					tokens: g!.bpe.encode(l.text).length,
					chars: [...l.text].length,
					bytes: enc.encode(l.text).length
				}))
			: []
	);
	const english = $derived(rows[0]?.tokens ?? 1);
	const barX = $derived(narrow ? 226 : 430);
	const barWidth = $derived(narrow ? 632 : 420);
	const TOP = 66;
	const RH = 47;
	const unit = $derived(barWidth / Math.max(1, ...rows.map((r) => r.tokens)));
	const grow = $derived(smoothstep(0.1, 2.2, t));
</script>

<g>
	{#if !g}
		<Label
			x={480}
			y={300}
			anchor="middle"
			muted
			text={failed ? 'GPT-2’s tokenizer could not be loaded.' : 'Loading GPT-2’s tokenizer…'}
		/>
	{:else}
		<Readout id="request" label="The same request in eleven languages">
			{#snippet narrow()}
				<Label
					x={24}
					y={42}
					anchor="start"
					size={33}
					weight={650}
					text="GPT-2 · one block per token"
				/>
			{/snippet}
			{#snippet panel()}
				<div class="request">“{LANGUAGES[0].text}”</div>
				<details>
					<summary>Compare translations</summary>
					<dl>
						{#each rows as r, i (r.lang)}
							<dt>
								{r.lang} · {r.tokens} tokens{i ? ` (×${(r.tokens / english).toFixed(1)})` : ''}
							</dt>
							<dd>
								<bdi lang={r.code}>{r.text}</bdi>
								<span>{r.chars} characters, {r.bytes} bytes</span>
							</dd>
						{/each}
					</dl>
				</details>
			{/snippet}
			<Label
				anchor="start"
				x={24}
				y={30}
				size={15}
				weight={650}
				text="“I would like a cup of coffee, please” in GPT-2’s tokens"
			/>
			<Label anchor="start" x={barX} y={52} size={11} muted text="one block per token" />
		</Readout>
		{#each rows as r, i (r.lang)}
			{@const y = TOP + i * RH}
			{@const n = Math.ceil(r.tokens * grow)}
			{#if narrow}
				<Label anchor="start" x={24} y={y + 31} size={34} weight={600} text={r.lang} />
				<Label anchor="end" x={936} y={y + 31} size={35} weight={650} tabular text={String(n)} />
			{:else}
				<Label anchor="start" x={24} y={y + 14} size={13} weight={650} text={r.lang} />
				<Label
					x={barX - 14}
					y={y + 14}
					anchor="end"
					size={11}
					muted
					tabular
					text="{r.chars} characters, {r.bytes} bytes"
				/>
				<Label anchor="start" x={24} y={y + 35} size={14} text={r.text} />
			{/if}
			<!-- Bars belong to the drawing at every width, including when captions move below it. -->
			<g role="img" aria-label="{r.lang}, {r.tokens} tokens">
				{#each Array.from({ length: n }, (_, j) => j) as j (j)}
					<rect
						x={barX + j * unit}
						y={y + 6}
						width={Math.max(1, unit - (narrow ? 2.5 : 1.5))}
						height="26"
						rx="2"
						fill={j % 2 ? 'var(--tk-bar)' : 'var(--tk-bar-alt)'}
					/>
				{/each}
			</g>
			{#if !narrow}
				<Label
					anchor="start"
					x={barX + n * unit + 8}
					y={y + 24}
					size={13}
					weight={650}
					tabular
					text={String(n)}
				/>
				{#if i > 0 && n === r.tokens}
					<Label
						anchor="start"
						x={barX + n * unit + 8 + String(n).length * 8 + 6}
						y={y + 24}
						size={11}
						muted
						tabular
						text="×{(r.tokens / english).toFixed(1)}"
					/>
				{/if}
			{/if}
		{/each}
	{/if}
</g>

<style>
	.request,
	details {
		font-size: 0.875rem;
		line-height: 1.4;
	}
	summary {
		padding: 0.55rem 0;
		cursor: pointer;
		font-weight: 600;
	}
	dl {
		margin: 0;
	}
	dt {
		padding-top: 0.5rem;
		border-top: 1px solid var(--border);
		font-weight: 600;
	}
	dd {
		margin: 0.16rem 0 0.6rem;
	}
	dd span {
		display: block;
		color: var(--text-muted);
		font-size: 0.8125rem;
	}
</style>
