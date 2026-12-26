<script lang="ts">
	/** Root of the flight illustration: the scenes, in narrative order. See `SceneStage`. */
	import { SceneStage, type SceneLoaders, type StageProps } from '#lib/explainer/index.ts';
	import { rangeSetting } from '#lib/explainer/scale.ts';

	let props: StageProps = $props();

	// Only the stall step allows 19°. Keep its setting, but feed the other
	// wind-tunnel and flow diagrams the angle their own slider shows.
	const step = $derived(props.step);
	const selected = $derived(props.params);
	const params = $derived.by(() => {
		const control = step.controls?.find((c) => c.id === 'angle');
		if (control?.type !== 'range') return selected;
		const { value } = rangeSetting(control, selected);
		return value === selected.angle ? selected : { ...selected, angle: value };
	});

	const scenes: SceneLoaders = {
		flow: () => import('./scenes/FlowScene.svelte'),
		lift: () => import('./scenes/LiftScene.svelte'),
		drag: () => import('./scenes/DragScene.svelte'),
		plane: () => import('./scenes/PlaneScene.svelte')
	};
</script>

<SceneStage {...props} {scenes} {params} />
