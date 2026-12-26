<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { blue, green, violet } from '#lib/local-model/colors.ts';
	import Paper from '#lib/local-assistant/Paper.svelte';
	import { value, small } from '../model.ts';
	import ReplyPaper from '#lib/local-assistant/ReplyPaper.svelte';
	let { params, t, reduced }: StageProps = $props();
	const key = $derived(params.extra ? 'normal' : 'only');
	const a = $derived(small.replies[key]),
		b = $derived(value.replies[key]);
</script>

<g>
	<Paper
		y={14}
		height={136}
		title="Same question"
		note={params.extra ? 'M1 + M2' : 'M1 only'}
		text={value.question}
		color={blue}
	/>
	<ReplyPaper
		y={167}
		height={279}
		title="SmolLM2 · 135M"
		{t}
		{reduced}
		reply={a}
		color={violet}
		compact={a.text.slice(0, 61) + '…'}
	/>
	<ReplyPaper y={461} height={121} title="Qwen2.5 · 0.5B" {t} {reduced} reply={b} color={green} />
</g>
