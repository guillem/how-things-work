<script lang="ts">
	import { SceneStage, type SceneLoaders, type StageProps } from '#lib/explainer/index.ts';
	let props: StageProps = $props();
	const scenes: SceneLoaders = {
		hub: () => import('./scenes/HubScene.svelte'),
		transfer: () => import('./scenes/TransferScene.svelte'),
		cache: () => import('./scenes/CacheScene.svelte')
	};
</script>

<SceneStage {...props} {scenes} />
