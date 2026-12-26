<script lang="ts">
	import { SceneStage, type SceneLoaders, type StageProps } from '#lib/explainer/index.ts';
	let props: StageProps = $props();
	const scenes: SceneLoaders = {
		chat: () => import('./scenes/ChatScene.svelte'),
		pieces: () => import('./scenes/PiecesScene.svelte'),
		practice: () => import('./scenes/PracticeScene.svelte'),
		choose: () => import('./scenes/ChoicesScene.svelte'),
		loop: () => import('./scenes/LoopScene.svelte'),
		guide: () => import('./scenes/GuideScene.svelte')
	};
</script>

<SceneStage {...props} {scenes} />
