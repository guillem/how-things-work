<script lang="ts">
	import { Label, cycle } from '#lib/draw/index.ts';
	import { Readout, type StageProps } from '#lib/explainer/index.ts';
	import Ledger from '#lib/local-model/Ledger.svelte';
	import File from '#lib/local-model/File.svelte';
	import Signal from '#lib/local-model/Signal.svelte';
	import { number, fileSize } from '#lib/local-model/smol.ts';
	import { profile, cache, memory } from '../memory';
	let { step, params, t, reduced, firstPass }: StageProps = $props();
	const model = $derived(profile(params.example));
	const tensors = $derived(model.file - model.header);
	const kv = $derived(cache(model, 1, 1, Number(params.precision)));
	const violet = 'var(--lm-weights)',
		green = 'var(--lm-local)',
		blue = 'var(--lm-hub)',
		orange = 'var(--lm-token)';
	const stride = $derived(640 / model.kvHeads);
</script>

<g>
	<Label x={480} y={57} text={model.name} size={36} weight={680} />
	{#if step.id === 'weights'}
		<File x={189} y={233} name="GGUF" color={blue} scale={1.28} />
		<Signal from={300} to={521} y={227} {t} color={violet} />
		<Label x={409} y={185} text="Read" color={violet} size={29} weight={630} />
		<rect
			x="551"
			y="146"
			width="333"
			height="164"
			rx="18"
			stroke={violet}
			stroke-width="4"
			fill={violet}
			fill-opacity=".08"
		/>
		{#each Array(12).keys() as i (i)}
			<rect
				x={568 + 50 * (i % 6)}
				y={164 + 57 * Math.floor(i / 6)}
				width="42"
				height="50"
				rx="5"
				fill={violet}
				fill-opacity={reduced ? 0.8 : 0.36 + 0.5 * cycle(t, 2.2, -(i % 6) / 6)}
			/>
		{/each}
		{#each Array(24).keys() as i (i)}
			<path d="M{567 + i * 13} 293v17" stroke={violet} stroke-width="6" />
		{/each}
		<Label x={189} y={391} text="Whole file" size={32} color={blue} weight={640} />
		<Label x={718} y={391} text="Weight arrays" size={32} color={violet} weight={640} />
		<Label x={480} y={448} text={number(tensors) + ' bytes of weights'} size={27} tabular />
		<Ledger
			items={[
				{ label: 'On disk', value: fileSize(model.file), color: blue },
				{ label: 'Header and padding', value: memory(model.header) },
				{ label: 'Arrays in memory', value: memory(tensors), color: violet }
			]}
		/>
	{:else if firstPass}
		{@const sample = cache(model, 1024, 512, Number(params.precision))}
		<Label x={480} y={114} text="One slot holds one token’s keys and values" size={29} />
		{#each ['Keys', 'Values'] as name, i (name)}
			{@const x = 70 + 420 * i}
			{@const color = i ? green : orange}
			<rect
				{x}
				y="144"
				width="400"
				height="76"
				rx="12"
				stroke={color}
				fill={color}
				fill-opacity=".08"
				stroke-width="2.5"
			/>
			<Label
				x={x + 200}
				y={193}
				text={name + ' · ' + memory(sample.perToken / 2)}
				size={30}
				{color}
				weight={650}
			/>
		{/each}
		<Label x={480} y={287} text="1,024 slots reserved" color={blue} size={32} weight={640} />
		<rect
			x="70"
			y="313"
			width="820"
			height="64"
			rx="6"
			fill={blue}
			fill-opacity=".09"
			stroke={blue}
			stroke-width="3"
		/>
		<rect
			x="70"
			y="313"
			width={(820 * sample.occupied) / sample.context}
			height="64"
			rx="6"
			fill={green}
			fill-opacity=".85"
		/>
		{#each Array(15).keys() as i (i)}
			<path d="M{70 + ((i + 1) * 820) / 16} 314v62" stroke="var(--stage-bg)" stroke-width="3" />
		{/each}
		<Label x={275} y={431} text="512 filled" color={green} size={30} weight={650} />
		<Label x={685} y={431} text="512 still empty" size={30} />
		<Ledger
			items={[
				{ label: 'One slot', value: memory(sample.perToken) },
				{ label: '512 filled', value: memory(sample.live), color: green },
				{ label: '1,024 reserved', value: memory(sample.capacity), color: blue }
			]}
		/>
	{:else}
		<Label
			x={480}
			y={116}
			text={'One token · ' + model.kvHeads + ' KV heads per layer'}
			size={29}
		/>
		{#each ['Key', 'Value'] as name, j (name)}
			{@const color = j ? green : orange}
			<Label x={137} y={198 + j * 93} text={name} size={30} anchor="end" weight={660} {color} />
			{#each Array(model.kvHeads).keys() as i (i)}
				{@const x = 164 + i * stride}
				<rect
					{x}
					y={154 + j * 93}
					width={stride - 10}
					height="65"
					rx="9"
					stroke={color}
					fill={color}
					fill-opacity=".09"
					stroke-width="2.5"
				/>
				<Label
					x={x + (stride - 10) / 2}
					y={197 + j * 93}
					text={model.headWidth + ' × ' + params.precision + ' B'}
					size={25}
					weight={630}
					{color}
					tabular
				/>
			{/each}
		{/each}
		<path d="M164 331v13H794v-13" stroke="var(--stage-line)" stroke-width="2" fill="none" />
		{#each Array(model.layers.length).keys() as i (i)}
			{@const w = 640 / model.layers.length}
			<rect
				x={160 + i * w}
				y="365"
				width={w - 4}
				height="29"
				rx="3"
				fill={blue}
				opacity={reduced ? 0.73 : 0.4 + 0.56 * cycle(t, 3, -i / model.layers.length)}
			/>
		{/each}
		<Label
			x={480}
			y={444}
			text={model.layers.length + ' layers'}
			size={31}
			weight={660}
			color={blue}
		/>
		<Readout
			id="heads"
			label="Keys and values"
			value={model.kvHeads + ' heads × ' + model.headWidth + ' numbers each'}
		/>
		<Ledger
			items={[
				{ label: 'One layer', value: memory(kv.perLayer), color: blue },
				{ label: 'Bytes per token', value: number(kv.perToken) },
				{ label: 'One token', value: memory(kv.perToken), color: green }
			]}
		/>
	{/if}
</g>
