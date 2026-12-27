<script lang="ts">
	import { onMount, tick, untrack, type Snippet } from 'svelte';
	import { fly } from 'svelte/transition';
	import { prefersReducedMotion } from 'svelte/motion';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { theme } from '#lib/theme.svelte.ts';
	import { progress as readingProgress } from '#lib/progress.svelte.ts';
	import { Clock } from './clock.svelte';
	import { glossary } from './glossary';
	import Controls from './Controls.svelte';
	import ParamControls from './ParamControls.svelte';
	import Command from './Command.svelte';
	import type { ExplainerSpec, Params, ParamValue, StageProps, Step } from './types';
	import { Readouts, provideReadouts } from './readouts.svelte';
	import ReadoutPanel from './ReadoutPanel.svelte';

	interface Props {
		spec: ExplainerSpec;
		/** Accent colour for this explainer (progress, buttons, highlights). */
		accent?: string;
		/** Renders the animated illustration for the current frame. */
		stage: Snippet<[StageProps]>;
		/** A guided reading can focus the controls on one example across several steps. */
		selection?: Step[];
		bookmark?: string;
		initial?: Params;
		extra?: Snippet<[Step, Params, boolean]>;
		finish?: Snippet<[Params]>;
	}
	let {
		spec,
		accent = 'var(--accent)',
		stage,
		selection,
		bookmark,
		initial,
		extra,
		finish
	}: Props = $props();

	const steps = $derived(selection ?? spec.steps);
	const chapters = $derived(
		selection ? spec.chapters.filter((c) => steps.some((s) => s.chapter === c.id)) : spec.chapters
	);
	const DEFAULT_DURATION = 14;

	// ---- state ---------------------------------------------------------------
	// Prerendered controls must not accept input before their handlers are attached.
	let ready = $state(false);
	let index = $state(0);
	let autoAdvance = $state(false);
	let fullscreen = $state(false);
	let help: HTMLDialogElement;
	let showHelp = $state(false);
	let notesOpen = $state(false);
	let motionRequested = $state(false);
	let visible = $state(true);
	let cardHeight = $state(0);
	let windowHeight = $state(0);
	let root: HTMLElement;
	let panel: HTMLElement;

	const clock = new Clock();

	// Scenes' <Readout>s, listed as HTML under the stage on narrow screens.
	const readouts = new Readouts();
	provideReadouts(readouts);

	// Control values persist across steps so that a slider keeps its value when
	// the reader comes back to it.
	const params: Params = $state(
		untrack(() => {
			const defaults: Params = {};
			// A selected scene can share parameters with a step outside the selection.
			// Apply the short reading's choices last, including defaults for
			// shared controls. Opening the notes must never restart an experiment.
			const groups = [
				...spec.steps.map((s) => s.controls),
				...(selection ?? []).map((s) => s.essentialControls)
			];
			for (const group of groups) {
				for (const control of group ?? []) {
					defaults[control.id] = control.type === 'action' ? 0 : control.default;
				}
			}
			return { ...defaults, ...initial };
		})
	);

	const step = $derived(steps[index]);
	const brief = $derived(selection && step.essential);
	const controls = $derived((selection && step.essentialControls) ?? step.controls);
	// The HTML panel sits outside the fading SVG. Retire its fields as soon
	// as the diagram changes, without disturbing shared controls on steps
	// that animate the same scene.
	let panelScene: string | undefined;
	$effect.pre(() => {
		if (step.scene === panelScene) return;
		panelScene = step.scene;
		readouts.entries.clear();
	});

	const chapter = $derived(spec.chapters.find((c) => c.id === step.chapter));
	const chapterSteps = $derived(steps.filter((s) => s.chapter === step.chapter));
	const reduced = $derived(prefersReducedMotion.current && !motionRequested);
	const playing = $derived(clock.playing && !reduced && !showHelp && visible);
	const stageProps = $derived<StageProps>({
		step,
		index: selection ? spec.steps.indexOf(step) : index,
		firstPass: Boolean(brief && !notesOpen),
		t: reduced ? 2.5 : clock.t,
		playing,
		reduced,
		dark: theme.current === 'dark',
		params,
		setParam
	});
	function setParam(id: string, value: ParamValue) {
		params[id] = value;
	}

	// ---- navigation ----------------------------------------------------------
	function go(i: number, { announce = true } = {}) {
		const next = Math.max(0, Math.min(steps.length - 1, i));
		if (next === index) return;
		index = next;
		notesOpen = false;
		clock.reset();
		if (announce) {
			syncHash();
			void revealStep(panel.contains(document.activeElement));
		}
	}

	async function revealStep(fromPanel: boolean) {
		// Moving on at the end of a long step can otherwise leave the new
		// heading behind the pinned diagram. Leave deep links and history alone.
		await tick();
		if (!root?.isConnected) return;
		if (fromPanel) panel.querySelector('h2')?.focus({ preventScroll: true });
		if (fullscreen) {
			root.scrollTop = 0;
			panel.scrollTop = 0;
		} else if (root.getBoundingClientRect().top < 60) {
			root.scrollIntoView({ block: 'start', behavior: 'instant' });
		}
	}
	const prev = () => go(index - 1);
	const next = () => go(index + 1);
	function restart() {
		clock.reset();
		clock.playing = !reduced;
		if (index !== 0) go(0);
	}
	function togglePlayback() {
		if (reduced) {
			// A deliberate Play opts this explainer into motion. Pause then holds
			// the chosen frame, just as it does without a system preference.
			motionRequested = true;
			clock.reset();
			clock.playing = true;
		} else clock.playing = !clock.playing;
	}

	function toggleHelp() {
		if (help.open) help.close();
		else {
			help.showModal();
			showHelp = true;
		}
	}

	function syncHash() {
		const hash = `#${steps[index].id}`;
		// A shallow navigation: the address bar changes, the page is not reloaded.
		if (location.hash !== hash) goto(hash, { shallow: true, replace: true, state: {} });
	}

	function indexFromHash(hash: string) {
		const id = hash.replace(/^#/, '');
		const i = steps.findIndex((s) => s.id === id);
		return i >= 0 ? i : null;
	}

	// Keep the step in sync with the URL hash (deep links, back/forward). Only a
	// change of the hash may move the step: `index` is read untracked, because
	// our own shallow navigations do not update `page.url`, so reacting to an
	// index change here would snap the step back to the hash the page was
	// opened with.
	$effect(() => {
		const i = indexFromHash(page.url.hash);
		untrack(() => {
			if (i !== null && i !== index) go(i, { announce: false });
		});
	});

	// Remember where the reader is (this browser only); reaching the last step
	// marks the explainer done.
	$effect(() => {
		const id = step.id;
		const last = index === steps.length - 1;
		const key = bookmark;
		if (key) untrack(() => readingProgress.visit(key, id, last));
	});

	// ---- auto-advance --------------------------------------------------------
	$effect(() => {
		if (!autoAdvance || !playing) return;
		const duration = step.duration ?? DEFAULT_DURATION;
		if (clock.t >= duration) {
			if (index < steps.length - 1) next();
			else autoAdvance = false;
		}
	});

	// ---- clock lifecycle -----------------------------------------------------
	$effect(() => {
		motionRequested = false;
		if (prefersReducedMotion.current) {
			clock.playing = false;
			autoAdvance = false;
		}
	});

	$effect(() => {
		if (!playing) return;
		clock.start();
		return () => clock.stop();
	});

	onMount(() => {
		ready = true;
		const onVisibility = () => (visible = !document.hidden);
		onVisibility();
		document.addEventListener('visibilitychange', onVisibility);
		const onFs = () => (fullscreen = document.fullscreenElement === root);
		document.addEventListener('fullscreenchange', onFs);
		return () => {
			document.removeEventListener('visibilitychange', onVisibility);
			document.removeEventListener('fullscreenchange', onFs);
		};
	});

	// ---- keyboard ------------------------------------------------------------
	function onKeydown(event: KeyboardEvent) {
		if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
		if (help.open) {
			if (event.key === '?' || event.key === 'Escape') {
				event.preventDefault();
				help.close();
			}
			return;
		}
		const target = event.target as HTMLElement | null;
		const tag = target?.tagName;
		const typing =
			tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable;
		if (typing && !(tag === 'INPUT' && (target as HTMLInputElement).type === 'range')) return;
		// Sliders (range inputs, and draggable handles in a scene with role="slider")
		// use the arrow, Home and End keys themselves.
		const slider = tag === 'INPUT' || target?.getAttribute('role') === 'slider';
		if (target?.matches('.controls button[role="radio"]') && event.key.startsWith('Arrow')) {
			const group = target.closest('[role="radiogroup"]');
			if (!group) return;
			const options = Array.from(group.querySelectorAll<HTMLButtonElement>('button:enabled'));
			const current = options.findIndex((option) => option === target);
			const delta = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1;
			const option = options[(current + delta + options.length) % options.length];
			event.preventDefault();
			option.focus();
			option.click();
			return;
		}
		switch (event.key) {
			case 'ArrowRight':
			case 'PageDown':
			case 'j':
				if (slider) return; // let the slider handle arrows
				next();
				break;
			case 'ArrowLeft':
			case 'PageUp':
			case 'k':
				if (slider) return;
				prev();
				break;
			case 'Home':
				if (slider) return; // let the slider jump to its minimum
				go(0);
				break;
			case 'End':
				if (slider) return;
				go(steps.length - 1);
				break;
			case ' ':
				if (tag === 'BUTTON' || tag === 'SUMMARY' || tag === 'A' || slider) return;
				togglePlayback();
				break;
			case 'r':
				restart();
				break;
			case 'a':
				autoAdvance = !autoAdvance;
				break;
			case 'f':
				toggleFullscreen();
				break;
			case '?':
				toggleHelp();
				break;
			default:
				return;
		}
		event.preventDefault();
	}

	function toggleFullscreen() {
		if (document.fullscreenElement) document.exitFullscreen();
		else root.requestFullscreen?.();
	}

	const progress = $derived((index + 1) / steps.length);
</script>

<svelte:window onkeydown={onKeydown} bind:innerHeight={windowHeight} />

<div
	class="explainer"
	class:reduced
	bind:this={root}
	style:--explainer-accent={accent}
	style:--explainer-progress={progress}
>
	<div
		class="stage-card"
		bind:clientHeight={cardHeight}
		class:tall={step.freeScroll || cardHeight > windowHeight - 220}
	>
		<div class="progress" aria-hidden="true">
			{#each chapters as c (c.id)}
				{@const count = steps.filter((s) => s.chapter === c.id).length}
				{@const firstIndex = steps.findIndex((s) => s.chapter === c.id)}
				{@const done = Math.max(0, Math.min(count, index + 1 - firstIndex))}
				<span class="segment" style:flex={count} title={c.title}>
					<span class="fill" style:transform="scaleX({done / count})"></span>
				</span>
			{/each}
		</div>
		<!-- A group, not an image: scenes may contain draggable handles. -->
		<div class="stage" role="group" aria-label="Animation: {step.title}">
			{@render stage(stageProps)}
		</div>
		{#if readouts.out && readouts.size}
			<ReadoutPanel {readouts} />
		{/if}
		<Controls
			{ready}
			{index}
			total={steps.length}
			playing={clock.playing && !reduced}
			speed={clock.speed}
			{autoAdvance}
			{fullscreen}
			onprev={prev}
			onnext={next}
			onrestart={restart}
			ontoggle={togglePlayback}
			onspeed={(s) => (clock.speed = s)}
			onauto={() => (autoAdvance = !autoAdvance)}
			onfullscreen={toggleFullscreen}
			onhelp={toggleHelp}
		/>
		<dialog
			class="help"
			aria-label="Keyboard shortcuts"
			bind:this={help}
			onclose={() => (showHelp = false)}
		>
			<div class="help-card">
				<header>
					<h3>Keyboard shortcuts</h3>
					<button type="button" class="close" aria-label="Close shortcuts" onclick={toggleHelp}
						>×</button
					>
				</header>
				<dl>
					<dt><kbd>→</kbd> <kbd>J</kbd></dt>
					<dd>Next step</dd>
					<dt><kbd>←</kbd> <kbd>K</kbd></dt>
					<dd>Previous step</dd>
					<dt><kbd>Space</kbd></dt>
					<dd>Play / pause</dd>
					<dt><kbd>A</kbd></dt>
					<dd>Auto-advance steps</dd>
					<dt><kbd>R</kbd></dt>
					<dd>Restart</dd>
					<dt><kbd>F</kbd></dt>
					<dd>Full screen</dd>
					<dt><kbd>Home</kbd> <kbd>End</kbd></dt>
					<dd>First / last step</dd>
					<dt><kbd>?</kbd></dt>
					<dd>Toggle this help</dd>
				</dl>
			</div>
			<button
				type="button"
				class="help-backdrop"
				tabindex="-1"
				aria-label="Dismiss"
				onclick={toggleHelp}
			></button>
		</dialog>
	</div>

	<aside class="panel" bind:this={panel} style:--card-height="{cardHeight}px">
		{#key index}
			<div class="step" use:glossary in:fly={{ y: 10, duration: reduced ? 0 : 260 }}>
				<p class="eyebrow">
					<span class="chapter">{chapter?.title}</span>
					<span class="pos">
						{chapterSteps.indexOf(step) + 1} of {chapterSteps.length}
					</span>
				</p>
				<h2 tabindex="-1">{step.title}</h2>
				<!-- Narrative is authored in this repository, not user input. -->
				<!-- eslint-disable-next-line svelte/no-at-html-tags -->
				<div class="body">{@html brief ?? step.body}</div>
				{#if controls?.length}
					<ParamControls {ready} {controls} {params} />
				{/if}
				{#if step.command}
					{@const text =
						typeof step.command.text === 'string' ? step.command.text : step.command.text(params)}
					{#key text}
						<Command label={step.command.label} {text} {ready} />
					{/key}
				{/if}
				{@render extra?.(step, params, index === steps.length - 1)}
				{#if brief || step.notes}
					<details class="notes" bind:open={notesOpen}>
						<summary>Go deeper</summary>
						<!-- eslint-disable-next-line svelte/no-at-html-tags -->
						<div class="body">{@html (brief ? step.body : '') + (step.notes ?? '')}</div>
					</details>
				{/if}
			</div>
		{/key}

		<div class="panel-nav">
			<button type="button" class="nav-btn" onclick={prev} disabled={!ready || index === 0}>
				<span aria-hidden="true">←</span> Previous
			</button>
			{#if finish && index === steps.length - 1}
				{@render finish(params)}
			{:else}
				<button
					type="button"
					class="nav-btn primary"
					onclick={next}
					disabled={!ready || index === steps.length - 1}
				>
					Next <span aria-hidden="true">→</span>
				</button>
			{/if}
		</div>

		<nav class="contents" aria-label="Steps">
			<details>
				<summary>Contents</summary>
				<ol>
					{#each chapters as c (c.id)}
						<li class="chapter-item">
							<span class="chapter-title">{c.title}</span>
							<ol>
								{#each steps as s, i (s.id)}
									{#if s.chapter === c.id}
										<li>
											<button
												type="button"
												disabled={!ready}
												class:current={i === index}
												class:done={i < index}
												aria-current={i === index ? 'step' : undefined}
												onclick={() => go(i)}
											>
												<span class="n">{i + 1}</span>
												{s.title}
											</button>
										</li>
									{/if}
								{/each}
							</ol>
						</li>
					{/each}
				</ol>
			</details>
		</nav>
	</aside>
</div>

<style>
	.explainer {
		--panel-width: 380px;
		scroll-margin-top: 76px;
		display: grid;
		grid-template-columns: minmax(0, 1fr) var(--panel-width);
		gap: 24px;
		align-items: start;
	}

	/* ---- stage ---- */
	.stage-card {
		container: stage / inline-size;
		position: sticky;
		top: 76px;
		/* Never taller than the viewport: in short windows the stage shrinks and
		   the SVG letterboxes, so the controls stay reachable. */
		max-height: calc(100vh - 92px);
		max-height: calc(100dvh - 92px);
		display: flex;
		flex-direction: column;
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		background: var(--surface);
		box-shadow: var(--shadow-md);
		overflow: hidden;
	}
	.stage-card > :global(.controls) {
		flex: 0 0 auto;
	}
	.progress {
		flex: 0 0 auto;
		display: flex;
		gap: 3px;
		height: 4px;
		padding: 0;
		background: var(--surface);
	}
	.segment {
		position: relative;
		display: block;
		height: 100%;
		background: var(--surface-3);
		overflow: hidden;
	}
	.segment .fill {
		position: absolute;
		inset: 0;
		background: var(--explainer-accent);
		transform-origin: left;
		transition: transform 0.4s var(--ease-out);
	}
	.stage {
		position: relative;
		flex: 1 1 auto;
		min-height: 0;
		aspect-ratio: 16 / 10;
		background: var(--stage-bg);
		overflow: hidden;
		user-select: none;
	}
	/* Text inherits the font and ink from the <svg>, so a `font-size` or `fill` attribute on a
	   <text> (and `<Label size>`) still wins: a rule on `text` itself would override them. */
	.stage :global(svg) {
		display: block;
		width: 100%;
		height: 100%;
		font-family: var(--font-sans);
		font-size: 13px;
		fill: var(--stage-ink);
	}
	.stage :global(text.muted) {
		fill: var(--stage-ink-muted);
	}
	.stage :global(.halo) {
		paint-order: stroke;
		stroke: var(--stage-bg);
		stroke-width: 3.5px;
		stroke-linejoin: round;
	}

	/* ---- help overlay ---- */
	.help[open] {
		position: fixed;
		inset: 0;
		width: 100%;
		height: 100%;
		max-width: none;
		max-height: none;
		margin: 0;
		padding: 12px;
		border: none;
		background: transparent;
		color: var(--text);
		display: grid;
		grid-template-rows: minmax(0, 1fr);
		place-items: center;
	}
	.help::backdrop {
		background: color-mix(in oklab, var(--bg) 70%, transparent);
		backdrop-filter: blur(4px);
	}
	.help-backdrop {
		position: absolute;
		inset: 0;
		border: 0;
		background: transparent;
		cursor: pointer;
	}
	.help-card {
		position: relative;
		z-index: 1;
		width: min(320px, 100%);
		max-height: 100%;
		overflow: auto;
		padding: 12px 20px 20px;
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		background: var(--surface);
		box-shadow: var(--shadow-lg);
	}
	.help-card header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 12px;
	}
	.close {
		width: 36px;
		height: 36px;
		border: 0;
		border-radius: 50%;
		background: var(--surface-2);
		font-size: 1.35rem;
		cursor: pointer;
	}
	.help-card h3 {
		font-size: 1rem;
	}
	.help-card dl {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 8px 16px;
		margin: 0;
		font-size: 0.9rem;
	}
	.help-card dt {
		display: flex;
		gap: 4px;
	}
	.help-card dd {
		margin: 0;
		color: var(--text-muted);
	}

	/* ---- panel ---- */
	.panel {
		--panel-inset: 76px;
		display: flex;
		flex-direction: column;
		gap: 20px;
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.panel :global(:focus-visible) {
		scroll-margin-top: var(--panel-inset);
	}
	.eyebrow {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		font-size: 0.8rem;
		font-weight: 500;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--topic-ink);
		margin-bottom: 8px;
	}
	.eyebrow .pos {
		color: var(--text-faint);
		font-variant-numeric: tabular-nums;
	}
	.panel h2 {
		font-size: 1.5rem;
		margin-bottom: 12px;
	}
	.body {
		font-size: 1.02rem;
		color: var(--text);
	}
	.body :global(p) {
		margin: 0 0 0.9em;
	}
	.body :global(p:last-child) {
		margin-bottom: 0;
	}
	.body :global(ul),
	.body :global(ol) {
		margin: 0 0 0.9em;
		padding-left: 1.3em;
	}
	.body :global(li) {
		margin-bottom: 0.3em;
	}
	.body :global(strong) {
		font-weight: 600;
	}
	.body :global(dfn[data-def]) {
		position: relative;
		font-style: normal;
		text-decoration: underline dotted;
		text-decoration-color: var(--explainer-accent);
		text-underline-offset: 0.18em;
		cursor: help;
		border-radius: 3px;
	}
	.step :global([role='tooltip']) {
		position: fixed;
		inset: auto;
		margin: 0;
		z-index: 4;
		width: max-content;
		max-width: min(280px, calc(100vw - 32px));
		max-height: calc(100dvh - 16px);
		overflow-y: auto;
		padding: 8px 10px;
		border: 1px solid var(--border);
		border-radius: 8px;
		background: var(--surface);
		color: var(--text);
		font-size: 0.82rem;
		font-weight: 400;
		line-height: 1.4;
		text-decoration: none;
		box-shadow: var(--shadow-lg);
	}
	.step > :global(.controls) {
		margin-top: 18px;
	}
	.notes {
		margin-top: 18px;
		border-left: 2px solid var(--border-strong);
		padding-left: 14px;
	}
	.notes summary {
		cursor: pointer;
		font-weight: 500;
		font-size: 0.92rem;
		color: var(--text-muted);
		list-style: none;
	}
	.notes summary::before {
		content: '▸';
		display: inline-block;
		margin-right: 6px;
		transition: transform 0.15s;
	}
	.notes[open] summary::before {
		transform: rotate(90deg);
	}
	.notes .body {
		margin-top: 10px;
		font-size: 0.94rem;
		color: var(--text-muted);
	}

	.panel-nav {
		display: flex;
		gap: 10px;
		padding-top: 4px;
	}
	.nav-btn {
		flex: 1;
		padding: 10px 14px;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-md);
		background: var(--surface);
		font-weight: 500;
		cursor: pointer;
		transition:
			background-color 0.15s,
			border-color 0.15s,
			color 0.15s;
	}
	.nav-btn:hover:not(:disabled) {
		border-color: var(--text-faint);
	}
	.nav-btn.primary {
		background: var(--topic-ink);
		border-color: var(--topic-ink);
		color: var(--bg);
	}
	.nav-btn.primary:hover:not(:disabled) {
		background: color-mix(in oklab, var(--topic-ink) 85%, var(--text));
	}
	.nav-btn:disabled {
		opacity: 0.4;
		cursor: default;
	}

	/* ---- contents ---- */
	.contents details {
		border-top: 1px solid var(--border);
		padding-top: 14px;
	}
	.contents summary {
		cursor: pointer;
		font-size: 0.8rem;
		font-weight: 500;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--text-muted);
	}
	.contents ol {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.contents > details > ol {
		margin-top: 10px;
		display: grid;
		gap: 12px;
	}
	.chapter-title {
		display: block;
		font-size: 0.82rem;
		font-weight: 600;
		color: var(--text-muted);
		margin-bottom: 4px;
	}
	.contents li button {
		display: flex;
		align-items: baseline;
		gap: 10px;
		width: 100%;
		padding: 5px 8px;
		border: 0;
		border-radius: 6px;
		background: transparent;
		text-align: left;
		font-size: 0.92rem;
		color: var(--text-muted);
		cursor: pointer;
	}
	.contents li button:hover {
		background: var(--surface-2);
		color: var(--text);
	}
	.contents li button .n {
		flex: 0 0 1.6em;
		font-size: 0.78rem;
		font-variant-numeric: tabular-nums;
		color: var(--text-faint);
	}
	.contents li button.done {
		color: var(--text);
	}
	.contents li button.current {
		color: var(--text);
		font-weight: 600;
		background: color-mix(in oklab, var(--explainer-accent) 10%, transparent);
	}
	.contents li button.current .n {
		color: var(--topic-ink);
	}

	/* ---- full screen ---- */
	.explainer:fullscreen {
		grid-template-columns: minmax(0, 1fr) min(420px, 34vw);
		gap: 0;
		background: var(--bg);
		padding: 24px;
		overflow: auto;
	}
	.explainer:fullscreen .stage-card {
		top: 0;
		align-self: center;
		max-height: calc(100vh - 48px);
	}
	.explainer:fullscreen .stage {
		aspect-ratio: auto;
		flex: 1;
		min-height: 0;
	}
	.explainer:fullscreen .panel {
		padding-left: 24px;
		max-height: calc(100vh - 48px);
		overflow: auto;
	}

	/* ---- responsive ---- */
	@media (max-width: 960px) and (min-height: 561px) {
		.stage-card:not(.tall) + .panel {
			--panel-inset: calc(76px + var(--card-height));
		}
	}
	@media (max-width: 960px) {
		.explainer {
			grid-template-columns: minmax(0, 1fr);
			gap: 20px;
			scroll-margin-top: 60px;
		}
		.stage-card {
			/* Sits flush under the 60 px site header while the text scrolls beneath. */
			top: 60px;
			max-height: none;
			z-index: 3;
			border-radius: var(--radius-md);
		}
		/* Leave room for tall readouts and for activities with their own
		   diagrams and controls below the stage. */
		.stage-card.tall {
			position: relative;
			top: 0;
		}
		.explainer:fullscreen {
			grid-template-columns: minmax(0, 1fr);
			/* In a fixed-height grid the card's hidden overflow lets its row
			   shrink to its borders, placing the first paragraphs behind it. */
			grid-auto-rows: max-content;
			align-content: start;
			gap: 20px;
			padding: 10px;
		}
		.explainer:fullscreen .stage-card {
			margin: 0;
			align-self: start;
			max-height: none;
		}
		.explainer:fullscreen .stage {
			flex: none;
			aspect-ratio: 16 / 10;
			max-height: calc(100dvh - 100px);
		}
		.explainer:fullscreen .panel {
			max-height: none;
			overflow: visible;
			padding: 0 6px 12px;
		}
	}
	/* Landscape phones and other very short viewports: a pinned stage would
	   hide the narrative, so let it scroll away with the page. */
	@media (max-height: 560px) {
		.stage-card {
			position: static;
			max-height: none;
		}
	}
	@media (max-width: 640px) {
		/* Readouts can arrive after Next has revealed the new drawing. Anchoring
		   the text below them would scroll the drawing back out of view. */
		.explainer:has(:global(.controls:focus-within)) {
			overflow-anchor: none;
		}
		.stage-card {
			margin: 0 -6px;
		}
		.panel h2 {
			font-size: 1.3rem;
		}
	}
</style>
