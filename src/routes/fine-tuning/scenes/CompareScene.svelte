<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import Comparison from '#lib/local-assistant/Comparison.svelte';
	import { examples } from '#lib/local-assistant/routing.ts';
	import { comparison, epoch } from '../model.ts';
	let { step, params, t, reduced }: StageProps = $props();
	const demo = $derived(step.id === 'before');
	const longer = $derived(!demo && params.baseline === 'examples');
	const index = $derived(demo ? 0 : Number(params.case));
	const row = $derived(comparison(index));
</script>

<Comparison
	{index}
	{t}
	{reduced}
	first={longer ? 'Before · 5 examples' : 'Before'}
	before={longer ? examples[index] : row.before}
	after={row.after}
	show={!demo || Boolean(params.reveal)}
	second={'After ' + epoch + ' passes'}
/>
