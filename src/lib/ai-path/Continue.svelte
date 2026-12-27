<script lang="ts">
	import { neighbours, type TopicPath } from '#lib/paths.ts';
	import { topicBySlug } from '#lib/topics.ts';
	import type { ParamValue } from '#lib/explainer/index.ts';
	import { lengthOf, lessonUrl, pathUrl } from './links';
	import { opening, readingList, routeFor, type Route } from './routes';

	let {
		slug,
		path,
		route,
		goal
	}: { slug: string; path: TopicPath; route?: Route; goal?: ParamValue } = $props();

	const destination = $derived.by(() => {
		if (slug !== opening) return route;
		if (goal === 'run') return routeFor(route?.id === 'chat' ? 'chat' : 'run');
		if (goal === 'change') return routeFor(route?.id === 'assistant' ? 'assistant' : 'change');
		// A reader who picked the complete path can continue it here too.
		return route ? routeFor('essentials') : undefined;
	});
	const next = $derived(neighbours(readingList(path, destination), slug).next);
	const topic = $derived(next && topicBySlug.get(next));
	const remaining = $derived(
		slug === opening && destination ? lengthOf(destination.slugs.slice(1), destination) : ''
	);
</script>

<a class="continue" href={topic ? lessonUrl(topic.slug, destination) : pathUrl(destination)}>
	<span
		>{slug === opening && destination
			? destination.label
			: topic
				? 'Next lesson'
				: 'Back to the path'}{#if remaining}
			· {remaining} left{/if}
		<span aria-hidden="true">→</span></span
	>
	<strong>{topic ? topic.title : (route?.label ?? path.title)}</strong>
</a>

<style>
	.continue {
		flex: 2;
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		text-align: center;
		padding: 10px 12px;
		border-radius: var(--radius-md);
		background: var(--topic-ink);
		color: var(--bg);
		line-height: 1.35;
		font-size: 0.92rem;
		gap: 3px;
	}
	.continue > span {
		font-size: 0.77rem;
		font-weight: 540;
	}
	strong {
		font-weight: 620;
	}
	.continue:hover {
		background: color-mix(in oklab, var(--topic-ink) 85%, var(--text));
	}
</style>
