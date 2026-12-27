<script lang="ts">
	/**
	 * The default model as a stack (characters in at the bottom, 65 probabilities out at the top)
	 * with the weights in each part, counted from the model's own layout, beside the training
	 * step: a forward pass up the stack, the loss, a backward pass down it, an update. A pulse
	 * travels up, then down, as a function of t (one cycle every 8 s); under reduced motion the
	 * four stages are all lit and no pulse is drawn.
	 */
	import { Label, cycle, smoothstep } from '#lib/draw/index.ts';
	import { Readout, type StageProps } from '#lib/explainer/index.ts';
	import { layout } from '../tiny-gpt';
	import { configOf, DEFAULT, STEPS, TOKENS, batchOf, HEADS } from '../train';
	import { practice, speakerBreaks } from '../runs';
	import { int, pct, visible } from './shared';

	let { t, reduced, firstPass, params }: StageProps = $props();

	const config = configOf(65, DEFAULT.width, DEFAULT.context);
	const L = layout(config);
	const sum = (prefix: string) =>
		L.slots.filter((s) => s.name.startsWith(prefix)).reduce((a, s) => a + s.size, 0);
	const emb = L.wte.size + L.wpe.size;
	const blocks = [0, 1].map((l) => ({
		attn: sum(`h${l}.attn`),
		mlp: sum(`h${l}.mlp`),
		all: sum(`h${l}.`)
	}));
	const readout = L.lnfg.size + L.lnfb.size + L.wout.size + L.bout.size;

	// ---- the cycle: forward 0–0.4, loss 0.4–0.5, backward 0.5–0.9, update 0.9–1
	const u = $derived(reduced ? -1 : cycle(t, 8));
	const stage = $derived(u < 0 ? -1 : u < 0.4 ? 0 : u < 0.5 ? 1 : u < 0.9 ? 2 : 3);
	const lit = (i: number) => (stage < 0 || stage === i ? 1 : 0.78);

	// the stack, bottom to top
	const SX = 40;
	const SW = 440;
	const IN_Y = 540;
	const boxes = $derived([
		{
			key: 'emb',
			y: 470,
			h: 44,
			title: firstPass ? 'character and position' : 'token + position embeddings',
			w: emb,
			tone: 'emb'
		},
		{ key: 'b1', y: 360, h: 84, title: 'block 1', w: blocks[0].all, tone: 'block' },
		{ key: 'b2', y: 250, h: 84, title: 'block 2', w: blocks[1].all, tone: 'block' },
		{
			key: 'out',
			y: 180,
			h: 44,
			title: firstPass ? 'scores for the next character' : 'layer norm + read-out',
			w: readout,
			tone: 'emb'
		}
	]);
	const TOP = 112; // the probabilities
	const LOSS_Y = 64;
	// the pulse: up the stack while forward, down it while backward
	const pulseY = $derived.by(() => {
		if (u < 0) return null;
		if (u < 0.4) return IN_Y - smoothstep(0, 0.4, u) * (IN_Y - LOSS_Y);
		if (u >= 0.5 && u < 0.9) return LOSS_Y + smoothstep(0.5, 0.9, u) * (IN_Y - 20 - LOSS_Y);
		return null;
	});
	const pulseColor = $derived(u < 0.45 ? 'var(--ttlm-forward)' : 'var(--ttlm-backward)');
	const updateFlash = $derived(u >= 0.9 ? 1 - Math.abs((u - 0.95) / 0.05) : 0);

	// The training diagram always shows the first update. The separate replay
	// scores two fixed passages without sending any gradient back to the stack.
	const window = Array.from(practice.prefix.slice(-6));
	const after = $derived(params.replay === 'after');
	const readings = $derived(speakerBreaks(after ? 100 : 0));
	const takeaway = $derived(
		after
			? 'The pattern carries over to the unseen passage.'
			: 'Both passages are scored with fixed weights.'
	);

	const stages = $derived([
		{
			title: '1  Forward',
			lines: [
				`${batchOf(DEFAULT.context)} stretches of ${DEFAULT.context} characters go in.`,
				'Guess the next character at every position.'
			]
		},
		{
			title: '2  Loss',
			lines: [
				firstPass
					? 'Find the penalty for each guess.'
					: 'Compute −ln p of each real next character.',
				`Average all ${int(TOKENS)} penalties.`
			]
		},
		{
			title: '3  Backward',
			lines: [
				firstPass ? 'Work backwards to find how each weight' : 'Find the gradient of the loss',
				firstPass ? 'affects the average penalty.' : `with respect to all ${int(L.total)} weights.`
			]
		},
		{
			title: '4  Update',
			lines: [
				firstPass
					? 'Adjust the weights a little to reduce loss.'
					: 'AdamW moves every weight a little downhill.',
				`Repeat with fresh examples for ${int(STEPS)} steps.`
			]
		}
	]);
	const PX = 512;
	const PW = 416;
</script>

<g>
	<!-- the input characters -->
	<Label x={SX + 12} y={IN_Y + 20} anchor="start" size={15} weight={650} text="Practice" />
	{#each window as c, i (i)}
		<rect
			x={SX + 116 + i * 36}
			y={IN_Y}
			width="32"
			height="28"
			rx="4"
			fill="var(--surface)"
			stroke="var(--border)"
			opacity={lit(0)}
		/>
		<text
			x={SX + 132 + i * 36}
			y={IN_Y + 20}
			text-anchor="middle"
			font-size="17"
			style:font-family="var(--font-mono)"
			opacity={lit(0)}>{visible(c)}</text
		>
	{/each}
	<Label x={SX + SW - 12} y={IN_Y + 20} anchor="end" size={15} text="Next?" />

	<!-- the stack -->
	<line
		x1={SX + SW / 2}
		x2={SX + SW / 2}
		y1={IN_Y - 2}
		y2={LOSS_Y + 14}
		stroke="var(--stage-line)"
		stroke-width="2"
	/>
	{#each boxes as b (b.key)}
		<rect
			x={SX}
			y={b.y}
			width={SW}
			height={b.h}
			rx="8"
			fill={b.tone === 'block' ? 'var(--ttlm-block)' : 'var(--surface)'}
			stroke={updateFlash > 0 ? 'var(--ttlm-backward)' : 'var(--border)'}
			stroke-width={1 + 2 * updateFlash}
		/>
		<Label x={SX + 14} y={b.y + 22} anchor="start" size={13} weight={650} text={b.title} />
		<Label
			x={SX + SW - 14}
			y={b.y + 22}
			anchor="end"
			size={12}
			muted
			tabular
			text="{int(b.w)} weights"
		/>
		{#if b.tone === 'block'}
			{@const l = b.key === 'b1' ? 0 : 1}
			<rect
				x={SX + 14}
				y={b.y + 34}
				width={SW / 2 - 21}
				height="38"
				rx="6"
				fill="var(--surface)"
				stroke="var(--border)"
			/>
			<Label x={SX + 24} y={b.y + 51} anchor="start" size={12} text="attention ({HEADS} heads)" />
			<Label
				x={SX + 24}
				y={b.y + 66}
				anchor="start"
				size={11}
				muted
				tabular
				text="{int(blocks[l].attn)} weights"
			/>
			<rect
				x={SX + SW / 2 + 7}
				y={b.y + 34}
				width={SW / 2 - 21}
				height="38"
				rx="6"
				fill="var(--surface)"
				stroke="var(--border)"
			/>
			<Label
				x={SX + SW / 2 + 17}
				y={b.y + 51}
				anchor="start"
				size={12}
				text={firstPass ? 'small network' : 'MLP (4 × wider)'}
			/>
			<Label
				x={SX + SW / 2 + 17}
				y={b.y + 66}
				anchor="start"
				size={11}
				muted
				tabular
				text="{int(blocks[l].mlp)} weights"
			/>
		{/if}
	{/each}
	<Label x={SX + SW / 2} y={26} size={16} weight={650} text="First practice batch" />
	<rect
		x={SX}
		y={TOP - 16}
		width={SW}
		height={68}
		rx={8}
		fill="var(--surface)"
		stroke="var(--border)"
	/>
	<Label
		x={SX + SW / 2}
		y={TOP + 8}
		size={15}
		weight={650}
		text="The play starts a new line ↵   ·   chance {pct(practice.lineBreak[0])}"
	/>
	{#if firstPass}
		<Label
			x={SX + SW / 2}
			y={TOP + 34}
			size={14}
			text="A low chance for the right answer means a big penalty."
		/>
	{:else}
		{#each practice.topBefore as [c, p], i (i)}
			<Label x={SX + 61 + i * 106} y={TOP + 35} size={13} mono text="{visible(c)} {pct(p)}" />
		{/each}
	{/if}
	<rect
		x={SX + 60}
		y={LOSS_Y - 14}
		width={SW - 120}
		height="28"
		rx="14"
		fill="var(--surface)"
		stroke={stage === 1 ? 'var(--ttlm-train)' : 'var(--border)'}
		stroke-width={stage === 1 ? 2 : 1}
	/>
	<Label
		x={SX + SW / 2}
		y={LOSS_Y + 5}
		size={13}
		weight={650}
		text={firstPass ? 'loss = average penalty' : 'loss: average −ln p(next character)'}
	/>

	{#if pulseY !== null}
		<circle cx={SX + SW / 2} cy={pulseY} r="7" fill={pulseColor} />
	{/if}

	<!-- the training step -->
	<Readout
		id="total"
		order={0}
		label="One training step"
		value="{int(TOKENS)} guesses · {int(L.total)} weights"
	>
		<Label
			x={PX}
			y={30}
			anchor="start"
			size={15}
			weight={650}
			text="One training step · {int(L.total)} weights"
		/>
	</Readout>
	{#each stages as s, i (i)}
		{@const y = 48 + i * 86}
		<g opacity={lit(i)}>
			<rect
				x={PX}
				{y}
				width={PW}
				height="76"
				rx="10"
				fill="var(--surface)"
				stroke={stage === i
					? i < 2
						? 'var(--ttlm-forward)'
						: 'var(--ttlm-backward)'
					: 'var(--border)'}
				stroke-width={stage === i ? 2 : 1}
			/>
			<Readout
				id="stage{i}"
				order={i + 1}
				label={i === 3 ? 'Update' : undefined}
				value={s.lines[0]}
			>
				{#snippet narrow()}
					<Label x={PX + 24} y={y + 50} anchor="start" size={36} weight={650} text={s.title} />
				{/snippet}
				<Label x={PX + 16} y={y + 22} anchor="start" size={15} weight={650} text={s.title} />
				{#each s.lines as line, j (j)}
					<Label x={PX + 16} y={y + 44 + j * 18} anchor="start" size={14} text={line} />
				{/each}
			</Readout>
		</g>
	{/each}

	<rect
		x={PX}
		y="406"
		width={PW}
		height="174"
		rx="10"
		fill="var(--surface)"
		stroke="var(--border)"
	/>
	<Readout id="replay">
		{#snippet narrow()}
			<Label
				x={PX + 16}
				y={438}
				anchor="start"
				size={27}
				weight={650}
				text={after ? 'After 100 updates' : 'Before practice'}
			/>
		{/snippet}
		<Label
			x={PX + 16}
			y={433}
			anchor="start"
			size={16}
			weight={650}
			text="Chance of ↵ · {after ? 'after 100 updates' : 'before practice'}"
		/>
	</Readout>
	{#each readings as row, i (row.role)}
		{@const y = 467 + i * 60}
		{@const color = i ? 'var(--ttlm-val)' : 'var(--ttlm-train)'}
		<Readout
			id="chance{i}"
			order={i - 2}
			label="{row.role} · {row.speaker}"
			value="{pct(row.chance)} line break"
			note={i === 1 ? takeaway : undefined}
			{color}
		>
			{#snippet narrow()}
				<Label x={PX + 16} {y} anchor="start" size={24} text={row.speaker} />
				<Label x={PX + PW - 16} {y} anchor="end" size={24} tabular text={pct(row.chance)} />
			{/snippet}
			<Label x={PX + 16} {y} anchor="start" size={15} text="{row.role} · {row.speaker}" />
			<Label
				x={PX + PW - 16}
				{y}
				anchor="end"
				size={16}
				weight={650}
				tabular
				text={pct(row.chance)}
			/>
		</Readout>
		<rect x={PX + 16} y={y + 10} width={PW - 32} height="14" rx="3" fill="var(--border)" />
		<rect x={PX + 16} y={y + 10} width={(PW - 32) * row.chance} height="14" rx="3" fill={color} />
	{/each}
	<Readout id="takeaway">
		<Label x={PX + 16} y={571} anchor="start" size={13} text={takeaway} />
	</Readout>
</g>
