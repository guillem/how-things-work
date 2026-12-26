<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { cycle } from '#lib/draw/index.ts';
	import { green, violet, blue, muted } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import Paper from '#lib/local-assistant/Paper.svelte';
	import { rows } from '../model.ts';
	let { params, t, reduced }: StageProps = $props();
	const row = $derived(rows[Number(params.example) - 1]);
	const sent = $derived(Boolean(params.send));
	const answer = $derived(row.answer!);
	const mark = $derived(reduced || cycle(t, 5) < 0.5 ? String(row.result.MiB) : 'MiB');
</script>

<g>
	<Paper
		title="Tool message"
		y={16}
		height={138}
		text={row.message!}
		{mark}
		color={green}
		note={sent ? 'Sent to Qwen' : 'In the app'}
	/>
	<Paper
		title={sent ? 'Qwen reply' : 'Waiting'}
		y={175}
		height={274}
		text={sent ? answer.text : 'Send the tool result to continue.'}
		mark={sent ? mark : ''}
		color={sent ? violet : muted}
	/>
	<Ledger
		items={[
			{ label: 'Slots', value: String(row.slots), color: blue },
			{ label: 'Second input', value: sent ? answer.input + ' tokens' : 'Pending', color: violet },
			{ label: 'Model runs', value: sent ? '2' : '1', color: blue }
		]}
	/>
</g>
