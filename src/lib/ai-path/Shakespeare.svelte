<script lang="ts">
	import { shakespeare, modelFor } from '../../routes/ngram-text-models/scenes/shared';
	import { gaps, checkpoints, compare } from './shakespeare';
	import { pct } from '../../routes/training-a-tiny-language-model/scenes/shared';
	import { lessonUrl } from './links';
	import type { Route } from './routes';
	let { route }: { route?: Route } = $props();
	const lesson = $derived(lessonUrl('training-a-tiny-language-model', route));
	const model = shakespeare().then((data) => modelFor(data, '1m'));
	const name = (ch: string) =>
		ch === '\n' ? 'Line break ↵' : ch === ' ' ? 'Space' : '“' + ch + '”';
	const number = (n: number) => n.toLocaleString('en-US');
	let index = $state(0);
	let answer = $state<string>();
	let checkpoint = $state(0);
	const gap = $derived(gaps[index]);
	function choose(i: number) {
		index = i;
		answer = undefined;
		checkpoint = 0;
	}
</script>

<div class="comparison" role="group" aria-label="Shakespeare experiment">
	<p class="kicker">Try it · Counting and learning</p>
	<h3>What comes next?</h3>
	<p>We kept this line out of training. Pick a gap, then guess what Shakespeare wrote.</p>
	<p>
		The window slider above controls the graphs. Here the counter always uses its longest match, up
		to ten characters.
	</p>
	<div class="buttons" role="group" aria-label="Gap in the line">
		{#each gaps as g, i (g.label)}
			<button type="button" aria-pressed={i === index} onclick={() => choose(i)}>{g.label}</button>
		{/each}
	</div>
	<pre>{gap.before}<mark>?</mark></pre>
	{#await model}
		<p>Reading the training text…</p>
	{:then counter}
		{@const result = compare(counter, gap.before)}
		<div class="buttons" role="group" aria-label="Your next character">
			{#each gap.choices as ch (ch)}
				<button type="button" aria-pressed={answer === ch} onclick={() => (answer = ch)}
					>{name(ch)}</button
				>
			{/each}
		</div>
		<div aria-live="polite">
			{#if answer !== undefined}
				<p class="result">
					<strong>{answer === result.actual ? 'Right.' : 'This time it was different.'}</strong> The
					play continues with {name(result.actual)}.
				</p>
				<p>
					<strong>Counting</strong> · {result.hits} of {result.counts.total} matches for the last {result.window}
					characters continue that way.
				</p>
			{/if}
		</div>
		{#if answer !== undefined}
			{@const sample = result.run[checkpoint]}
			<div class="reading" aria-live="polite" aria-atomic="true">
				<div class="line">
					<strong>Tiny model</strong><strong>{pct(sample.probability)}</strong>
				</div>
				<div class="track" aria-hidden="true">
					<div style:width={sample.probability * 100 + '%'}></div>
				</div>
				<p>Chance of {name(result.actual)} · penalty {sample.loss.toFixed(2)}</p>
			</div>
			<label>
				<span class="line">Training steps <strong>{number(sample.step)}</strong></span>
				<input
					type="range"
					min="0"
					max={checkpoints.length - 1}
					step="1"
					bind:value={checkpoint}
					aria-label="Training steps"
					aria-valuetext={number(sample.step) + ' steps'}
				/>
			</label>
			<div class="buttons">
				{#each [0, 1, checkpoints.length - 1] as i (i)}
					<button type="button" aria-pressed={i === checkpoint} onclick={() => (checkpoint = i)}
						>{i === 0 ? 'Before' : number(checkpoints[i]) + ' steps'}</button
					>
				{/each}
			</div>
			<p class="result">{gap.note}</p>
			<p>
				The slider replays {checkpoints.length} saved versions. The text stays fixed. Practice on other
				lines changes the model’s <strong>weights</strong>.
			</p>
			<p>
				A smaller chance for the right character costs a bigger penalty. The next lesson shows how
				to nudge the weights to bring the average penalty, or <strong>loss</strong>, down.
			</p>
			<details>
				<summary>How we compared them</summary>
				<p>
					<a href="{lesson}{route ? '&' : '?'}example={gap.before.length}-{sample.step}#predict"
						>Inspect character {gap.before.length} at step {number(sample.step)} in the training lesson</a
					>.
				</p>
				<p>
					Both learned from the first 90% of Tiny Shakespeare. This line is in the last 10%. The
					tiny model can use up to 32 characters. Each sees the real text so far.
				</p>
				<p>
					Each penalty is −ln(chance), with chance between 0 and 1. These examples show individual
					guesses. To judge a model, average over many unseen examples.
				</p>
			</details>
			<button type="button" class="reset" onclick={() => choose(index)}>Guess again</button>
		{/if}
	{:catch}
		<p>
			The training text didn’t load. <a href="{lesson}#predict">See the model’s saved guesses</a>.
		</p>
	{/await}
</div>

<style>
	.comparison {
		background: var(--surface);
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-md);
		margin-top: 20px;
		padding: 14px;
		line-height: 1.5;
		font-size: 0.925rem;
		container-type: inline-size;
	}
	.kicker {
		font-size: 0.77rem;
		letter-spacing: 0.045em;
		font-weight: 625;
		color: var(--topic-ink);
		text-transform: uppercase;
	}
	h3 {
		margin: 6px 0;
		font-size: 1.2rem;
	}
	p + p,
	details,
	.result {
		margin-top: 10px;
	}
	.buttons,
	.line {
		display: flex;
		align-items: center;
		gap: 6px;
		flex-wrap: wrap;
	}
	.buttons {
		margin-top: 10px;
	}
	button {
		cursor: pointer;
		flex: 1 1 max-content;
		min-height: 40px;
		padding: 8px 7px;
		font-size: 0.83rem;
		color: var(--text);
		background: var(--surface);
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-sm);
		font-weight: 550;
	}
	button:hover,
	button[aria-pressed='true'] {
		color: var(--topic-ink);
		border-color: var(--topic-ink);
	}
	button[aria-pressed='true'] {
		background: color-mix(in oklab, var(--topic-ink) 9%, var(--surface));
		box-shadow: inset 0 0 0 1px var(--topic-ink);
	}
	pre {
		padding: 10px 14px;
		background: var(--surface-2);
		border-radius: 8px;
		font: 600 1.25rem/1.5 var(--font-mono);
		white-space: pre-wrap;
		margin: 12px 0 0;
	}
	mark {
		background: var(--topic-ink);
		color: var(--bg);
		border-radius: 4px;
		padding: 2px 6px;
	}
	.line {
		justify-content: space-between;
		font-variant-numeric: tabular-nums;
	}
	.reading {
		border-top: 1px solid var(--border);
		padding: 10px 0;
		margin-top: 12px;
		font-variant-numeric: tabular-nums;
	}
	.reading strong:last-child {
		color: var(--topic-ink);
		font-size: 1.3rem;
	}
	.reading p,
	details {
		color: var(--text-muted);
		font-size: 0.86rem;
	}
	.track {
		height: 10px;
		background: var(--surface-2);
		border-radius: 6px;
		margin: 6px 0;
		overflow: hidden;
	}
	.track div {
		height: 100%;
		background: var(--topic-ink);
	}
	input {
		display: block;
		width: 100%;
		margin: 0;
		height: 32px;
		accent-color: var(--topic-ink);
	}
	.reset {
		border: 0;
		display: block;
		padding: 5px 0 0;
		color: var(--topic-ink);
		min-height: 34px;
		text-decoration: underline;
	}
	summary {
		cursor: pointer;
		color: var(--topic-ink);
	}
	@container (max-width:290px) {
		button {
			padding-inline: 6px;
			font-size: 0.78rem;
		}
	}
</style>
