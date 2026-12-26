<script lang="ts">
	import { Label, clamp, cycle } from '#lib/draw/index.ts';
	import { Readout, type StageProps } from '#lib/explainer/index.ts';
	import File from '#lib/local-model/File.svelte';
	import Signal from '#lib/local-model/Signal.svelte';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { conversion, ggufBytes, fileSize, number } from '#lib/local-model/smol.ts';
	import { seconds } from '../hub';

	let { step, t, reduced, params }: StageProps = $props();
	const bytes = ggufBytes.Q4_0,
		hub = 'var(--lm-hub)',
		weights = 'var(--lm-weights)',
		local = 'var(--lm-local)';
	const rate = $derived(Number(params.rate));
	const time = $derived(seconds(bytes, rate));
	const cached = $derived(params.cached === true);
	// A five-second sweep through the same fraction of each ideal transfer, then hold.
	const progress = $derived(reduced ? 1 : clamp((cycle(t, 6.6) * 6.6) / 5));
	const width = 827;
</script>

<g>
	{#if step.id === 'preview'}
		<Readout
			id="pin"
			label="Pinned revision"
			value={conversion.revision.slice(0, 8) + '…'}
			note="SmolLM2-135M-Instruct-Q4_0.gguf"
		>
			<Label
				x={480}
				y={64}
				text={'Revision ' + conversion.revision.slice(0, 8) + ' · same scale for both bars'}
				size={23}
				mono
			/>
			{#snippet narrow()}
				<Label x={480} y={65} text={'Revision ' + conversion.revision.slice(0, 8)} size={35} mono />
			{/snippet}
		</Readout>
		{#each [conversion.bytes, bytes] as size, i (i)}
			{@const y = 144 + i * 167}
			{@const color = i ? weights : hub}
			{@const w = (width * size) / conversion.bytes}
			<Label
				x={66}
				{y}
				anchor="start"
				text={i ? 'Q4_0.gguf' : 'Entire repository'}
				size={33}
				weight={630}
			/>
			<Label
				x={894}
				{y}
				anchor="end"
				text={fileSize(size)}
				{color}
				size={34}
				weight={700}
				tabular
			/>
			<rect x="66" y={y + 23} {width} height="51" rx="8" fill="var(--surface-3)" />
			<rect x="66" y={y + 23} width={w} height="51" rx="7" fill={color} />
			{#if i}
				<path d="M{66 + w} {y + 86}v12H66v-12" fill="none" stroke={color} stroke-width="3" />
				<Label
					x={129}
					y={y + 106}
					text={((100 * size) / conversion.bytes).toFixed(1) + '% of the bytes'}
					{color}
					size={26}
					anchor="start"
					weight={620}
				/>
			{:else}
				<path
					d="M{66 + width * cycle(t, 4)} {y + 25}v47"
					stroke="var(--surface)"
					opacity=".8"
					stroke-width="5"
				/>
			{/if}
		{/each}
		<Ledger
			items={[
				{ label: 'Dry run', value: 'Preview only', short: 'Preview', color: hub },
				{ label: 'Cached already', value: cached ? 'Yes' : 'No', short: cached ? 'Saved' : 'New' },
				{
					label: 'Would fetch',
					value: fileSize(cached ? 0 : bytes),
					color: cached ? local : weights
				}
			]}
		/>
	{:else}
		<Label x={480} y={61} text={number(bytes) + ' bytes'} size={36} weight={650} tabular />
		<File x={148} y={206} color={weights} name="Q4_0" />
		<Label x={148} y={347} text="Hub" color={weights} size={33} weight={670} />
		{#if progress < 1}
			<Signal from={250} to={672} y={207} {t} period={1.7 / Math.sqrt(rate / 100)} color={hub} />
		{:else}
			<path d="M250 207H672" stroke={local} stroke-width="3" />
			<circle cx="460" cy="207" r="25" fill="var(--surface)" stroke={local} stroke-width="3" />
			<path d="M449 205l8 9 16-18" fill="none" stroke={local} stroke-width="5" />
		{/if}
		<Label x={460} y={151} color={hub} text={rate + ' Mb/s'} size={37} weight={650} />
		<Label x={460} y={287} text={(rate / 8).toLocaleString('en-US') + ' MB/s'} size={32} tabular />
		<path
			d="M710 214L740 144H874L904 214Z"
			fill={local}
			fill-opacity=".09"
			stroke={local}
			stroke-width="4"
		/>
		<rect
			x="710"
			y="214"
			width="194"
			height="62"
			rx="10"
			fill="var(--surface)"
			stroke={local}
			stroke-width="4"
		/>
		<path d="M735 245h98" stroke={local} stroke-width="9" stroke-linecap="round" />
		<circle cx="878" cy="245" r="8" fill={local} />
		<Label x={807} y={347} color={local} text="Disk" size={33} weight={670} />
		<rect x="66" y="383" {width} height="22" rx="8" fill="var(--surface-3)" />
		<rect x="66" y="383" width={width * progress} height="22" rx="8" fill={local} />
		<Label
			x={480}
			y={452}
			text={'Model time  ' + (progress * time).toFixed(2) + ' s  /  ' + time.toFixed(2) + ' s'}
			tabular
			size={27}
			weight={600}
		/>
		<Ledger
			items={[
				{ label: 'Link speed', value: rate + ' Mb/s', color: hub },
				{ label: 'Payload per second', value: rate / 8 + ' MB/s' },
				{ label: 'Ideal transfer', value: time.toFixed(2) + ' s', color: local }
			]}
		/>
	{/if}
</g>
