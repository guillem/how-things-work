<script lang="ts">
	let { lead, message, id }: { lead?: string; message?: string; id?: string } = $props();
	let region: HTMLDivElement;

	// Keep focus on the control. On a phone the pinned stage can leave only
	// a few lines for the answer, particularly after tapping the last choice.
	$effect(() => {
		if (message) region.scrollIntoView({ block: 'nearest', behavior: 'instant' });
	});
</script>

<div
	bind:this={region}
	{id}
	class:feedback={!!lead}
	class:hint={!lead}
	aria-live="polite"
	aria-atomic="true"
>
	{#if message && lead}
		<strong>{lead}</strong> {message}
	{:else if message}
		{message}
	{/if}
</div>

<style>
	div:not(:empty) {
		margin-top: 12px;
		scroll-margin-block: var(--panel-inset, 76px) 12px;
		text-wrap: pretty;
	}
	.hint {
		color: var(--text-muted);
	}
</style>
