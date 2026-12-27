<script lang="ts">
	import Prediction from './Prediction.svelte';
	import { lessonUrl } from './links';
	import type { Route } from './routes';
	let { route }: { route?: Route } = $props();

	const choices = ['Change the prompt', 'Fine-tune', 'Look it up', 'Call a tool'];
	const cases = [
		{
			question:
				'A help article changed this morning. The answer must quote today’s version. Which change gives the model the evidence?',
			answer: 2,
			why: 'Retrieve the current article and include it in the prompt. Check the quote against the source, including its units.',
			slug: 'retrieval-augmented-generation',
			step: 'context',
			link: 'Compare the two passages'
		},
		{
			question:
				'For one conversation, you want a label, a vertical bar and a tip. What is the simplest thing to try first?',
			answer: 0,
			why: 'Give the instruction and a worked example. Check both the format and the chosen lesson. If software requires a fixed structure, validate that structure too.',
			slug: 'prompting-and-evaluation',
			step: 'examples',
			link: 'Inspect the examples'
		},
		{
			question:
				'The help desk needs the same routing behaviour every day. Long example prompts cost too much and you have 80 reviewed chats. What could you train and test?',
			answer: 1,
			why: 'Use the chats to train a small adapter. Compare it with the original on unseen questions. Our adapter got 9 of 15 right, so a tidy reply still needs checking.',
			slug: 'fine-tuning',
			step: 'choice',
			link: 'Choose a checkpoint'
		},
		{
			question:
				'A reader wants the exact memory for a new number of slots. No article contains this total. What should the app do?',
			answer: 3,
			why: 'Check the inputs and run the calculator. For 4,096 slots the reference returns 90 MiB. If the file itself changed, run its tests too.',
			slug: 'tool-calling',
			step: 'return',
			link: 'Follow the result back'
		}
	];
	let current = $state(0);
	const item = $derived(cases[current]);
</script>

<div class="decisions">
	<h3>What would you change?</h3>
	<label
		>Help desk case
		<select bind:value={current}>
			{#each ['A changed fact', 'One reply', 'A recurring task', 'An exact number'] as name, i (name)}
				<option value={i}>{i + 1} · {name}</option>
			{/each}
		</select>
	</label>
	{#key current}
		<Prediction {choices} question={item.question} answer={item.answer} why={item.why} />
	{/key}
	<div class="actions">
		<a href={lessonUrl(item.slug, route?.slugs.includes(item.slug) ? route : undefined, item.step)}
			>{item.link}</a
		>
		<button type="button" onclick={() => (current = (current + 1) % cases.length)}
			>{current === cases.length - 1 ? 'Start again' : 'Next case'}
			<span aria-hidden="true">→</span></button
		>
	</div>
</div>

<style>
	.decisions {
		margin-top: 22px;
		border-top: 1px solid var(--border-strong);
		padding-top: 16px;
	}
	h3 {
		font-size: 1.13rem;
		margin-bottom: 12px;
	}
	label,
	.actions {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		flex-wrap: wrap;
		font-size: 0.875rem;
	}
	select,
	button {
		padding: 9px;
		border-radius: var(--radius-sm);
		border: 1px solid var(--border-strong);
		color: var(--text);
		background: var(--surface);
		font: inherit;
		cursor: pointer;
	}
	.actions {
		margin-top: 10px;
	}
	a,
	button {
		font-weight: 550;
		color: var(--topic-ink);
	}
</style>
