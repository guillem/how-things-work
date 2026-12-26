<script lang="ts">
	import { SceneStage, type SceneLoaders, type StageProps } from '#lib/explainer/index.ts';
	let props: StageProps = $props();
	const scenes: SceneLoaders = {
		same: () => import('./scenes/ComparisonScene.svelte'),
		context: () => import('./scenes/ContextScene.svelte'),
		calculator: () => import('./scenes/CalculatorScene.svelte'),
		permission: () => import('./scenes/PermissionScene.svelte'),
		tests: () => import('./scenes/TestsScene.svelte'),
		retry: () => import('./scenes/RetryScene.svelte'),
		handoff: () => import('./scenes/HandoffScene.svelte'),
		trace: () => import('./scenes/TraceScene.svelte')
	};
</script>

<SceneStage {...props} {scenes} />
