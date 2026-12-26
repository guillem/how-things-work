<script lang="ts">
	import { SceneStage, type SceneLoaders, type StageProps } from '#lib/explainer/index.ts';
	let props: StageProps = $props();
	const scenes: SceneLoaders = {
		branch: () => import('./scenes/BranchScene.svelte'),
		budget: () => import('./scenes/BudgetScene.svelte'),
		entry: () => import('./scenes/EntryScene.svelte'),
		sum: () => import('./scenes/SumScene.svelte'),
		file: () => import('./scenes/FileScene.svelte'),
		switch: () => import('./scenes/SwitchScene.svelte')
	};
</script>

<SceneStage {...props} {scenes} />
