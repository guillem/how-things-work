<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { blue, green, violet } from '#lib/local-model/colors.ts';
	import Paper from '#lib/local-assistant/Paper.svelte';
	import { value, small } from '../model.ts';
	import { stopReason } from '#lib/local-assistant/routing.ts';
	let { params }: StageProps = $props();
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
	<Paper
		y={167}
		height={279}
		title="SmolLM2 · 135M"
		note={stopReason(a)}
		text={a.text}
		color={violet}
		compact={a.text.slice(0, 61) + '…'}
	/>
	<Paper
		y={461}
		height={121}
		title="Qwen2.5 · 0.5B"
		note={stopReason(b)}
		text={b.text}
		color={green}
	/>
</g>
