<script lang="ts">
	import ExplainerPage from '#lib/components/ExplainerPage.svelte';
	import type { StageProps } from '#lib/explainer/index.ts';
	import { spec } from './steps';
	import Stage from './TrainingStage.svelte';
	import { browser } from '$app/env';
	import { page } from '$app/state';
	import { SAMPLE_STEPS } from './train';

	// A link from the counting lesson can replay the same character at the
	// same recorded checkpoint. Invalid or missing pairs keep the defaults.
	const example = $derived(browser ? page.url.searchParams.get('example') : null);
	const initial = $derived.by(() => {
		const match = example?.match(/^(\d{1,2})-(\d{1,4})$/);
		if (!match) return;
		const pos = Number(match[1]);
		const ckpt = Number(match[2]);
		if (pos >= 1 && pos <= 32 && SAMPLE_STEPS.includes(ckpt)) return { pos, ckpt };
		return undefined;
	});
</script>

{#key example}
	<ExplainerPage {spec} {initial}>
		{#snippet stage(props: StageProps)}
			<Stage {...props} />
		{/snippet}
	</ExplainerPage>
{/key}
