<script lang="ts">
	let { label, text, ready }: { label: string; text: string; ready: boolean } = $props();
	let result = $state('');
	let code: HTMLElement;
	async function copy() {
		try {
			await navigator.clipboard.writeText(text);
			result = 'Copied';
		} catch {
			const selection = window.getSelection();
			if (selection) selection.selectAllChildren(code);
			result = 'Copy the text manually';
		}
	}
</script>

<div class="example">
	<div class="bar">
		<strong>{label}</strong>
		<button type="button" disabled={!ready} onclick={copy}>Copy command</button>
	</div>
	<pre><code bind:this={code}>{text}</code></pre>
	<span role="status">{result}</span>
</div>

<style>
	.example {
		margin: 16px 0;
		border-radius: var(--radius-md);
		border: 1px solid var(--border-strong);
		background: var(--surface-2);
		overflow: hidden;
	}
	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px 12px;
		justify-content: space-between;
		padding: 7px 12px;
		border-bottom: 1px solid var(--border);
		font-size: 0.84rem;
	}
	button {
		font: inherit;
		font-weight: 600;
		color: var(--text);
		border-radius: 6px;
		border: 1px solid var(--border-strong);
		background: var(--surface);
		padding: 7px 9px;
		cursor: pointer;
	}
	button:hover {
		color: var(--accent);
	}
	pre {
		margin: 0;
		padding: 12px;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
		font: 0.82rem/1.6 var(--font-mono);
	}
	code {
		font: inherit;
		user-select: all;
	}
	span:not(:empty) {
		display: block;
		font-size: 0.85rem;
		padding: 0 12px 10px;
	}
</style>
