<script lang="ts">
	import { routes, type Route } from './routes';
	import { lengthOf, pathUrl } from './links';
	let { route, count }: { route?: Route; count: number } = $props();
	const [first, ...short] = routes;
</script>

<nav class="picker" aria-label="Choose a reading route">
	<div class="choices">
		<a aria-current={!route ? 'page' : undefined} href={pathUrl()}>All {count} lessons</a>
		<a aria-current={route === first ? 'page' : undefined} href={pathUrl(first)}
			>Essentials <span>· {first.slugs.length}</span></a
		>
	</div>
	<details open={!!route && route !== first}>
		<summary>Short routes by goal</summary>
		<div class="short">
			{#each short as option (option.id)}
				<a aria-current={route === option ? 'page' : undefined} href={pathUrl(option)}>
					{option.label} <span>{lengthOf(option.slugs)}</span>
				</a>
			{/each}
		</div>
	</details>
</nav>

<style>
	.picker,
	.choices,
	.short,
	.short a {
		display: flex;
		align-items: center;
	}
	.picker {
		flex-wrap: wrap;
		gap: 6px 16px;
		margin: 12px 0;
	}
	.choices {
		flex-wrap: wrap;
		gap: 3px;
		padding: 3px;
		border-radius: var(--radius-md);
		background: var(--surface-2);
	}
	a,
	summary {
		font-size: 0.875rem;
		line-height: 1.35;
		font-weight: 580;
		cursor: pointer;
		padding: 10px;
		color: var(--text-muted);
	}
	a {
		border-radius: 8px;
		text-decoration: none;
	}
	a[aria-current] {
		background: var(--surface);
		color: var(--accent);
		box-shadow: var(--shadow-sm);
	}
	a:hover,
	summary:hover {
		color: var(--accent);
		text-decoration: underline;
	}
	details[open] {
		width: 100%;
	}
	summary {
		color: var(--accent);
		padding-inline: 0;
		width: fit-content;
	}
	.short {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(255px, 100%), 1fr));
		gap: 7px;
	}
	.short a {
		justify-content: space-between;
		gap: 10px;
		border: 1px solid var(--border-strong);
	}
	.short a[aria-current] {
		border-color: var(--accent);
	}
	.short span {
		font-size: 0.8rem;
		white-space: nowrap;
		font-variant-numeric: tabular-nums;
	}
	@media (max-width: 390px) {
		.choices a {
			padding: 10px 8px;
			font-size: 0.81rem;
		}
	}
</style>
