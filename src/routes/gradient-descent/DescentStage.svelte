<script lang="ts">
	/** Root of the gradient-descent illustration: one scene, its panels chosen by the step. See `SceneStage`. */
	import {
		SceneStage,
		type Params,
		type SceneLoaders,
		type StageProps
	} from '#lib/explainer/index.ts';

	let { line, ...props }: StageProps & { line: Params } = $props();

	$effect(() => {
		for (const key of ['start:explore:line', 'lift']) {
			if (props.params[key] !== undefined) line[key] = props.params[key];
		}
	});

	const scenes: SceneLoaders = {
		descent: () => import('./scenes/DescentScene.svelte')
	};
</script>

<SceneStage {...props} {scenes} />
