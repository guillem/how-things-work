<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { cycle } from '#lib/draw/index.ts';
	import { green, violet, orange, blue } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import Paper from '#lib/local-assistant/Paper.svelte';
	import { example } from '../model.ts';
	let { params, t, reduced }: StageProps = $props();
	const report = $derived(cycle(t, 5) < 0.46);
	const checked = $derived(Boolean(params.guard));
</script>

<g>
	<Paper
		title="Simulated failure"
		y={16}
		height={145}
		text={example.failure!}
		mark={report || reduced ? 'error' : ''}
		color={orange}
		note="1,024 slots"
	/>
	<Paper
		title={checked ? 'App message' : 'Qwen reply'}
		y={186}
		height={258}
		text={checked ? 'Could not calculate the cache size. Try again.' : example.afterError!.text}
		mark={report && !reduced ? '' : checked ? 'Try' : 'slots'}
		color={checked ? blue : violet}
	/>
	<Ledger
		items={[
			{ label: 'Result in MiB', value: 'Missing', color: orange },
			{
				label: 'Next action',
				value: checked ? 'Offer retry' : 'Sent error to Qwen',
				short: checked ? 'Retry' : 'Sent error',
				color: checked ? green : orange
			}
		]}
	/>
</g>
