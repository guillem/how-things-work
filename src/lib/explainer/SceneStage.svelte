<script lang="ts">
	/**
	 * Root of an explainer's illustration. Picks a scene component from
	 * `step.scene`, loads it on demand and cross-fades between scenes. Provides
	 * the shared `<defs>` (`#arrowhead`, `#glow`, `#soft-shadow`).
	 *
	 * Every scene receives the full `StageProps` and renders an SVG `<g>` in a
	 * 960 × 600 coordinate system.
	 */
	import type { Component } from 'svelte';
	import { fade } from 'svelte/transition';
	import type { SceneLoaders, StageProps } from './types';

	interface Props extends StageProps {
		/** Scene name (`step.scene`) → lazy import of its component, in narrative order. */
		scenes: SceneLoaders;
		/** Optional data to load with the requested diagram, never during speculative prefetch. */
		prepare?: (scene: string) => Promise<unknown> | undefined;
	}
	let props: Props = $props();

	// Scenes get explicit, individually-derived props rather than `{...props}`:
	// a spread is invalidated as a whole on every frame (because `t` changes),
	// which would re-run any `$effect` in a scene 60 times a second.
	const step = $derived(props.step);
	const index = $derived(props.index);
	const firstPass = $derived(props.firstPass);
	const t = $derived(props.t);
	const playing = $derived(props.playing);
	const reduced = $derived(props.reduced);
	const dark = $derived(props.dark);
	const params = $derived(props.params);
	const setParam = $derived(props.setParam);

	type SceneComponent = Component<StageProps>;
	const loaders = $derived(props.scenes);
	const prepare = $derived(props.prepare);
	const order = $derived(Object.keys(loaders));

	const scene = $derived(step.scene);
	// A → B → A can happen before the first A has finished fading. Give
	// each visit its own key so Svelte never resumes a retired group.
	// Steps within the same scene keep their shared animation state.
	const visit = $derived({ scene });

	// The old drawing remains visible during the fade. An SVG group doesn't
	// support HTMLElement.inert, so retire its controls as soon as the outro
	// starts, before the next scene can offer a second copy of the same handle.
	function fadeOut(node: SVGGElement) {
		const active = node.querySelector<HTMLElement | SVGElement>(':focus');
		active?.blur();
		node.setAttribute('data-leaving', '');
		node.setAttribute('aria-hidden', 'true');
		node.style.setProperty('interactivity', 'inert');
		node.style.pointerEvents = 'none';
		// Fallback for browsers without the CSS interactivity property.
		for (const control of node.querySelectorAll(
			'[tabindex], a[href], input, button, select, textarea'
		)) {
			control.setAttribute('tabindex', '-1');
		}
		// A global outro can start after the enclosing lesson (or its reading
		// mode) has been destroyed. Use the departing frame’s motion setting
		// without asking that destroyed component for its props.
		return fade(node, { duration: node.hasAttribute('data-still') ? 0 : 160 });
	}
	let loaded = $state<{ name: string; component: SceneComponent } | null>(null);
	let status = $state<'loading' | 'failed'>();

	$effect(() => {
		const name = scene;
		const load = loaders[name];
		if (!load) {
			status = 'failed';
			return;
		}
		let current = true;
		status = 'loading';
		Promise.all([load(), prepare?.(name)]).then(
			([m]) => {
				if (!current) return;
				loaded = { name, component: m.default };
				status = undefined;
				const next = loaders[order[order.indexOf(name) + 1]];
				next?.().catch(() => {
					// Only report the failure if the reader actually requests that scene.
				});
			},
			() => {
				if (current) status = 'failed';
			}
		);
		// A slower request (including its error) must never replace a newer scene.
		return () => {
			current = false;
		};
	});
</script>

<svg viewBox="0 0 960 600" xmlns="http://www.w3.org/2000/svg" class="stage-svg">
	<defs>
		<marker
			id="arrowhead"
			viewBox="0 0 10 10"
			refX="8"
			refY="5"
			markerWidth="7"
			markerHeight="7"
			orient="auto-start-reverse"
		>
			<path d="M1 1 L9 5 L1 9 Z" fill="context-stroke" />
		</marker>
		<filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
			<feGaussianBlur stdDeviation="3" result="blur" />
			<feMerge>
				<feMergeNode in="blur" />
				<feMergeNode in="SourceGraphic" />
			</feMerge>
		</filter>
		<filter id="soft-shadow" x="-20%" y="-20%" width="140%" height="140%">
			<feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#000" flood-opacity="0.18" />
		</filter>
	</defs>
	{#key visit}
		{#if loaded?.name === visit.scene}
			<g
				in:fade={{ duration: props.reduced ? 0 : 400, delay: props.reduced ? 0 : 120 }}
				data-still={props.reduced ? '' : undefined}
				out:fadeOut|global
			>
				<loaded.component
					{step}
					{firstPass}
					{index}
					{t}
					{playing}
					{reduced}
					{dark}
					{params}
					{setParam}
				/>
			</g>
		{/if}
	{/key}
</svg>

{#if status === 'failed'}
	<div class="message" role="alert">
		The diagram couldn’t load.
		<button type="button" onclick={() => location.reload()}>Reload this step</button>
	</div>
{:else if status === 'loading'}
	<div class="message pending" role="status">Loading diagram…</div>
{/if}

<style>
	.message {
		position: absolute;
		inset: 0;
		display: grid;
		place-content: center;
		justify-items: center;
		gap: 12px;
		background: var(--stage-bg);
		color: var(--text);
	}
	.pending {
		/* Avoid a flash between two already cached scenes. */
		animation: reveal 0s 250ms backwards;
	}
	@keyframes reveal {
		from {
			visibility: hidden;
		}
	}
	button {
		padding: 10px 16px;
		border: 1px solid currentColor;
		border-radius: var(--radius-md);
		background: var(--surface);
		color: var(--topic-ink);
		font: inherit;
		cursor: pointer;
	}
</style>
