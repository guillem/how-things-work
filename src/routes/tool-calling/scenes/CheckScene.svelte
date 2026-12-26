<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { blue, violet, green, orange } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import Paper from '#lib/local-assistant/Paper.svelte';
	import { trial } from '../model.ts';
	let { params }: StageProps = $props();
	const item = $derived(trial(Number(params.trial)));
	const ok = $derived(item.reason === 'Ready to run');
</script>

<g>
	<Paper title="Reader" y={16} height={162} text={item.question} color={blue} />
	<Paper
		title={item.edited ? 'Manual edit' : 'Qwen request'}
		y={198}
		height={250}
		text={item.text}
		color={violet}
	/>
	<Ledger
		items={[
			{ label: 'App check', value: ok ? 'Pass' : 'Stop', color: ok ? green : orange },
			{ label: 'Decision', value: item.reason, color: ok ? green : orange }
		]}
	/>
</g>
