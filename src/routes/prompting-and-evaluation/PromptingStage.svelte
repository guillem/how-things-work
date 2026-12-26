<script lang="ts">
	import { SceneStage, type SceneLoaders, type StageProps } from '#lib/explainer/index.ts';
	let props: StageProps = $props();
	const scenes: SceneLoaders = {
		trial: () => import('./scenes/TrialScene.svelte'),
		pair: () => import('./scenes/PairScene.svelte'),
		split: () => import('./scenes/SplitScene.svelte'),
		tally: () => import('./scenes/TallyScene.svelte'),
		choices: () => import('./scenes/ChoicesScene.svelte')
	};
</script>

<SceneStage {...props} {scenes} />
