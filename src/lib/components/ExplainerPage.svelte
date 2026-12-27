<script lang="ts">
	/**
	 * The page around an explainer: site header, title block (category and
	 * level from the catalogue), the explainer itself and the links to
	 * prerequisites, related topics and the topics that build on this one.
	 */
	import { onMount, type Snippet } from 'svelte';
	import { page } from '$app/state';
	import ModelMap from '#lib/ai-path/ModelMap.svelte';
	import LessonGuide from '#lib/ai-path/LessonGuide.svelte';
	import Continue from '#lib/ai-path/Continue.svelte';
	import {
		pathId,
		opening,
		bookmark,
		selection,
		routeFor,
		selectedSteps
	} from '#lib/ai-path/routes.ts';
	import SiteHeader from './SiteHeader.svelte';
	import SiteFooter from './SiteFooter.svelte';
	import TopicLinks from './TopicLinks.svelte';
	import PathStrip from './PathStrip.svelte';
	import { pathsFor } from '#lib/paths.ts';
	import {
		Explainer,
		type ExplainerSpec,
		type StageProps,
		type Step,
		type Params
	} from '#lib/explainer/index.ts';
	import { levelNames } from '#lib/catalog.ts';
	import { site } from '#lib/site.ts';
	import { topicBySlug } from '#lib/topics.ts';

	interface Props {
		spec: ExplainerSpec;
		stage: Snippet<[StageProps]>;
		initial?: Params;
	}
	let { spec, stage, initial }: Props = $props();

	const paths = $derived(pathsFor(spec.slug));
	const ai = $derived(paths.find((p) => p.id === pathId));
	// Static Pages serves the same HTML for all query strings. Wait for hydration
	// before choosing a reading or writing a bookmark for this visit.
	let mounted = $state(false);
	onMount(() => {
		mounted = true;
	});
	const route = $derived.by(() => {
		if (!mounted || !ai) return undefined;
		const requested = routeFor(page.url.searchParams.get('route'), spec.slug);
		const chosen = selection(spec.slug, requested);
		// An explicit link to an advanced step takes priority over a shorter route.
		const id = page.url.hash.slice(1);
		if (chosen && id && !chosen.steps.includes(id) && spec.steps.some((s) => s.id === id))
			return undefined;
		return requested;
	});
	const cut = $derived(selection(spec.slug, route));
	const goal = $derived(
		route?.id === 'assistant' || route?.id === 'change'
			? 'change'
			: route?.id === 'chat' || route?.id === 'run'
				? 'run'
				: 'learn'
	);
	const topic = $derived.by(() => {
		const t = topicBySlug.get(spec.slug);
		if (!t) throw new Error(`"${spec.slug}" is not registered in src/lib/topics.ts`);
		return t;
	});
</script>

<svelte:head>
	<title>{spec.title} — {site.name}</title>
	<meta name="description" content={spec.summary} />
	<meta property="og:title" content="{spec.title} — {site.name}" />
	<meta property="og:description" content={spec.summary} />
	<meta property="og:type" content="article" />
	<meta property="og:url" content="{site.url}{spec.slug}/" />
	<meta property="og:site_name" content={site.name} />
	<meta property="og:image" content="{site.url}og-image.png" />
	<meta name="twitter:card" content="summary" />
</svelte:head>

<SiteHeader back />

<main class="page topic-colors" style:--topic-accent={topic.accent}>
	<div class="opening" class:guided={paths.length > 0}>
		<header class="title">
			<p class="eyebrow">
				<span>{topic.category.name}</span>
				{#if cut}
					<span class="level">Essentials · {cut.steps.length} of {spec.steps.length} steps</span>
				{:else}
					<span class="level" title={levelNames[topic.entry.level]}>Level {topic.entry.level}</span>
				{/if}
			</p>
			<h1>{spec.title}</h1>
			<p class="summary">{cut?.goal ?? spec.summary}</p>
			{#if ai}<ModelMap slug={spec.slug} />{/if}
		</header>

		{#if paths.length}
			<div class="directions"><PathStrip slug={spec.slug} {paths} {route} /></div>
		{/if}
	</div>

	{#snippet extra(step: Step, params: Params, last: boolean)}
		<LessonGuide {spec} {step} {route} {params} {last} />
	{/snippet}
	{#snippet finish(params: Params)}
		{#if ai}<Continue slug={spec.slug} path={ai} {route} goal={params.goal} />{/if}
	{/snippet}
	{#key route?.id}
		<Explainer
			{spec}
			accent={topic.accent}
			{stage}
			selection={cut ? selectedSteps(spec, route) : undefined}
			bookmark={mounted ? bookmark(spec.slug, route) : undefined}
			initial={spec.slug === opening ? { goal } : initial}
			extra={ai ? extra : undefined}
			finish={ai ? finish : undefined}
		/>
	{/key}

	<TopicLinks slug={spec.slug} optional={!!cut} />
</main>

<SiteFooter />

<style>
	.page {
		max-width: var(--page-width, 1200px);
		margin: 0 auto;
		padding: 0 clamp(16px, 3vw, 32px);
	}
	.title {
		padding: clamp(24px, 4vw, 44px) 0 clamp(20px, 3vw, 32px);
		max-width: 760px;
	}
	.guided {
		padding: 20px 0;
	}
	.guided .title {
		padding: 0;
	}
	.directions {
		display: grid;
		gap: 12px;
		margin-top: 16px;
		min-width: 0;
	}
	/* Line up the path with the reading panel and leave the drawing in view. */
	@media (min-width: 961px) {
		.guided {
			display: grid;
			grid-template-columns: minmax(0, 1fr) 380px;
			gap: 24px;
			align-items: center;
			padding: clamp(20px, 3vw, 32px) 0;
		}
		.directions {
			margin: 0;
		}
	}
	.eyebrow {
		display: flex;
		gap: 12px;
		font-size: 0.8rem;
		font-weight: 500;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--topic-ink);
		margin-bottom: 6px;
	}
	.level {
		color: var(--text-faint);
		letter-spacing: 0.02em;
		text-transform: none;
	}
	.title h1 {
		font-size: clamp(1.8rem, 4vw, 2.6rem);
		letter-spacing: -0.025em;
		margin-bottom: 10px;
	}
	.summary {
		color: var(--text-muted);
		font-size: 1.05rem;
		text-wrap: pretty;
	}
</style>
