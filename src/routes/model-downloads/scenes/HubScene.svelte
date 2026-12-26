<script lang="ts">
	import { Label, wave } from '#lib/draw/index.ts';
	import { Readout, type StageProps } from '#lib/explainer/index.ts';
	import File from '#lib/local-model/File.svelte';
	import Chip from '#lib/local-model/Chip.svelte';
	import Signal from '#lib/local-model/Signal.svelte';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import { fileSize, number } from '#lib/local-model/smol.ts';
	import { inventory, match } from '../hub';

	let { step, t, params }: StageProps = $props();
	const gguf = $derived(params.repo === 'conversion');
	const repo = $derived(inventory(gguf));
	const selection = $derived(match(String(params.runtime), String(params.pack)));
	const hub = 'var(--lm-hub)',
		weights = 'var(--lm-weights)',
		local = 'var(--lm-local)',
		red = 'var(--lm-limit)';
	const ok = $derived(selection.result === 'Ready');
	const runtime = $derived(params.runtime === 'llama' ? 'llama.cpp' : 'Transformers');
</script>

<g>
	{#if step.id === 'repo'}
		<Readout id="source" label="Repository" value={repo.repo}>
			<Label x={480} y={63} size={26} weight={660} mono text={repo.repo} />
			{#snippet narrow()}
				<Label
					x={480}
					y={65}
					size={35}
					weight={650}
					text={gguf ? 'bartowski / GGUF' : 'HuggingFaceTB / original'}
				/>
			{/snippet}
		</Readout>
		<path
			d="M50 136 Q50 115 71 115H271L312 151H892 Q910 151 910 170V424 Q910 443 891 443H70 Q50 443 50 423Z"
			fill={hub}
			fill-opacity=".075"
			stroke={hub}
			stroke-width="3"
		/>
		<Label
			x={165}
			y={151}
			color={hub}
			mono
			text={repo.revision.slice(0, 8)}
			weight={600}
			size={25}
			halo={false}
		/>
		{#each repo.examples as file, i (file.name)}
			{@const x = 210 + 270 * i}
			{@const isMatrix = gguf || i === 0}
			<g transform="translate(0 {-8 * wave(t, 3, -i / 3)})">
				<File
					{x}
					y={267}
					color={isMatrix ? weights : hub}
					name={gguf ? file.name.split('.')[0] : ['BF16', 'JSON', 'BPE'][i]}
					matrix={isMatrix}
				/>
			</g>
			<Readout id={'file' + i}>
				<Label {x} y={382} text={file.name} size={21} weight={600} mono />
				<Label
					{x}
					y={415}
					text={file.bytes < 1e6 ? number(file.bytes) + ' B' : fileSize(file.bytes)}
					size={21}
				/>
				{#snippet narrow()}
					<Label
						{x}
						y={404}
						text={file.bytes < 1e6 ? number(file.bytes) + ' B' : fileSize(file.bytes)}
						size={34}
						weight={650}
					/>
				{/snippet}
			</Readout>
		{/each}
		<Ledger
			items={[
				{ label: 'In this snapshot', value: repo.files + ' files', color: hub },
				{ label: 'Other files', value: '+' + repo.rest, short: '3 shown' },
				{ label: 'All files together', value: fileSize(repo.bytes) }
			]}
		/>
	{:else}
		<Label
			x={232}
			y={67}
			text={selection.gguf ? 'Q4_0.gguf' : selection.complete ? 'Model folder' : 'Weights only'}
			size={34}
			color={weights}
			weight={680}
		/>
		<Label x={732} y={67} text={runtime} size={34} color={hub} weight={680} />
		<File x={120} y={249} color={weights} name={selection.gguf ? 'GGUF' : 'BF16'} scale={1.18} />
		{#each ['Weights', 'Config', 'Tokenizer'] as part, i (part)}
			{@const included = i === 0 || selection.complete}
			{@const y = 178 + i * 78}
			<circle cx="238" cy={y - 7} r="15" fill={included ? local : red} fill-opacity=".14" />
			<path
				d={included ? 'M230 ' + (y - 8) + 'l6 6 11-13' : 'M231 ' + (y - 14) + 'l14 14m0 -14l-14 14'}
				stroke={included ? local : red}
				stroke-width="4"
				fill="none"
				stroke-linecap="round"
			/>
			<Label
				x={267}
				{y}
				anchor="start"
				text={part}
				size={32}
				color={included ? local : red}
				weight={600}
			/>
		{/each}
		{#if ok}
			<Signal from={456} to={594} y={245} {t} color={local} />
		{:else}
			<path d="M466 245H591" stroke={red} stroke-width="3" stroke-dasharray="6 6" />
			<circle cx="528" cy="245" r="25" fill="var(--stage-bg)" stroke={red} stroke-width="4" />
			<path d="M515 245h26" stroke={red} stroke-width="6" />
		{/if}
		<Chip x={732} y={243} color={ok ? local : hub} {t} on={ok} name="CPU" scale={1.25} />
		<Label
			x={480}
			y={432}
			text={ok ? 'The pieces match' : selection.result}
			color={ok ? local : red}
			weight={650}
			size={37}
		/>
		<Ledger
			items={[
				{
					label: 'Selected',
					value: selection.files === 1 ? '1 file' : selection.files + ' files',
					color: weights
				},
				{ label: 'Download size', value: fileSize(selection.bytes) },
				{
					label: 'Standard loader',
					value: selection.result,
					short: ok ? 'Fits' : 'Change',
					color: ok ? local : red
				}
			]}
		/>
	{/if}
</g>
