<script lang="ts">
	/** All the matches on a phone, in the same order as the wide chart. */
	import type { Neighbour } from '../embeddings';

	let { words, close = null }: { words: Neighbour[]; close?: Set<string> | null } = $props();
</script>

<div class="key">
	Nearest by cosine
	{#if close}
		· ● also close on this map{/if}
</div>
<ol aria-label="Nearest by cosine" class:long={words.some((n) => n.word.length > 11)}>
	{#each words as n, i (n.word)}
		<li>
			<span class="rank">{i + 1}.</span>
			<span>
				{#if close?.has(n.word)}<span aria-label="Close on the map" role="img">●</span>{/if}
				{n.word}
			</span>
			<strong>{n.cos.toFixed(2).replace(/^-/, '−')}</strong>
		</li>
	{/each}
</ol>

<style>
	.key {
		margin: 8px 0 3px;
		color: var(--text-muted);
		font-size: 0.75rem;
	}
	ol {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(126px, 100%), 1fr));
		gap: 4px 16px;
		padding: 0;
		margin: 0;
		list-style: none;
		font-size: 0.8125rem;
	}
	li {
		display: grid;
		grid-template-columns: auto 1fr auto;
		column-gap: 4px;
		overflow-wrap: anywhere;
	}
	ol.long {
		grid-template-columns: repeat(auto-fit, minmax(min(158px, 100%), 1fr));
	}
	.rank {
		color: var(--text-muted);
	}
	li:first-child {
		color: var(--topic-ink);
		font-weight: 600;
	}
</style>
