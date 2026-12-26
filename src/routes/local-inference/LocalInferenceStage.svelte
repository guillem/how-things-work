<script lang="ts">
	import { SceneStage, type SceneLoaders, type StageProps } from '#lib/explainer/index.ts';
	let props: StageProps = $props();
	const scenes: SceneLoaders = {
		start: () => import('./scenes/StartScene.svelte'),
		prefill: () => import('./scenes/PrefillScene.svelte'),
		probabilities: () => import('./scenes/ProbabilitiesScene.svelte'),
		decode: () => import('./scenes/DecodeScene.svelte'),
		timing: () => import('./scenes/TimingScene.svelte')
	};
</script>

<SceneStage {...props} {scenes} />
