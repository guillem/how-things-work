<script lang="ts">
	import { exchange, nextCity, slowReply } from '../../routes/how-chatbots-answer/story';
	import { smol } from '#lib/local-model/tensors.ts';

	let { slug }: { slug?: string } = $props();

	// The same recorded question as the introduction. Only the prompt, token
	// choices and scores are recorded. The drawings are symbols, not activations.
	const japan = exchange('japan');
	const france = exchange('france');
	const country = japan.ids.at(-2)!;
	const tokyo = nextCity('japan');
	const paris = nextCity('france');
	const chance = (p: number) => Math.round(p * 100) + '%';
	const phases = [
		{
			label: 'Tokens',
			icon: 'M2 5h8v6H2z M14 5h11v6H14z M2 15h13v6H2z M19 15h6v6h-6z',
			example: japan.question,
			text: `The app splits this question into ${japan.ids.length} pieces called tokens. The piece “${japan.pieces.at(-2)}” gets ID ${country}. The little mark before Japan stands for a space. The app adds more tokens to mark who spoke.`,
			lessons: [
				'how-chatbots-answer',
				'ngram-text-models',
				'tokenization',
				'chat-templates',
				'prompting-and-evaluation',
				'retrieval-augmented-generation'
			]
		},
		{
			label: 'Look up',
			icon: 'M3 3h21v20H3z M3 9h21M3 16h21M10 3v20M17 3v20M5 12.5h17',
			example: `Row ${country} → ${smol.width} numbers`,
			text: `The ID is an address. SmolLM2 reads that row of a table from the model file. “${france.pieces.at(-2)}” has a different address, ${france.ids.at(-2)}. Training shapes the numbers in the table.`,
			lessons: [
				'embeddings',
				'model-downloads',
				'model-files',
				'weight-quantization',
				'lora-adapters',
				'qlora'
			]
		},
		{
			label: 'Mix',
			icon: 'M3 4h4v4H3zM20 4h4v4h-4zM11.5 18h4v4h-4zM5 8Q5 13 13.5 18M22 8Q22 13 13.5 18M13.5 4v10',
			example: tokyo.prefix + ' …',
			text: `At each of ${smol.layers} layers, attention draws information from the text so far. The last position can use “Japan” when predicting what follows “is”. During a reply the app can reuse earlier keys and values.`,
			lessons: [
				'neural-networks',
				'transformers',
				'positional-encoding',
				'residual-stream-logit-lens',
				'kv-cache-inference',
				'local-model-memory'
			]
		},
		{
			label: 'Chances',
			icon: 'M3 4h21v4H3zM3 11h13v4H3zM3 18h7v4H3z',
			example: tokyo.choices
				.slice(0, 2)
				.map((c) => c.name + ' ' + chance(c.chance))
				.join('  ·  '),
			text: `Scores become chances for the next token. In the Japan run, ${tokyo.choices[0].name} leads. When we ask about France, ${paris.choices[0].name} leads at ${chance(paris.choices[0].chance)}. The prompt changed. The stored weights stayed fixed.`,
			lessons: [
				'learning-from-data',
				'gradient-descent',
				'training-a-tiny-language-model',
				'scaling-laws',
				'rlhf-alignment',
				'fine-tuning'
			]
		},
		{
			label: 'Choose',
			icon: 'M7 5h12a6 6 0 0 1 0 12H3m5-5-5 5 5 5M4 5l2 2 4-5',
			example: japan.answer,
			text: `The app picks the most likely token in this recording and feeds it back. After “${tokyo.choices[0].name}” comes a period. Pick eight is “${slowReply(8).now}”, an invisible stop signal. A limit on new tokens can stop the loop too.`,
			lessons: [
				'language-models',
				'chain-of-thought-scratchpad',
				'speculative-decoding',
				'local-inference',
				'structured-output',
				'tool-calling',
				'agent-harnesses'
			]
		}
	];
	const here = $derived(phases.findIndex((p) => slug && p.lessons.includes(slug)));
	let selected = $state<number>();
	const active = $derived(selected ?? Math.max(0, here));
	let expanded = $state(false);
	const visible = $derived(expanded || !slug);
</script>

<div class="map" role="group" aria-label="How a reply forms">
	<div class="map-title">
		<strong>How a reply forms</strong>
		{#if slug}
			<button
				class="open"
				type="button"
				aria-expanded={visible}
				onclick={() => (expanded = !expanded)}
				>{visible ? 'Hide example' : 'SmolLM2 example'}
				<span aria-hidden="true">{visible ? '−' : '+'}</span></button
			>
		{:else}
			<span>One turn with SmolLM2</span>
		{/if}
	</div>
	<div class="row">
		{#each phases as phase, i (phase.label)}
			<button
				class="node"
				type="button"
				class:here={i === here}
				aria-pressed={i === active}
				aria-label={phase.label + (i === here ? ' · this lesson' : '')}
				onclick={() => {
					selected = i;
					expanded = true;
				}}
			>
				<svg viewBox="0 0 27 26" width="27" height="26" aria-hidden="true"
					><path d={phase.icon} /></svg
				>
				<span>{phase.label}</span>
			</button>
		{/each}
	</div>
	<div class="loop"><span>Add the token and repeat</span></div>
	{#if visible}
		<div class="example" aria-live="polite">
			<strong>{phases[active].example}</strong>
			<p>{phases[active].text}</p>
		</div>
	{/if}
</div>

<style>
	button {
		background: none;
		border: 0;
	}
	.map {
		container-type: inline-size;
		--ink: var(--topic-ink, var(--accent));
		margin-top: 14px;
		max-width: 660px;
	}
	.map-title,
	.row,
	.loop {
		display: flex;
		align-items: center;
	}
	.map-title {
		justify-content: space-between;
		font-size: 0.81rem;
		gap: 4px;
		line-height: 1.35;
		flex-wrap: wrap;
		margin-bottom: 5px;
	}
	.map-title strong {
		font-weight: 620;
	}
	.map-title > span {
		color: var(--text-muted);
	}
	.open {
		color: var(--ink);
		font-weight: 560;
		padding: 6px 0;
		cursor: pointer;
	}
	.open:hover {
		text-decoration: underline;
	}
	.row {
		gap: min(3cqi, 20px);
	}
	.node {
		position: relative;
		cursor: pointer;
		flex: 1;
		min-width: 0;
		display: grid;
		place-items: center;
		gap: 3px;
		padding: 6px 0 7px;
		border-radius: 9px;
		color: var(--text-muted);
		font-weight: 590;
		font-size: 0.8rem;
		line-height: 1.3;
	}
	.node:hover {
		background: var(--surface-2);
		color: var(--ink);
	}
	.node[aria-pressed='true'] {
		color: var(--ink);
		background: color-mix(in oklab, var(--ink) 8%, var(--surface));
		box-shadow: inset 0 0 0 1.4px var(--ink);
	}
	.node.here span {
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	.node svg {
		fill: none;
		stroke: currentColor;
		stroke-width: 1.8;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.node:not(:last-child)::after {
		content: '';
		position: absolute;
		top: 43%;
		left: calc(100% + min(1.5cqi, 10px));
		width: 6px;
		height: 6px;
		transform: translate(-65%, -50%) rotate(45deg);
		border-right: 1.6px solid var(--text-faint);
		border-top: 1.6px solid var(--text-faint);
	}
	.loop {
		margin: 4px 9% 0;
		font-size: 0.76rem;
		justify-content: center;
		line-height: 1.32;
		color: var(--text-muted);
		position: relative;
		text-align: center;
	}
	.loop:before {
		content: '';
		position: absolute;
		inset: 0 0 50%;
		border: 1.5px solid var(--border-strong);
		border-top: 0;
		border-radius: 0 0 8px 8px;
	}
	.loop:after {
		content: '';
		position: absolute;
		left: 1px;
		top: 0;
		width: 6px;
		height: 6px;
		border-left: 1.5px solid var(--text-faint);
		border-top: 1.5px solid var(--text-faint);
		transform: translate(-50%, 0) rotate(45deg);
	}
	.loop span {
		padding: 0 6px;
		background: var(--bg);
		z-index: 1;
		max-width: 90%;
	}
	.example {
		padding: 10px 14px;
		border: 1px solid var(--border);
		background: var(--surface);
		border-radius: var(--radius-md);
		margin-top: 8px;
		font-size: 0.895rem;
		line-height: 1.45;
		text-wrap: pretty;
	}
	.example strong {
		display: block;
		color: var(--ink);
		margin-bottom: 3px;
	}
	@container (max-width:365px) {
		.node {
			font-size: clamp(0.68rem, 3.65cqi, 0.76rem);
		}
		.node svg {
			width: 22px;
			height: 22px;
		}
		.row {
			gap: 9px;
		}
		.map-title {
			font-size: 0.78rem;
		}
		.loop {
			font-size: 0.72rem;
		}
	}
</style>
