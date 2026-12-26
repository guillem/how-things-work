<script lang="ts">
	import { Label } from '#lib/draw/index.ts';
	import { type StageProps } from '#lib/explainer/index.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import Chip from '#lib/local-model/Chip.svelte';
	import Signal from '#lib/local-model/Signal.svelte';
	import File from '#lib/local-model/File.svelte';
	let { params, t }: StageProps = $props();
	const app = $derived(params.client === 'app');
	const blue = 'var(--lm-hub)',
		violet = 'var(--lm-weights)',
		green = 'var(--lm-local)',
		orange = 'var(--lm-token)';
</script>

<g>
	<rect
		x="34"
		y="34"
		width="892"
		height="412"
		rx="28"
		stroke="var(--stage-line)"
		stroke-width="2.5"
		fill="var(--stage-ink)"
		fill-opacity=".023"
	/>
	<Label x={480} y={79} text="On this computer" size={33} weight={660} />
	<rect
		x="78"
		y="161"
		width="224"
		height="168"
		rx="16"
		stroke={blue}
		stroke-width="3"
		fill="var(--surface)"
	/>
	<path d="M78 198H302" stroke={blue} stroke-width="2.5" />
	{#each [101, 121, 141] as x (x)}
		<circle {x} cy="180" r="5" fill={blue} />
	{/each}
	{#if app}
		<path
			d="M108 221H221V253H141L122 265V253H108Z M169 272H272V310H258V320L239 310H169Z"
			stroke={blue}
			fill={blue}
			fill-opacity=".12"
			stroke-linejoin="round"
			stroke-width="3"
		/>
	{:else}
		<path
			d="M119 232l25 23-25 23 M165 280h49"
			stroke={blue}
			stroke-width="7"
			stroke-linecap="round"
			fill="none"
		/>
	{/if}
	<Label x={190} y={399} size={29} text={app ? 'Chat app' : 'Terminal'} color={blue} weight={640} />
	<Signal from={327} to={459} y={215} {t} color={blue} />
	<Signal from={327} to={459} y={284} {t} color={green} reverse />
	<Label x={394} y={173} text="Prompt" color={blue} size={25} weight={620} />
	<Label x={394} y={347} text="Reply" color={green} size={25} weight={620} />
	<Chip x={572} y={245} {t} name="CPU" color={green} />
	<Label
		x={572}
		y={399}
		text={app ? 'Local server' : 'llama-cli'}
		color={green}
		weight={650}
		size={29}
	/>
	<File x={817} y={245} name="GGUF" color={violet} />
	<Signal from={671} to={739} y={245} {t} color={violet} reverse />
	<Label x={817} y={399} text="Weights" color={violet} size={29} weight={640} />
	<Ledger
		items={[
			{ label: 'Runtime', value: 'llama.cpp', color: green },
			{
				label: 'Weights stay loaded',
				value: app ? 'Between turns' : 'One run',
				short: app ? 'Kept' : 'One run',
				color: violet
			},
			{ label: 'Remote calls', value: '0', short: '0 remote', color: orange }
		]}
	/>
</g>
