<script lang="ts">
	import { SceneStage, type SceneLoaders, type StageProps } from '#lib/explainer/index.ts';
	let props: StageProps = $props();
	const scenes: SceneLoaders = {
		frozen: () => import('./scenes/FrozenScene.svelte'),
		group: () => import('./scenes/GroupScene.svelte'),
		state: () => import('./scenes/StateScene.svelte'),
		batch: () => import('./scenes/BatchScene.svelte'),
		peak: () => import('./scenes/PeakScene.svelte'),
		test: () => import('./scenes/TestScene.svelte'),
		tally: () => import('./scenes/TallyScene.svelte')
	};
</script>

<SceneStage {...props} {scenes} />
