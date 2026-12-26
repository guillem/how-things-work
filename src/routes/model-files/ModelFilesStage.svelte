<script lang="ts">
	import { SceneStage, type SceneLoaders, type StageProps } from '#lib/explainer/index.ts';
	let props: StageProps = $props();
	const scenes: SceneLoaders = {
		overview: () => import('./scenes/OverviewScene.svelte'),
		directory: () => import('./scenes/DirectoryScene.svelte'),
		weight: () => import('./scenes/WeightScene.svelte')
	};
</script>

<SceneStage {...props} {scenes} />
