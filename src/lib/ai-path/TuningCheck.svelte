<script lang="ts">
	import { checks, items } from '#lib/local-assistant/routing.ts';
	import tuning from '#lib/local-assistant/tuning.json' with { type: 'json' };
</script>

<section aria-label="Compare the tuned replies" aria-live="polite">
	<h3>One reply, two different jobs</h3>
	{#each [0, 15] as index (index)}
		{@const item = items[index]}
		{@const answer = tuning.answers[index]}
		{@const result = checks(answer, item.label)}
		<article>
			<strong>{index ? 'Test ' + index : 'Demo · outside the test'}</strong>
			<p>{item.question}</p>
			<details>
				<summary>Before training</summary>
				<p class="reply">{item.instruction.text}</p>
				{#if !item.instruction.ended}
					<small>Stopped at the {item.instruction.chosen}-token limit.</small>
				{/if}
			</details>
			<strong>After training</strong>
			<p class="reply">{answer.text}</p>
			<b
				>{result.format ? 'Right format' : 'Wrong format'} · {result.route
					? 'right lesson'
					: 'wrong lesson'}</b
			>
			<p>Expected <strong>{item.label}</strong>.</p>
		</article>
	{/each}
	<p>
		The second reader wants to open a saved file offline. A tip about memory won’t help them find
		it.
	</p>
</section>

<style>
	section {
		margin-top: 16px;
		font-size: 0.94rem;
		line-height: 1.5;
	}
	h3 {
		font-size: 1rem;
	}
	article {
		padding: 12px;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-md);
		margin: 10px 0;
	}
	details,
	.reply {
		margin: 8px 0;
	}
	summary {
		color: var(--topic-ink);
		cursor: pointer;
	}
	.reply {
		padding: 6px 10px;
		border-left: 3px solid var(--topic-ink);
		background: var(--surface-2);
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
</style>
