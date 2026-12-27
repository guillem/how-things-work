<script lang="ts">
	import type { Step } from '#lib/explainer/index.ts';
	let { question, choices, answer, why }: NonNullable<Step['prediction']> = $props();
	let guess = $state<number>();
	let first: HTMLDivElement;
	function reset() {
		guess = undefined;
		first.querySelector('button')?.focus();
	}
</script>

<fieldset class="prediction">
	<legend>Make a prediction</legend>
	<p>{question}</p>
	<div class="options" bind:this={first}>
		{#each choices as choice, i (choice)}
			<button type="button" aria-pressed={guess === i} onclick={() => (guess = i)}>{choice}</button>
		{/each}
	</div>
	<div class="feedback" aria-live="polite" aria-atomic="true">
		{#if guess !== undefined}
			<strong>{guess === answer ? 'Correct.' : 'Try a different choice.'}</strong> {why}
		{/if}
	</div>
	{#if guess !== undefined}
		<button class="reset" type="button" onclick={reset}>Try again</button>
	{/if}
</fieldset>

<style>
	fieldset {
		margin: 18px 0 0;
		padding: 12px 14px;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-md);
		background: var(--surface);
		min-inline-size: 0;
		font-size: 0.94rem;
		line-height: 1.5;
	}
	legend {
		color: var(--topic-ink);
		font-weight: 620;
		font-size: 0.82rem;
		padding: 0 6px;
	}
	p {
		text-wrap: pretty;
	}
	.options {
		display: flex;
		gap: 6px;
		flex-wrap: wrap;
		margin-top: 10px;
	}
	button {
		cursor: pointer;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-sm);
		font-size: 0.87rem;
		font-weight: 560;
		background: var(--surface);
		padding: 9px 10px;
		line-height: 1.3;
		min-height: 40px;
	}
	.options button {
		flex: 1 1 max-content;
	}
	button:hover,
	button[aria-pressed='true'] {
		border-color: var(--topic-ink);
		color: var(--topic-ink);
	}
	button[aria-pressed='true'] {
		background: color-mix(in oklab, var(--topic-ink) 9%, var(--surface));
		box-shadow: inset 0 0 0 1px var(--topic-ink);
	}
	.feedback:not(:empty) {
		margin-top: 12px;
	}
	.reset {
		border: none;
		background: none;
		text-decoration: underline;
		text-underline-offset: 0.2em;
		color: var(--topic-ink);
		padding: 6px 0;
		min-height: 32px;
	}
</style>
