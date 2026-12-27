<script lang="ts">
	import type { StageProps } from '#lib/explainer/index.ts';
	import { Label, cycle } from '#lib/draw/index.ts';
	import { blue, green, violet, line } from '#lib/local-model/colors.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import Paper from '#lib/local-assistant/Paper.svelte';
	import { passage } from '#lib/local-assistant/library.ts';
	import { value } from '../model.ts';
	import SearchScene from './SearchScene.svelte';
	let props: StageProps = $props();
	const { params, t, reduced } = $derived(props);
	const units = $derived(reduced || cycle(t, 5) >= 0.46);
	const extra = $derived(Boolean(params.extra));
	const record = $derived(extra ? value.replies.normal : value.replies.only);
	const second = passage('M2');
</script>

{#if params.phase === 'prior' || params.phase === 'fresh'}
	<SearchScene {...props} />
{:else}
	<g>
		<Paper
			y={13}
			height={214}
			title="M1 · Window size"
			note={params.phase ? 'Cache size · new search' : ''}
			mark={units ? 'MiB' : '22.5'}
			text={passage('M1').text}
			color={blue}
			compact="1,024 slots cost 22.5 MiB."
		/>
		{#if extra}
			<Paper
				y={244}
				height={214}
				title="M2 · Per token"
				mark={units ? 'KiB' : '22.5'}
				text={second.text}
				color={violet}
				compact="22.5 KiB per token."
			/>
		{:else}
			<rect
				x="28"
				y="244"
				width="904"
				height="214"
				rx="18"
				stroke={line}
				stroke-dasharray="9 6"
				stroke-width="3"
				fill="none"
			/>
			<Label x={480} y={365} text="No second passage" size={36} />
		{/if}
		<Ledger
			items={[
				{ label: 'Passages sent', value: extra ? 'M1 + M2' : 'M1', color: blue },
				{ label: 'Input with question', value: record.input + ' tokens', color: green }
			]}
		/>
	</g>
{/if}
