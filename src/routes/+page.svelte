<script lang="ts">
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	import SiteFooter from '#lib/components/SiteFooter.svelte';
	import TopicCard from '#lib/components/TopicCard.svelte';
	import { site } from '#lib/site.ts';
	import { catalog, levelNames, type Level } from '#lib/catalog.ts';
	import { sections, topics, topicBySlug, type Topic } from '#lib/topics.ts';
	import { paths, byId, stops } from '#lib/paths.ts';
	import RoutePicker from '#lib/ai-path/RoutePicker.svelte';
	import ModelMap from '#lib/ai-path/ModelMap.svelte';
	import { pathId, routeFor, readingList, bookmark } from '#lib/ai-path/routes.ts';
	import { lengthOf, lessonUrl } from '#lib/ai-path/links.ts';
	import { progress } from '#lib/progress.svelte.ts';
	import { afterNavigate, goto } from '$app/navigation';

	// Search and filters. The prerendered page lists every topic; the filters
	// only narrow it once the page has loaded. Their state lives in the query
	// string (?path= or ?q=&area=&level=) so a filtered list can be shared or returned to.
	let query = $state('');
	let path = $state('');
	let routeId = $state('');
	const full = $derived(byId.get(path));
	const route = $derived(path === pathId ? routeFor(routeId) : undefined);
	const selectedPath = $derived(full && readingList(full, route));
	let areas = $state<string[]>([]);
	let levels = $state<Level[]>([]);
	let ready = $state(false);
	let searchInput: HTMLInputElement | undefined = $state();
	// Which option list is open in the narrow bar (on wide screens both always show).
	let open = $state<'area' | 'level' | null>(null);

	const areaOptions = sections.map((s) => s.category);
	const levelOptions = [...new Set(topics.map((t) => t.entry.level))].sort((a, b) => a - b);

	/** Lower case, no accents or apostrophes, every run of other punctuation or space one space. */
	const fold = (s: string) =>
		s
			// Compatibility decomposition also matches plain digits to CO₂ and m².
			.normalize('NFKD')
			.replace(/\p{M}/gu, '')
			.toLowerCase()
			.replace(/['\u2019]/g, '')
			.replace(/[^\p{L}\p{N}]+/gu, ' ')
			// Keep “K-V” together so a match needs more than two unrelated letters.
			.replace(/\bk v\b/g, 'kv')
			.replace(/\bfine ?tun(?:e[ds]?|ing)\b/g, 'fine tuning');
	const haystacks = new Map(
		topics.map((t) => [
			t.slug,
			fold([t.title, t.summary, t.entry.title, t.entry.takeaway, t.category.name, t.slug].join(' '))
		])
	);
	// Expand these searches before substring matching so “RAG” does not return “storage”.
	const words = $derived(
		fold(query)
			.replace(/\brag\b/g, 'retrieval augmented generation')
			.replace(/\bsft\b/g, 'supervised fine tuning')
			.split(' ')
			.filter(Boolean)
	);
	const matchesQuery = (t: Topic) => words.every((w) => haystacks.get(t.slug)!.includes(w));
	const inArea = (t: Topic) => areas.length === 0 || areas.includes(t.category.id);
	const atLevel = (t: Topic) => levels.length === 0 || levels.includes(t.entry.level);

	const shown = $derived(
		sections
			.map((s) => ({
				category: s.category,
				topics: s.topics.filter((t) => matchesQuery(t) && inArea(t) && atLevel(t))
			}))
			.filter((s) => s.topics.length > 0)
	);
	const shownCount = $derived(shown.reduce((n, s) => n + s.topics.length, 0));
	const filtering = $derived(words.length > 0 || areas.length > 0 || levels.length > 0);
	// Each option's count is what choosing it would add, given the other filters.
	const areaCounts = $derived(
		new Map(
			areaOptions.map((c) => [
				c.id,
				topics.filter((t) => t.category.id === c.id && matchesQuery(t) && atLevel(t)).length
			])
		)
	);
	const levelCounts = $derived(
		new Map(
			levelOptions.map((l) => [
				l,
				topics.filter((t) => t.entry.level === l && matchesQuery(t) && inArea(t)).length
			])
		)
	);

	const emptyMessage = $derived(
		words.length === 0
			? 'No explainer matches these filters.'
			: areas.length || levels.length
				? `No explainer matches “${query.trim()}” with these filters.`
				: `No explainer matches “${query.trim()}”.`
	);

	const toggle = <T,>(list: T[], value: T) =>
		list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

	function choosePath(id: string) {
		path = path === id ? '' : id;
		routeId = '';
		query = '';
		areas = [];
		levels = [];
	}

	// Prefer an unfinished bookmark. Otherwise carry on after the furthest completed
	// lesson, wrapping to earlier gaps only at the end of the reading.
	function pathEntry(slugs: string[]) {
		const built = slugs.filter((slug) => topicBySlug.has(slug));
		const started = built.find((slug) => progress.status(bookmark(slug, route)) === 'started');
		const last = built.findLastIndex((slug) => progress.status(bookmark(slug, route)) === 'done');
		const slug =
			started ??
			built[last + 1] ??
			built.find((slug) => progress.status(bookmark(slug, route)) === 'new');
		if (!slug) return;
		return {
			topic: topicBySlug.get(slug)!,
			label: started ? 'Resume' : last < 0 ? 'Start here' : 'Up next',
			href: lessonUrl(
				slug,
				route,
				started ? progress.topics[bookmark(slug, route)].step : undefined
			)
		};
	}

	function jumpToChapter(id: string) {
		const heading = document.getElementById(id);
		heading?.focus({ preventScroll: true });
		heading?.scrollIntoView({ block: 'start' });
	}

	function clearFilters() {
		path = '';
		query = '';
		areas = [];
		levels = [];
		searchInput?.focus();
	}

	// The home link and Back/Forward can change the URL without remounting this page.
	// Don't reread our own shallow edits while the reader is still typing.
	afterNavigate(({ shallow, type }) => {
		if (shallow && type === 'goto') return;
		progress.load();
		const params = new URLSearchParams(location.search);
		const list = (key: string) => [...new Set(params.get(key)?.split(',').filter(Boolean))];
		path = byId.has(params.get('path') ?? '') ? params.get('path')! : '';
		routeId = params.get('route') ?? '';
		query = path ? '' : (params.get('q') ?? '');
		areas = path ? [] : list('area').filter((id) => areaOptions.some((c) => c.id === id));
		levels = path ? [] : levelOptions.filter((l) => list('level').includes(String(l)));
		open = null;
		ready = true;
	});

	$effect(() => {
		const params = Object.entries({
			path,
			route: route?.id ?? '',
			q: query.trim(),
			area: areas.join(','),
			level: levels.join(',')
		}).filter(([, value]) => value);
		if (!ready) return;
		const search = new URLSearchParams(params).toString().replaceAll('%2C', ',');
		const url = location.pathname + (search ? `?${search}` : '') + location.hash;
		if (url !== location.pathname + location.search + location.hash)
			void goto(url, { shallow: true, replace: true });
	});

	// "/" jumps to the search box, as on many sites.
	function onKeydown(e: KeyboardEvent) {
		if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
		const target = e.target as HTMLElement;
		if (target.closest('input, textarea, select, [contenteditable]')) return;
		e.preventDefault();
		searchInput?.focus();
	}

	const hasProgress = $derived(Object.keys(progress.topics).length > 0);
	const counts = $derived.by(() => {
		const c = { done: 0, started: 0, new: 0 };
		// The catalogue counts full lessons. A route has its own progress bar.
		for (const t of topics) c[progress.status(t.slug)]++;
		return c;
	});

	// "Start here" opens the beginners' level. It shows only once a level-0 topic is built: before
	// that ?level=0 would match nothing (the filter ignores levels with no topic).
	const hasBeginners = levelOptions.includes(0);
	function startHere(e: MouseEvent) {
		if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
		e.preventDefault();
		path = '';
		query = '';
		areas = [];
		levels = [0];
	}

	function clearProgress() {
		if (confirm('Clear your progress on every explainer? This cannot be undone.')) progress.clear();
	}
</script>

<svelte:head>
	<title>{site.name}</title>
	<meta name="description" content={site.description} />
	<meta property="og:title" content={site.name} />
	<meta property="og:description" content={site.description} />
	<meta property="og:type" content="website" />
	<meta property="og:url" content={site.url} />
	<meta property="og:site_name" content={site.name} />
	<meta property="og:image" content="{site.url}og-image.png" />
	<meta name="twitter:card" content="summary" />
</svelte:head>

<svelte:window onkeydown={onKeydown} />

<div class="index">
	<SiteHeader />

	<main class="page">
		<section class="hero">
			<h1>How things work</h1>
			<p class="lede">{site.tagline}</p>
			{#if hasBeginners}
				<a class="start" href="?level=0" onclick={startHere}
					>New to science? <strong>Start here</strong> <span aria-hidden="true">→</span></a
				>
			{/if}
		</section>

		<div class="layout">
			<!-- On wide screens a sidebar that stays in view; on narrow ones a compact bar whose
			     Area and Level buttons open the options. -->
			<aside class="side" aria-label="Find an explainer">
				<label class="sr-only" for="topic-search">Search the explainers</label>
				<input
					id="topic-search"
					disabled={!ready}
					class="search"
					type="search"
					placeholder="Search {topics.length} explainers"
					autocomplete="off"
					spellcheck="false"
					aria-keyshortcuts="/"
					bind:this={searchInput}
					bind:value={query}
					oninput={() => (path = '')}
				/>
				<div class="group open" role="group" aria-labelledby="filter-path" id="group-path">
					<span class="group-label" id="filter-path">Path</span>
					{#each paths as option (option.id)}
						<button
							type="button"
							disabled={!ready}
							class="chip"
							aria-pressed={path === option.id}
							onclick={() => choosePath(option.id)}
							>{option.title}<span class="n" aria-hidden="true"
								>{stops(selectedPath?.id === option.id ? selectedPath : option).length} stops</span
							></button
						>
					{/each}
				</div>
				<div class="toggles">
					<button
						type="button"
						disabled={!ready}
						class="disclose"
						aria-expanded={open === 'area'}
						aria-controls="group-area"
						aria-label={areas.length ? `Area, ${areas.length} chosen` : 'Area'}
						onclick={() => (open = open === 'area' ? null : 'area')}
					>
						Area {#if areas.length}<span class="picked" aria-hidden="true">{areas.length}</span
							>{/if}<span class="arrow" aria-hidden="true">▾</span>
					</button>
					<button
						type="button"
						disabled={!ready}
						class="disclose"
						aria-expanded={open === 'level'}
						aria-controls="group-level"
						aria-label={levels.length ? `Level, ${levels.length} chosen` : 'Level'}
						onclick={() => (open = open === 'level' ? null : 'level')}
					>
						Level {#if levels.length}<span class="picked" aria-hidden="true">{levels.length}</span
							>{/if}<span class="arrow" aria-hidden="true">▾</span>
					</button>
				</div>
				<div
					class="group area"
					class:open={open === 'area'}
					id="group-area"
					role="group"
					aria-labelledby="filter-area"
				>
					<span class="group-label" id="filter-area">Area</span>
					{#each areaOptions as c (c.id)}
						<button
							type="button"
							disabled={!ready}
							class="chip"
							class:none={areaCounts.get(c.id) === 0}
							aria-pressed={areas.includes(c.id)}
							onclick={() => {
								path = '';
								areas = toggle(areas, c.id);
							}}
						>
							<span class="name">{c.name}</span> <span class="n">{areaCounts.get(c.id)}</span>
						</button>
					{/each}
				</div>
				<div
					class="group level"
					class:open={open === 'level'}
					id="group-level"
					role="group"
					aria-labelledby="filter-level"
				>
					<span class="group-label" id="filter-level">Level</span>
					{#each levelOptions as l (l)}
						<button
							type="button"
							disabled={!ready}
							class="chip"
							class:none={levelCounts.get(l) === 0}
							title={levelNames[l]}
							aria-pressed={levels.includes(l)}
							onclick={() => {
								path = '';
								levels = toggle(levels, l);
							}}
						>
							Level {l} <span class="n">{levelCounts.get(l)}</span>
						</button>
					{/each}
					<span class="legend">
						{#each levelOptions as l (l)}<span>{l}: {levelNames[l].toLowerCase()}</span>{/each}
					</span>
				</div>
				<!-- Kept in the page (empty) while nothing is filtered, so screen readers hear the count
				     as soon as a filter is set. -->
				<p class="result" class:idle={!filtering} aria-live="polite">
					{#if filtering}
						Showing <b>{shownCount}</b> of {topics.length} explainers
						<button type="button" class="reset" onclick={clearFilters}>Clear filters</button>
					{/if}
				</p>
				<section class="tally" class:idle={!hasProgress} aria-label="Your progress">
					<p class="counts" aria-live="polite">
						<span class="count done">Done: <b>{counts.done}</b></span>
						<span class="count started">Started: <b>{counts.started}</b></span>
						<span class="count new">New: <b>{counts.new}</b></span>
						<span class="count total">Total: <b>{topics.length}</b></span>
					</p>
					<button type="button" class="clear" onclick={clearProgress} disabled={!hasProgress}>
						Clear all progress
					</button>
				</section>
			</aside>

			<div class="list">
				{#if selectedPath}
					{@const all = stops(selectedPath)}
					{@const totalTime = lengthOf(all, route)}
					{@const done = all.filter((slug) => progress.status(bookmark(slug, route)) === 'done')}
					<section class="path" aria-labelledby="path-title">
						<header class="path-head">
							<p class="kicker">
								Reading path · {all.length} stops{totalTime ? ' · ' + totalTime : ''}
							</p>
							<h2 id="path-title">{selectedPath.title}</h2>
							{#if full?.id === pathId}
								<RoutePicker {route} count={stops(full).length} />
							{/if}
							<p class="promise">{selectedPath.promise}</p>
							{#if progress.loaded}
								{@const entry = pathEntry(all)}
								{#if entry}
									<a href={entry.href} class="path-entry">
										<span class="entry-text">
											<span class="entry-label"
												>{entry.label} · {lengthOf([entry.topic.slug], route)}</span
											>
											<strong>{entry.topic.title}</strong>
										</span>
										<span class="arrow" aria-hidden="true">→</span>
									</a>
								{/if}
								<div class="path-progress">
									<span class="track" aria-hidden="true">
										{#each all as slug (slug)}<span class="seg" class:done={done.includes(slug)}
											></span>{/each}
									</span>
									<p aria-live="polite">{done.length} of {all.length} done</p>
								</div>
							{/if}
							{#if selectedPath.id === pathId}<ModelMap />{/if}
							{#if selectedPath.chapters.length > 1}
								<nav class="chapter-jumps" aria-label="Jump to a chapter">
									{#each selectedPath.chapters as chapter, i (chapter.slugs[0])}
										{@const id = 'chapter-' + chapter.slugs[0]}
										<button type="button" aria-controls={id} onclick={() => jumpToChapter(id)}>
											<span class="number" aria-hidden="true">{i + 1}</span>
											<span>{chapter.title}</span>
											<span class="duration">{lengthOf(chapter.slugs, route)}</span>
										</button>
									{/each}
								</nav>
							{/if}
						</header>
						{#each selectedPath.chapters as chapter, i (chapter.slugs[0])}
							<section class="chapter" aria-label={chapter.title}>
								<h3
									id={'chapter-' + chapter.slugs[0]}
									tabindex="-1"
									aria-describedby={chapter.guide ? 'guide-' + chapter.slugs[0] : undefined}
								>
									<span class="number" aria-hidden="true">{i + 1}</span>{chapter.title}
								</h3>
								{#if chapter.guide}<p class="guide" id={'guide-' + chapter.slugs[0]}>
										{chapter.guide}
									</p>{/if}
								<div class="grid">
									{#each chapter.slugs as slug (slug)}
										{@const topic = topicBySlug.get(slug)}
										{#if topic}<TopicCard
												{topic}
												{route}
												guided={selectedPath.id === pathId}
											/>{:else}<div class="later">
												<p class="later-tag">Coming later</p>
												<p class="later-title">{catalog.bySlug.get(slug)!.title}</p>
											</div>{/if}
									{/each}
								</div>
							</section>
						{/each}
					</section>
				{:else}
					{#each shown as { category, topics: built } (category.id)}
						<section class="topics" aria-labelledby="category-{category.id}">
							<h2 id="category-{category.id}">{category.name}</h2>
							<div class="grid">
								{#each built as topic (topic.slug)}
									<TopicCard {topic} />
								{/each}
							</div>
						</section>
					{:else}
						<p class="empty">
							<span>{emptyMessage}</span>
							<button type="button" class="reset" onclick={clearFilters}>Clear filters</button>
						</p>
					{/each}
				{/if}

				<p class="progress">
					{#if topics.length === catalog.entries.length}
						All {topics.length} explainers are available across {sections.length} subject areas.
					{:else}
						{topics.length} of the {catalog.entries.length} planned topics are written so far.
					{/if}
				</p>
			</div>
		</div>
	</main>

	<SiteFooter />
</div>

<style>
	/* The index is wider than the other pages, so that three columns of cards still fit next to
	   the sidebar; the header and footer follow it. */
	.index {
		--page-width: 1360px;
		--side-width: 232px;
	}
	.page {
		max-width: var(--page-width);
		margin: 0 auto;
		padding: 0 clamp(16px, 3vw, 32px);
	}
	.hero {
		padding: clamp(28px, 6vw, 64px) 0 clamp(20px, 3vw, 32px);
		max-width: 720px;
	}
	.hero h1 {
		font-size: clamp(2.2rem, 5vw, 3.4rem);
		letter-spacing: -0.03em;
		margin-bottom: 10px;
	}
	.lede {
		font-size: clamp(1.05rem, 2vw, 1.3rem);
		font-weight: 500;
		color: var(--text);
		text-wrap: pretty;
	}

	.start {
		display: inline-flex;
		align-items: baseline;
		gap: 0.35em;
		margin-top: 16px;
		padding: 8px 16px;
		border: 1px solid var(--border-strong);
		border-radius: 999px;
		background: var(--surface);
		color: var(--text);
		text-decoration: none;
		box-shadow: var(--shadow-sm);
	}
	.start strong {
		color: var(--accent);
	}
	.start:hover {
		border-color: var(--accent);
	}
	.start:focus-visible {
		outline: 2px solid var(--focus);
		outline-offset: 2px;
	}

	/* ---- narrow screens: a compact bar above the cards -------------------------------- */
	.side {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px;
		margin-bottom: 28px;
		padding: 10px;
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		background: var(--surface);
	}
	.search {
		order: 1;
		flex: 1 1 200px;
		min-width: 0;
		padding: 8px 12px;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-md);
		background: var(--bg);
		color: var(--text);
		font: inherit;
		font-size: 1rem;
	}
	.search::placeholder {
		color: var(--text-faint);
	}
	.toggles {
		display: flex;
		gap: 8px;
		order: 2;
	}
	.disclose {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 7px 12px;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-md);
		background: var(--surface);
		color: var(--text);
		font-size: 0.92rem;
		cursor: pointer;
	}
	.disclose .arrow {
		font-size: 0.8em;
		color: var(--text-muted);
		transition: transform 0.15s;
	}
	.disclose[aria-expanded='true'] {
		border-color: var(--accent);
	}
	.disclose[aria-expanded='true'] .arrow {
		transform: rotate(180deg);
	}
	.picked {
		min-width: 1.4em;
		padding: 0 5px;
		border-radius: 999px;
		background: var(--accent);
		color: var(--bg);
		font-size: 0.78rem;
		font-weight: 600;
		text-align: center;
	}
	.group {
		display: none;
		order: 4;
		flex-basis: 100%;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px;
		padding-top: 4px;
	}
	#group-path {
		order: 1;
	}
	/* A path is a way of reading, not a filter: on the narrow bar it says so. */
	#group-path .group-label {
		display: inline;
		margin-right: 2px;
		font-size: 0.75rem;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--text-muted);
	}
	#group-path .n {
		margin-left: 6px;
	}
	.group.open {
		display: flex;
	}
	.group-label {
		display: none;
	}
	.chip {
		padding: 4px 12px;
		border: 1px solid var(--border-strong);
		border-radius: 999px;
		background: var(--surface);
		color: var(--text);
		font-size: 0.88rem;
		cursor: pointer;
	}
	.chip:hover {
		border-color: var(--accent);
	}
	.chip.none:not([aria-pressed='true']) {
		color: var(--text-faint);
	}
	.chip[aria-pressed='true'] {
		border-color: var(--accent);
		background: var(--accent);
		color: var(--bg);
	}
	.chip .n {
		margin-left: 2px;
		font-size: 0.8rem;
		font-variant-numeric: tabular-nums;
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 2px 12px;
		flex-basis: 100%;
		font-size: 0.8rem;
		color: var(--text-faint);
	}
	.result {
		flex-basis: 100%;
		order: 5;
		color: var(--text-muted);
		font-size: 0.88rem;
	}
	.result.idle {
		display: none;
	}
	.result b {
		color: var(--text);
		font-variant-numeric: tabular-nums;
	}
	.tally {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px 14px;
		order: 3;
		margin-left: auto;
	}
	.counts {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 14px;
		font-size: 0.88rem;
		color: var(--text-muted);
		font-variant-numeric: tabular-nums;
	}
	.count b {
		color: var(--text);
		font-weight: 600;
	}
	.count::before {
		content: '';
		display: inline-block;
		width: 8px;
		height: 8px;
		margin-right: 6px;
		border-radius: 50%;
		background: var(--text-faint);
		vertical-align: 0.05em;
	}
	.count.done::before {
		background: var(--status-done);
	}
	.count.started::before {
		background: var(--status-started);
	}
	.count.new::before {
		background: var(--status-new);
	}
	/* On a narrow bar only what the reader has done is shown, once there is some; the sidebar
	   always lists all four. */
	.tally.idle {
		display: none;
	}
	/* On a narrow bar only what the reader has done is shown; the sidebar lists all four. */
	.count.new,
	.count.total {
		display: none;
	}
	.clear,
	.reset {
		padding: 0;
		border: 0;
		background: none;
		color: var(--accent);
		font: inherit;
		font-size: 0.85rem;
		text-decoration: underline;
		cursor: pointer;
	}
	.reset {
		margin-left: 8px;
	}
	.clear:disabled {
		color: var(--text-faint);
		text-decoration: none;
		cursor: default;
	}

	/* ---- wide screens: a sidebar that stays in view ------------------------------------ */
	@media (min-width: 1100px) {
		.layout {
			display: grid;
			grid-template-columns: var(--side-width) minmax(0, 1fr);
			gap: 36px;
			align-items: start;
		}
		.side {
			position: sticky;
			top: 76px;
			flex-direction: column;
			flex-wrap: nowrap;
			align-items: stretch;
			gap: 14px;
			max-height: calc(100vh - 92px);
			overflow-y: auto;
			margin-bottom: 0;
			padding: 16px;
		}
		.search {
			flex: none;
			font-size: 0.95rem;
		}
		#group-path {
			order: 0;
		}
		#group-path .chip {
			display: flex;
			flex-direction: column;
			align-items: flex-start;
			gap: 1px;
			padding: 7px 10px 6px;
			border-radius: var(--radius-sm);
			text-align: left;
			line-height: 1.3;
		}
		#group-path .n {
			margin-left: 0;
		}
		.toggles {
			display: none;
		}
		.group,
		.group.open {
			display: flex;
			flex-direction: column;
			align-items: stretch;
			gap: 2px;
			padding-top: 0;
		}
		.group-label {
			display: block;
			margin-bottom: 4px;
			font-size: 0.75rem;
			font-weight: 600;
			letter-spacing: 0.08em;
			text-transform: uppercase;
			color: var(--text-muted);
		}
		.area .chip {
			display: flex;
			justify-content: space-between;
			gap: 8px;
			padding: 3px 10px;
			border-color: transparent;
			border-radius: var(--radius-sm);
			background: none;
			text-align: left;
		}
		.area .chip:hover {
			border-color: transparent;
			background: var(--surface-2);
		}
		.area .chip[aria-pressed='true'] {
			background: var(--accent);
		}
		/* An even grid, so more levels later just add cells. */
		.level,
		.level.open {
			display: grid;
			grid-template-columns: repeat(auto-fill, minmax(58px, 1fr));
			gap: 6px;
		}
		.level .chip {
			display: flex;
			flex-direction: column;
			align-items: center;
			padding: 4px 4px 3px;
			border-radius: var(--radius-sm);
			font-size: 0.84rem;
			line-height: 1.25;
		}
		.level .chip .n {
			margin-left: 0;
		}
		.level .group-label,
		.legend {
			grid-column: 1 / -1;
		}
		/* Hovering a level chip shows its reader; the written legend is for touch screens. */
		.legend {
			display: none;
		}
		.legend {
			flex-direction: column;
			gap: 2px;
			margin-top: 4px;
			line-height: 1.35;
		}
		.search,
		.group,
		.result,
		.tally {
			order: 0;
		}
		.result {
			flex-basis: auto;
		}
		.tally {
			flex-direction: column;
			align-items: flex-start;
			gap: 8px;
			margin-left: 0;
			padding-top: 14px;
			border-top: 1px solid var(--border);
		}
		.counts {
			display: grid;
			grid-template-columns: 1fr 1fr;
			gap: 4px 12px;
		}
		.count.new,
		.count.total {
			display: inline;
		}
		.tally.idle {
			display: flex;
		}
	}

	.topics + .topics {
		margin-top: 44px;
	}

	/* ---- a reading path: its promise, progress and chapters in order ------------------- */
	.path-head {
		max-width: 720px;
		margin-bottom: 32px;
	}
	.kicker {
		font-size: clamp(0.75rem, 3.75vw, 0.85rem);
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		text-wrap: balance;
		color: var(--text-muted);
		margin-bottom: 6px;
	}
	.path-head h2 {
		font-size: clamp(1.6rem, 3vw, 2.1rem);
		letter-spacing: -0.02em;
		margin-bottom: 8px;
	}
	.promise {
		font-size: 1.05rem;
		color: var(--text-muted);
		text-wrap: pretty;
	}
	.path-entry {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		margin-top: 16px;
		padding: 12px 16px;
		border: 1px solid color-mix(in oklab, var(--accent) 45%, var(--surface));
		border-radius: var(--radius-md);
		background: color-mix(in oklab, var(--accent) 5%, var(--surface));
		text-decoration: none;
	}
	.path-entry:hover,
	.path-entry:focus-visible {
		border-color: var(--accent);
	}
	.entry-text {
		display: grid;
		gap: 2px;
		min-width: 0;
	}
	.entry-label {
		font-size: 0.83rem;
		font-weight: 600;
		color: var(--accent);
	}
	.path-entry strong {
		font-weight: 620;
		color: var(--text);
		text-wrap: pretty;
	}
	.path-entry:hover strong {
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	.arrow {
		font-size: 1.55rem;
		line-height: 1;
		color: var(--accent);
	}
	.guide {
		font-size: 1.08rem;
		text-wrap: pretty;
		margin: -7px 0 16px;
		max-width: 62ch;
	}
	.path-progress {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px 14px;
		margin-top: 16px;
		font-size: 0.88rem;
		color: var(--text-muted);
		font-variant-numeric: tabular-nums;
	}
	.track {
		display: flex;
		gap: 3px;
		flex: 0 1 240px;
	}
	.seg {
		flex: 1;
		height: 6px;
		border-radius: 999px;
		background: var(--border-strong);
	}
	.seg.done {
		background: var(--status-done);
	}
	.chapter-jumps {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 288px), 1fr));
		gap: 8px 12px;
		margin-top: 20px;
	}
	.chapter-jumps button {
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: center;
		gap: 9px;
		min-height: 46px;
		padding: 9px 12px;
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		background: var(--surface);
		color: var(--text);
		font: inherit;
		font-size: 0.92rem;
		font-weight: 560;
		text-align: left;
		cursor: pointer;
	}
	.chapter-jumps button:hover,
	.chapter-jumps button:focus-visible {
		border-color: var(--accent);
		background: var(--surface-2);
	}
	.chapter-jumps .number {
		font-size: 0.85rem;
	}
	.duration {
		white-space: nowrap;
		font-size: 0.84rem;
		font-weight: 450;
		font-variant-numeric: tabular-nums;
		color: var(--text-muted);
	}
	.chapter + .chapter {
		margin-top: 40px;
	}
	.chapter h3 {
		scroll-margin-top: 80px;
		display: flex;
		align-items: center;
		gap: 10px;
		font-size: 0.85rem;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--text-muted);
		margin-bottom: 16px;
	}
	.number {
		display: inline-grid;
		place-items: center;
		width: 1.7em;
		height: 1.7em;
		border: 1px solid var(--border-strong);
		border-radius: 50%;
		color: var(--text);
		letter-spacing: 0;
		font-variant-numeric: tabular-nums;
	}
	/* An unbuilt stop keeps its place in the order, without being a card or a link. */
	.later {
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: 6px;
		min-height: 160px;
		padding: 20px;
		border: 1px dashed var(--border-strong);
		border-radius: var(--radius-lg);
		background: var(--surface-2);
	}
	.later-tag {
		font-size: 0.78rem;
		font-weight: 500;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		color: var(--text-faint);
	}
	.later-title {
		font-size: 1.2rem;
		font-weight: 600;
		color: var(--text-muted);
	}
	.topics h2 {
		font-size: 0.85rem;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--text-muted);
		margin-bottom: 16px;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(300px, 100%), 1fr));
		gap: 20px;
	}
	.empty {
		padding: 32px 0;
		color: var(--text-muted);
		overflow-wrap: anywhere;
	}
	.progress {
		margin-top: 48px;
		color: var(--text-faint);
		font-size: 0.92rem;
	}
</style>
