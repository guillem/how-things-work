<script lang="ts">
	import type { ExplainerSpec, Step, Params } from '#lib/explainer/index.ts';
	import { lengthOf, lessonUrl, pathUrl } from './links';
	import { opening, pathId, routeFor, selection, type Route } from './routes';
	import Prediction from './Prediction.svelte';
	import Exercise from './Exercise.svelte';
	import Decisions from './Decisions.svelte';
	import { byId, stops } from '#lib/paths.ts';
	import { topicBySlug } from '#lib/topics.ts';

	let {
		spec,
		step,
		route,
		params,
		last
	}: { spec: ExplainerSpec; step: Step; route?: Route; params: Params; last: boolean } = $props();
	const slug = $derived(spec.slug);
	const entry = $derived(selection(slug, route));
	const essentials = routeFor('essentials');
	// The introduction has three goals. Each practical goal also offers a
	// second stopping point without sending the reader back to the catalogue.
	const alternative = $derived(
		params.goal === 'run'
			? routeFor(route?.id === 'chat' ? 'run' : 'chat')
			: params.goal === 'change'
				? routeFor(route?.id === 'assistant' ? 'change' : 'assistant')
				: route
					? undefined
					: essentials
	);
	// Offer each deeper detour right where the shorter reading passes it.
	const detours = $derived.by(() => {
		if (!entry || !last || !route) return [];
		const all = stops(byId.get(pathId)!);
		const next = route.slugs[route.slugs.indexOf(slug) + 1];
		return all.slice(all.indexOf(slug) + 1, next ? all.indexOf(next) : undefined);
	});
</script>

{#if slug === 'agent-harnesses' && step.id === 'trace'}
	<Decisions {route} />
{/if}
{#if slug === 'prompting-and-evaluation' && step.id === 'job'}
	<div aria-live="polite">
		{#if params.prompt === 'instruction'}
			<p class="aside">
				Now it blames an incomplete load. The reader gave us no evidence for that either. Generating
				a reply also takes memory.
			</p>
		{:else if params.prompt === 'examples'}
			<p class="aside">
				<strong>Right label, weak tip.</strong> “Memory” sends the reader to the right lesson. The tip
				just repeats the problem. A useful next step would be to check whether the weights and the KV
				cache fit together.
			</p>
		{/if}
	</div>
{/if}
{#if step.prediction}
	<Prediction {...step.prediction} />
{/if}
{#if route?.id === 'essentials' && step.exercise}
	<Exercise {...step.exercise} {params} {step} />
{/if}
{#if entry && slug === 'fine-tuning' && step.id === 'before' && params.reveal}
	{#await import('./TuningCheck.svelte')}
		<p class="aside">Loading both recordings…</p>
	{:then module}
		<module.default />
	{:catch}
		<p class="aside">
			Compare the <a href={lessonUrl(slug, undefined, 'test')}>recorded test questions</a>.
		</p>
	{/await}
{/if}

{#if slug === 'ngram-text-models' && step.id === 'limits'}
	{#await import('./Shakespeare.svelte')}
		<p class="aside">Loading the Shakespeare comparison…</p>
	{:then module}
		<module.default {route} />
	{:catch}
		<p class="aside">
			The comparison couldn’t load. Try the <a
				href={lessonUrl('training-a-tiny-language-model', route, 'predict')}>recorded predictions</a
			>.
		</p>
	{/await}
{/if}
{#if route?.id === 'essentials' && step.comparison}
	<details class="compare">
		<summary>What changed, and what stayed fixed?</summary>
		<dl>
			<dt>Changed</dt>
			<dd>{step.comparison.changed}</dd>
			<dt>Stayed fixed</dt>
			<dd>{step.comparison.fixed}</dd>
		</dl>
	</details>
{/if}
{#if slug === opening && last}
	<p class="aside">
		{#if params.goal === 'run'}
			{route?.id === 'chat'
				? 'Follow the messages from Japan to France.'
				: 'Choose a file and follow a reply. All the examples work in your browser.'}
		{:else if params.goal === 'change'}
			{route?.id === 'assistant'
				? 'Give the help desk evidence and tools.'
				: 'Try a different prompt, then compare the same model before and after training.'}
		{:else if route}
			Essentials follows the key scenes. You can open every full lesson along the way.
		{:else}
			Continue through every lesson, including the maths and experiments.
		{/if}
		{#if alternative}
			<a class="alternative" href={lessonUrl(alternative.slugs[1], alternative)}>
				Or try {alternative.label} · {lengthOf(alternative.slugs.slice(1), alternative)} left
			</a>
		{/if}
		{#if route?.id === 'essentials' && params.goal !== 'learn'}
			<a class="alternative" href={lessonUrl(route.slugs[1], route)}>Continue Essentials →</a>
		{/if}
	</p>
{/if}
{#if detours.length}
	<details class="detours">
		<summary>Optional lessons · {detours.length}</summary>
		{#each detours as topic (topic)}
			<a href={lessonUrl(topic)}>{topicBySlug.get(topic)?.title} →</a>
		{/each}
	</details>
{/if}
{#if entry}
	<p class="more">
		<a href={lessonUrl(slug, undefined, step.id)}>Full lesson at this step</a> · {spec.steps.length} steps
	</p>
{:else if !route && selection(slug, essentials)?.steps.includes(step.id)}
	<p class="more">
		<a href={lessonUrl(slug, essentials, step.id)}>Read this step in Essentials</a>
	</p>
{/if}
{#if last && route && route.slugs.at(-1) === slug}
	<p class="aside">
		{#if route.id === 'chat'}
			You changed the text the model saw. <a href={lessonUrl('local-inference', routeFor('run'))}
				>Follow the reply</a
			> as it arrives.
		{:else if route.id === 'run'}
			You’ve followed a local run. <a
				href={lessonUrl('prompting-and-evaluation', routeFor('change'))}>Try changing its answer</a
			> with examples.
		{:else if route.id === 'change'}
			<a href={lessonUrl('lora-adapters')}>See what changed inside the model</a> or
			<a href={lessonUrl('retrieval-augmented-generation', routeFor('assistant'))}
				>give it evidence and tools</a
			>.
		{:else}
			<a href={pathUrl()}>Explore all 31 lessons</a> to follow the maths and the other experiments.
		{/if}
	</p>
{/if}

<style>
	.compare {
		margin-top: 16px;
		padding: 0 12px;
		border-left: 3px solid var(--topic-ink);
		background: var(--surface-2);
		border-radius: 0 var(--radius-md) var(--radius-md) 0;
		font-size: 0.94rem;
		line-height: 1.5;
	}
	.compare summary {
		padding: 11px 0;
		text-wrap: balance;
	}
	dl {
		margin: 0;
		padding-bottom: 12px;
	}
	dt {
		font-weight: 650;
	}
	dd {
		margin: 0;
		text-wrap: pretty;
	}
	dd + dt {
		margin-top: 8px;
	}
	.detours {
		font-size: 0.92rem;
		line-height: 1.45;
		margin-top: 16px;
	}
	.detours a {
		display: block;
		padding: 7px 0;
	}
	summary {
		padding: 8px 0;
		color: var(--topic-ink);
		font-weight: 560;
		cursor: pointer;
	}
	.aside,
	.more {
		font-size: 0.91rem;
		line-height: 1.48;
		color: var(--text-muted);
		margin-top: 16px;
		text-wrap: pretty;
	}
	.alternative {
		display: block;
		padding: 8px 0;
	}
	.more {
		font-size: 0.86rem;
	}
	a {
		color: var(--topic-ink);
	}
</style>
