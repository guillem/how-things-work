<script lang="ts">
	/** Root of the unit-circle illustration: the scenes, in narrative order. See `SceneStage`. */
	import { SceneStage, type SceneLoaders, type StageProps } from '#lib/explainer/index.ts';
	import { angleParam } from './trig';

	let props: StageProps = $props();

	// The wave can make several turns. On entry to a single-turn diagram,
	// wrap the slider even if the outgoing scene has already gone away.
	// WaveScene coordinates its own slider changes with the spinning point.
	const step = $derived(props.step);
	const params = $derived(props.params);
	$effect.pre(() => {
		if (step.scene === 'wave') return;
		const angle = angleParam(step, params);
		if (angle !== params.angle) props.setParam('angle', angle);
	});

	const scenes: SceneLoaders = {
		circle: () => import('./scenes/CircleScene.svelte'),
		radians: () => import('./scenes/RadiansScene.svelte'),
		wave: () => import('./scenes/WaveScene.svelte')
	};
</script>

<SceneStage {...props} {scenes} />
