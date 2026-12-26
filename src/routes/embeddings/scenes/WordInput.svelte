<script lang="ts">
	/**
	 * One input for the wide SVG and the phone's HTML panel. The explainer ignores its
	 * shortcuts while typing. The scene writes edits to setParam so they survive step changes.
	 */
	import { useReadouts } from '#lib/explainer/readouts.svelte.ts';

	interface Props {
		x: number;
		y: number;
		w: number;
		h?: number;
		value: string;
		label: string;
		placeholder?: string;
		/** Marks the text as not understood (a word that is not in the list). */
		invalid?: boolean;
		maxlength?: number;
		/** Font size in px on wide screens. */
		size?: number;
		oninput: (value: string) => void;
	}
	let {
		x,
		y,
		w,
		h = 40,
		value,
		label,
		placeholder = '',
		invalid = false,
		maxlength = 24,
		size = 18,
		oninput
	}: Props = $props();
	const readouts = useReadouts();
</script>

{#snippet field()}
	<input
		class="emb-input"
		class:phone={readouts?.out}
		class:invalid
		type="text"
		{value}
		{placeholder}
		{maxlength}
		spellcheck="false"
		autocomplete="off"
		autocapitalize="off"
		aria-label={label}
		aria-invalid={invalid}
		style:--emb-input-size="{size}px"
		oninput={(e) => oninput(e.currentTarget.value)}
	/>
{/snippet}

{#if readouts?.out}
	{@render field()}
{:else}
	<foreignObject {x} {y} width={w} height={h}>
		{@render field()}
	</foreignObject>
{/if}

<style>
	.emb-input {
		box-sizing: border-box;
		width: 100%;
		height: 100%;
		padding: 0 12px;
		border: 1.5px solid var(--border);
		border-radius: 10px;
		background: var(--surface);
		color: var(--stage-ink);
		font: 500 var(--emb-input-size, 18px) var(--font-sans);
		user-select: text;
		-webkit-user-select: text;
	}
	.emb-input.phone {
		min-width: 0;
		height: 38px;
		padding: 0 7px;
		font-size: 1rem;
		color: var(--text);
		border-color: var(--text-muted);
	}
	.emb-input:focus {
		outline: none;
		border-color: var(--explainer-accent, var(--accent));
		box-shadow: 0 0 0 3px
			color-mix(in oklab, var(--explainer-accent, var(--accent)) 30%, transparent);
	}
	.emb-input.invalid {
		border-color: var(--emb-warn);
	}
</style>
