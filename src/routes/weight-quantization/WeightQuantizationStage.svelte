<script lang="ts">
	import { SceneStage, type SceneLoaders, type StageProps } from '#lib/explainer/index.ts';
	let props: StageProps = $props();
	const scenes: SceneLoaders = {
		scale: () => import('./scenes/ScaleScene.svelte'),
		block: () => import('./scenes/BlockScene.svelte'),
		impact: () => import('./scenes/ImpactScene.svelte')
	};
</script>

<SceneStage {...props} {scenes} />
