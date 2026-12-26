<script lang="ts">
	import { SceneStage, type SceneLoaders, type StageProps } from '#lib/explainer/index.ts';
	let props: StageProps = $props();
	const scenes: SceneLoaders = {
		compare: () => import('./scenes/CompareScene.svelte'),
		pair: () => import('./scenes/PairScene.svelte'),
		tokens: () => import('./scenes/TokensScene.svelte'),
		loss: () => import('./scenes/LossScene.svelte'),
		training: () => import('./scenes/TrainingScene.svelte'),
		tally: () => import('./scenes/TallyScene.svelte')
	};
</script>

<SceneStage {...props} {scenes} />
