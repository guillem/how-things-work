<script lang="ts">
	import { SceneStage, type SceneLoaders, type StageProps } from '#lib/explainer/index.ts';
	let props: StageProps = $props();
	const scenes: SceneLoaders = {
		split: () => import('./scenes/SplitScene.svelte'),
		search: () => import('./scenes/SearchScene.svelte'),
		rerank: () => import('./scenes/RerankScene.svelte'),
		context: () => import('./scenes/ContextScene.svelte'),
		generate: () => import('./scenes/GenerateScene.svelte'),
		evidence: () => import('./scenes/EvidenceScene.svelte')
	};
</script>

<SceneStage {...props} {scenes} />
