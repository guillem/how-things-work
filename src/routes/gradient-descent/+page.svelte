<script lang="ts">
	import ExplainerPage from '#lib/components/ExplainerPage.svelte';
	import type { Params, StageProps } from '#lib/explainer/index.ts';
	import { spec } from './steps';
	import Stage from './DescentStage.svelte';

	// Lives only for this visit. A change of reading remounts the explainer
	// but keeps the page (and the line the reader is investigating).
	const line: Params = {};
</script>

<ExplainerPage {spec} initial={line}>
	{#snippet stage(props: StageProps)}
		<Stage {...props} {line} />
	{/snippet}
</ExplainerPage>
