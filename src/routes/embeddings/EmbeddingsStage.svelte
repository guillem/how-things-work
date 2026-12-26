<script lang="ts">
	/** Root of the embeddings illustration: the scenes, in narrative order. See `SceneStage`. */
	import { SceneStage, type SceneLoaders, type StageProps } from '#lib/explainer/index.ts';
	import { load } from './embeddings';

	let props: StageProps = $props();
	// Fetch the vocabulary alongside the first scene that actually needs it.
	const prepare = (scene: string) => (scene === 'vectors' ? undefined : load());

	const scenes: SceneLoaders = {
		vectors: () => import('./scenes/VectorScene.svelte'),
		map: () => import('./scenes/MapScene.svelte'),
		directions: () => import('./scenes/DirectionScene.svelte'),
		sentences: () => import('./scenes/SentenceScene.svelte')
	};
</script>

<SceneStage {...props} {scenes} {prepare} />
