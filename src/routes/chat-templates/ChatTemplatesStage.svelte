<script lang="ts">
	import { SceneStage, type SceneLoaders, type StageProps } from '#lib/explainer/index.ts';
	let props: StageProps = $props();
	const scenes: SceneLoaders = {
		opening: () => import('./scenes/OpeningScene.svelte'),
		roles: () => import('./scenes/RolesScene.svelte'),
		inspect: () => import('./scenes/InspectScene.svelte'),
		turn: () => import('./scenes/TurnScene.svelte')
	};
</script>

<SceneStage {...props} {scenes} />
