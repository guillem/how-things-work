<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import Comparison from '#lib/local-assistant/Comparison.svelte';
	import { comparison, epoch } from '../model.ts';
	let { step, params }: StageProps = $props();
	const demo = $derived(step.id === 'before');
	const index = $derived(demo ? 0 : Number(params.case));
	const row = $derived(comparison(index));
</script>

<Comparison
	{index}
	before={row.before}
	after={row.after}
	show={!demo || Boolean(params.reveal)}
	second={'After ' + epoch + ' passes'}
/>
