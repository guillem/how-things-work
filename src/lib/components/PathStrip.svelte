<script lang="ts">
	/**
	 * Where this explainer sits on each reading path it belongs to: the path (back to its
	 * reading list), the chapter and stop, a row of dots for the stops, and the neighbours.
	 */
	import { lessonUrl, pathUrl } from '#lib/ai-path/links.ts';
	import {
		bookmark,
		readingList,
		routeFor,
		opening,
		pathId,
		type Route
	} from '#lib/ai-path/routes.ts';
	import { progress } from '#lib/progress.svelte.ts';
	import { entry } from '#lib/catalog.ts';
	import { type TopicPath, place, neighbours, stops } from '#lib/paths.ts';
	import { topicBySlug } from '#lib/topics.ts';

	let { slug, paths, route }: { slug: string; paths: TopicPath[]; route?: Route } = $props();
	const essential = $derived(routeFor('essentials', slug));
	// The header switches readings at their bookmarks. Inside the step the
	// reader can also choose to open this exact scene at the other depth.
	function resume(other?: Route) {
		const saved = progress.topics[bookmark(slug, other)];
		return lessonUrl(slug, other, saved && !saved.done ? saved.step : undefined);
	}
</script>

{#each paths as full (full.id)}
	{@const active = full.id === pathId ? route : undefined}
	{@const path = readingList(full, active)}
	{@const position = place(path, slug)!}
	{@const adjacent = neighbours(path, slug)}
	{@const all = stops(path)}
	<nav class="strip" aria-label="Path">
		<p class="where">
			<span class="kicker">Path</span>
			<a class="path" href={pathUrl(active, path.id)}>{path.title}</a>
		</p>
		{#if full.id === pathId}
			<div class="route">
				<strong>{active?.label ?? (essential ? 'All lessons' : 'Go deeper · optional')}</strong>
				{#if active}
					<a href={resume()}>All lessons</a>
				{:else if essential}
					<a href={resume(essential)}>Try Essentials</a>
				{:else}
					<a href={pathUrl(routeFor('essentials'))}>See Essentials</a>
				{/if}
			</div>
		{/if}
		<p class="where">
			<span>{position.chapter.title}</span>
			<span class="stop"
				><span class="sep" aria-hidden="true">·</span> Stop {position.index} of {all.length}</span
			>
		</p>
		{#if position.chapter.guide}<p class="guide">{position.chapter.guide}</p>{/if}
		<ol class="dots" aria-hidden="true">
			{#each path.chapters as chapter (chapter.slugs[0])}
				<li>
					{#each chapter.slugs as stop (stop)}
						<span
							class="dot"
							class:past={all.indexOf(stop) < position.index - 1}
							class:here={stop === slug}
						></span>
					{/each}
				</li>
			{/each}
		</ol>
		{#if adjacent.previous || adjacent.next}
			<div class="neighbours">
				{#each [{ label: 'Previous', slug: adjacent.previous }, { label: 'Next', slug: adjacent.next }] as neighbour (neighbour.label)}
					{#if neighbour.slug}
						{@const built = topicBySlug.get(neighbour.slug)}
						{@const label =
							!active && slug === opening && neighbour.label === 'Next'
								? 'Next in order'
								: neighbour.label}
						{#if built}
							<a
								class="neighbour {neighbour.label.toLowerCase()}"
								href={lessonUrl(neighbour.slug, active)}
								aria-label={`${label}: ${built.title}`}
							>
								<span class="label">
									{#if neighbour.label === 'Previous'}<span aria-hidden="true">←</span>{/if}
									{label}
									{#if neighbour.label === 'Next'}<span aria-hidden="true">→</span>{/if}
								</span>
								<span class="title">{built.title}</span>
							</a>
						{:else}
							<span class="neighbour {neighbour.label.toLowerCase()} later">
								<span class="label">{neighbour.label} · coming later</span>
								<span class="title">{entry(neighbour.slug).title}</span>
							</span>
						{/if}
					{/if}
				{/each}
			</div>
		{/if}
	</nav>
{/each}

<style>
	.strip {
		display: flex;
		flex-direction: column;
		gap: 8px;
		container-type: inline-size;
		line-height: 1.45;
		padding: 12px 16px 14px;
		border: 1px solid var(--border);
		border-left: 3px solid var(--topic-accent);
		border-radius: var(--radius-md);
		background: var(--surface);
		font-size: 0.92rem;
		color: var(--text-muted);
	}
	.where {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 2px 6px;
	}
	.route {
		display: flex;
		align-items: baseline;
		gap: 4px 12px;
		flex-wrap: wrap;
		font-size: 0.86rem;
	}
	.route strong {
		font-weight: 550;
		color: var(--text);
	}
	.route a {
		color: var(--topic-ink);
		text-underline-offset: 2px;
	}
	.where + .where {
		margin-top: -6px;
	}
	.kicker {
		font-size: 0.75rem;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--text-faint);
	}
	.path {
		font-weight: 600;
		color: var(--topic-ink);
	}
	.sep {
		color: var(--text-faint);
	}
	.stop {
		font-variant-numeric: tabular-nums;
	}
	.guide {
		color: var(--text);
		text-wrap: pretty;
	}
	/* One dot per stop, chapters set apart by a wider gap. */
	.dots {
		display: flex;
		flex-wrap: wrap;
		gap: 6px min(2cqi, 12px);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.dots li {
		display: flex;
		gap: min(0.8cqi, 4px);
	}
	.dot {
		width: min(2.1cqi, 8px);
		height: min(2.1cqi, 8px);
		border-radius: 50%;
		background: var(--border-strong);
	}
	.dot.past {
		background: color-mix(in oklab, var(--topic-accent) 45%, var(--surface));
	}
	.dot.here {
		background: var(--topic-accent);
		box-shadow: 0 0 0 3px color-mix(in oklab, var(--topic-accent) 25%, transparent);
	}
	.neighbours {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 12px;
		padding-top: 8px;
		border-top: 1px solid var(--border);
	}
	.neighbour {
		display: flex;
		flex-direction: column;
		gap: 1px;
		line-height: 1.35;
		overflow-wrap: anywhere;
		color: var(--text);
		text-decoration: none;
	}
	/* Next keeps to the right, also when it is the only neighbour. */
	.next {
		align-items: flex-end;
		grid-column: 2;
		text-align: right;
	}
	.neighbour:only-child {
		grid-column: 1 / -1;
	}
	.label {
		display: inline-flex;
		gap: 5px;
		font-size: 0.75rem;
		font-weight: 600;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--text-faint);
	}
	.title {
		font-weight: 500;
		color: var(--topic-ink);
		text-wrap: pretty;
	}
	a.neighbour:hover .title {
		text-decoration: underline;
	}
	.later .title {
		color: var(--text-muted);
	}
	@container (max-width:365px) {
		.neighbour {
			font-size: 0.875rem;
		}
	}
</style>
