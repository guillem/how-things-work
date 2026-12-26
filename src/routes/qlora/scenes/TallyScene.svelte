<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import Tally from '#lib/local-assistant/Tally.svelte';
	import { regularAnswers, before, answers } from '../model.ts';
	let { params, t, reduced }: StageProps = $props();
</script>

<Tally
	check={params.check}
	rows={[
		{ title: 'Four-bit base', replies: before },
		{ title: 'LoRA', replies: regularAnswers },
		{ title: 'Four-bit + LoRA', replies: answers }
	]}
	{t}
	{reduced}
/>
