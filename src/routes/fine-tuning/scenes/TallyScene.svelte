<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import Tally from '#lib/local-assistant/Tally.svelte';
	import { instruction, examples } from '#lib/local-assistant/routing.ts';
	import { answers } from '../model.ts';
	let { params, t, reduced }: StageProps = $props();
</script>

<Tally
	check={params.check}
	rows={[
		{ title: 'Instruction', replies: instruction },
		{ title: 'Five examples', replies: examples },
		{ title: 'Tuned', replies: answers }
	]}
	{t}
	{reduced}
/>
