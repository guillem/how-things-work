<script lang="ts">
	import { SceneStage, type SceneLoaders, type StageProps } from '#lib/explainer/index.ts';
	let props: StageProps = $props();
	const scenes: SceneLoaders = {
		ask: () => import('./scenes/AskScene.svelte'),
		request: () => import('./scenes/RequestScene.svelte'),
		check: () => import('./scenes/CheckScene.svelte'),
		calculate: () => import('./scenes/CalculateScene.svelte'),
		result: () => import('./scenes/ResultScene.svelte'),
		error: () => import('./scenes/FailureScene.svelte'),
		loop: () => import('./scenes/LoopScene.svelte')
	};
</script>

<SceneStage {...props} {scenes} />
