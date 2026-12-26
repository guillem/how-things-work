<script lang="ts">
	import { Label } from '#lib/draw/index.ts';
	import { Readout, type StageProps } from '#lib/explainer/index.ts';
	import Chip from '#lib/local-model/Chip.svelte';
	import File from '#lib/local-model/File.svelte';
	import Signal from '#lib/local-model/Signal.svelte';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { fileSize, ggufBytes } from '#lib/local-model/smol.ts';
	import { question } from '#lib/local-model/commands.ts';
	import { request } from '../hub';

	let { step, t, params }: StageProps = $props();
	const wanted = $derived(params.wanted === 'Q8_0' ? 'Q8_0' : 'Q4_0');
	const plan = $derived(request(wanted, params.offline === true));
	const hub = 'var(--lm-hub)',
		weights = 'var(--lm-weights)',
		local = 'var(--lm-local)',
		red = 'var(--lm-limit)';
	const ink = $derived(plan.missing ? red : plan.present ? local : hub);
</script>

<g>
	{#if step.id === 'cache'}
		<Label x={480} y={65} size={36} weight={660} text={'Requesting ' + wanted + '.gguf'} />
		<rect
			x="316"
			y="110"
			width="604"
			height="328"
			rx="29"
			stroke={local}
			stroke-width="3"
			fill={local}
			fill-opacity=".05"
		/>
		<Label x={617} y={163} text="Local cache" size={33} color={local} weight={650} />
		<Label x={111} y={166} text="Hub" size={34} color={params.offline ? red : hub} />
		<File x={111} y={281} color={hub} name={wanted} scale={0.85} />
		<Label
			x={111}
			y={419}
			size={31}
			text={params.offline ? 'Offline' : 'Online'}
			color={params.offline ? red : hub}
		/>
		{#if plan.transfer}
			<Signal from={188} to={381} y={300} {t} color={hub} />
		{:else}
			<path d="M194 300H362" stroke="var(--stage-line)" stroke-width="4" stroke-dasharray="8 8" />
			<path
				d="M258 283l34 34m0-34l-34 34"
				stroke="var(--text-muted)"
				stroke-width="6"
				stroke-linecap="round"
			/>
		{/if}
		{#each ['Q4_0', 'Q8_0'] as version, i (version)}
			{@const exists = i === 0 || plan.transfer > 0}
			{@const focus = version === wanted}
			{@const y = 252 + 108 * i}
			<g opacity={focus || i === 0 ? 1 : 0.5}>
				<rect
					x="393"
					y={y - 37}
					width="175"
					height="66"
					rx="11"
					fill="var(--surface)"
					stroke={exists ? weights : 'var(--stage-line)'}
					stroke-width={focus ? 4 : 2}
					stroke-dasharray={exists ? undefined : '6 6'}
				/>
				<Label
					x={480}
					y={y + 6}
					text={version}
					size={32}
					mono
					weight={630}
					color={exists ? weights : 'var(--stage-ink-muted)'}
				/>
				{#if exists}
					{#if focus}<Signal from={586} to={663} y={y - 4} {t} color={local} />
					{:else}<path d="M586 {y - 4}h76" stroke={local} stroke-width="3" />{/if}
				{/if}
				<Label
					x={785}
					y={y + 6}
					text={exists ? fileSize(i ? ggufBytes.Q8_0 : ggufBytes.Q4_0) : 'Absent'}
					size={31}
					weight={670}
					color={exists ? local : focus ? red : 'var(--stage-ink-muted)'}
					tabular
				/>
			</g>
		{/each}
		<Readout id="paths">
			<Label x={480} y={202} text="Snapshot link" size={18} /><Label
				x={785}
				y={202}
				text="Stored blob"
				size={18}
			/>
		</Readout>
		<Ledger
			items={[
				{ label: 'Lookup', value: plan.status, color: ink },
				{ label: 'Download', value: fileSize(plan.transfer), color: hub },
				{ label: 'Files on disk', value: fileSize(plan.stored), color: local }
			]}
		/>
	{:else}
		<rect
			x="49"
			y="44"
			width="740"
			height="99"
			rx="25"
			stroke={hub}
			stroke-width="3"
			fill={hub}
			fill-opacity=".065"
		/>
		<path d="M118 145l-26 25v-25" stroke={hub} stroke-width="3" fill="none" />
		<Label x={419} y={107} size={35} weight={600} text={question} />
		<File x={154} y={289} color={weights} name="Q4_0" scale={0.92} />
		<Signal from={253} to={415} y={289} {t} color={weights} />
		<Chip x={525} y={289} name="CPU" color={local} {t} />
		<Signal from={639} to={803} y={289} color={local} {t} />
		<g fill={local}>
			{#each [66, 82, 43] as width, i (i)}<rect
					x="829"
					y={256 + i * 27}
					{width}
					height="13"
					rx="6"
				/>{/each}
		</g>
		<Label
			x={480}
			y={437}
			text="The capital of France is Paris."
			size={37}
			weight={650}
			color={local}
		/>
		<Ledger
			items={[
				{ label: 'Weights', value: 'Local file', color: weights },
				{ label: 'Program', value: 'llama.cpp' },
				{ label: 'Network', value: 'Offline', color: local }
			]}
		/>
	{/if}
</g>
