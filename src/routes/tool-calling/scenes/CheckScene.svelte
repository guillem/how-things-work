<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { cycle } from '#lib/draw/index.ts';
	import { blue, violet, green, orange } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import Paper from '#lib/local-assistant/Paper.svelte';
	import { trial } from '../model.ts';
	let { params, t, reduced }: StageProps = $props();
	const item = $derived(trial(Number(params.trial)));
	const ok = $derived(item.reason === 'Ready to run');
	const reader = $derived(cycle(t, 5) < 0.46);
	const asked = $derived(item.question.match(/\d+(?= slots)/)?.[0] ?? '135M');
	const proposed = $derived(
		item.text.includes('file_size') ? 'file_size' : (item.text.match(/"slots": (\d+)/)?.[1] ?? '{}')
	);
</script>

<g>
	<Paper
		title="Reader"
		y={16}
		height={162}
		text={item.question}
		mark={reader || reduced ? asked : ''}
		color={blue}
	/>
	<Paper
		title={item.edited ? 'Manual edit' : 'Qwen request'}
		y={198}
		height={250}
		text={item.text}
		mark={!reader || reduced ? proposed : ''}
		color={violet}
	/>
	<Ledger
		items={[
			{ label: 'App check', value: ok ? 'Pass' : 'Stop', color: ok ? green : orange },
			{ label: 'Decision', value: item.reason, color: ok ? green : orange }
		]}
	/>
</g>
