<script lang="ts">
	import { SceneStage, type SceneLoaders, type StageProps } from '#lib/explainer/index.ts';
	let props: StageProps = $props();
	const scenes: SceneLoaders = {
		reply: () => import('./scenes/ReplyScene.svelte'),
		fields: () => import('./scenes/FieldsScene.svelte'),
		mask: () => import('./scenes/MaskScene.svelte'),
		scores: () => import('./scenes/ScoresScene.svelte'),
		repair: () => import('./scenes/RepairScene.svelte'),
		decline: () => import('./scenes/DeclineScene.svelte')
	};
</script>

<SceneStage {...props} {scenes} />
