<script lang="ts">
	import type { Params, Step } from '#lib/explainer/index.ts';
	import Feedback from './Feedback.svelte';

	let {
		goal,
		hint,
		check,
		params,
		step
	}: NonNullable<Step['exercise']> & { params: Params; step: Step } = $props();
	const id = $props.id();
	let showHint = $state(false);
	// Params are primitive values. A fresh snapshot invalidates the verdict as
	// soon as anything changes, even if the reader returns to the same settings.
	const inputs = $derived({ ...params });
	let submitted = $state.raw<Params>();
	const result = $derived(submitted === inputs ? check(inputs, step) : undefined);
</script>

<fieldset>
	<legend>Your turn</legend>
	<p>{goal}</p>
	<div class="actions">
		<button type="button" class="check" onclick={() => (submitted = inputs)}>Check my work</button>
		<button
			type="button"
			aria-expanded={showHint}
			aria-controls={id}
			onclick={() => (showHint = !showHint)}
		>
			{showHint ? 'Hide hint' : 'Show hint'}
		</button>
	</div>
	<Feedback {id} message={showHint ? hint : undefined} />
	<Feedback lead={result?.ok ? 'Goal met.' : 'Try again.'} message={result?.message} />
</fieldset>

<style>
	fieldset {
		min-inline-size: 0;
		margin: 18px 0 0;
		padding: 12px 14px;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-md);
		background: var(--surface);
		font-size: 0.94rem;
		line-height: 1.5;
	}
	legend {
		padding: 0 6px;
		color: var(--topic-ink);
		font-size: 0.82rem;
		font-weight: 620;
	}
	p {
		text-wrap: pretty;
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin-top: 10px;
	}
	button {
		min-height: 44px;
		padding: 8px 10px;
		background: none;
		border: 1px solid transparent;
		border-radius: var(--radius-sm);
		color: var(--topic-ink);
		font-size: 0.87rem;
		font-weight: 600;
		cursor: pointer;
	}
	.check,
	button:hover {
		border-color: var(--topic-ink);
		background: color-mix(in oklab, var(--topic-ink) 8%, var(--surface));
	}
</style>
