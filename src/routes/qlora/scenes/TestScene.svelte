<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import Comparison from '#lib/local-assistant/Comparison.svelte';
	import { before, answers, epoch } from '../model.ts';
	let { params, t, reduced }: StageProps = $props();
	const index = $derived(Number(params.case));
</script>

<Comparison
	{index}
	{t}
	{reduced}
	before={before[index]}
	after={answers[index]}
	first="Four-bit base"
	second={'After ' + epoch + ' passes'}
/>
