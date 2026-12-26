<script lang="ts">
	import { SceneStage, type SceneLoaders, type StageProps } from '#lib/explainer/index.ts';
	let props: StageProps = $props();
	const scenes: SceneLoaders = {
		weights: () => import('./scenes/WeightsScene.svelte'),
		cache: () => import('./scenes/CacheScene.svelte'),
		place: () => import('./scenes/PlaceScene.svelte'),
		budget: () => import('./scenes/BudgetScene.svelte')
	};
</script>

<SceneStage {...props} {scenes} />
