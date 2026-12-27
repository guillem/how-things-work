<script lang="ts">
	/**
	 * GPT-2's tokenizer at work on the reader's text (real BPE, in the browser, see `bpe.ts`).
	 * Phase "tokens": the text as tokens, each with its number. Phase "merges": the merges
	 * replayed in the order GPT-2 learned them (lowest rank first), every piece starting from
	 * single bytes; below, the whole ladder of merges for the longest piece.
	 */
	import { onMount } from 'svelte';
	import { Readout, type StageProps } from '#lib/explainer/index.ts';
	import type { Bpe, Piece } from '../bpe';
	import TextExamples from '#lib/draw/TextExamples.svelte';
	import { MAX_LENGTH, chipWidth, flow, label, message, TOKEN_FILLS, tokenizer } from './shared';
	import { Label } from '#lib/draw/index.ts';
	import { monoWidth } from '#lib/draw/mono.ts';
	import { useReadouts } from '#lib/explainer/readouts.svelte.ts';

	let { step, t, params, reduced, setParam, firstPass }: StageProps = $props();

	const phase = $derived(String(step.hints?.phase ?? 'tokens'));
	const PRESETS = [
		{ label: 'The animal', value: 'The animal' },
		{ label: 'Paris paris', value: 'Paris, in Paris, paris and PARIS' },
		{ label: 'long words', value: 'Tokenization of antidisestablishmentarianism' },
		{ label: 'numbers', value: 'In 2026, π ≈ 3.14159 and 1,000,000 ÷ 7' },
		{ label: 'accents', value: 'Café crème, naïve résumé' },
		{ label: 'emoji', value: 'I love it 🙂👍🏽' },
		{ label: 'code', value: 'def add(a, b):\n    return a + b' }
	];

	onMount(() => {
		if (firstPass && params.msg === undefined) setParam('msg', PRESETS[0].value);
	});
	const msg = $derived(message(params));

	let bpe = $state<Bpe | null>(null);
	let failed = $state(false);
	$effect(() => {
		tokenizer().then(
			(b) => (bpe = b),
			() => (failed = true)
		);
	});

	const pieces = $derived<Piece[]>(bpe ? bpe.pieces(msg) : []);
	const ids = $derived(pieces.flatMap((p) => p.ids));
	const chars = $derived([...msg].length);
	const tokText = (id: number) => (bpe ? label(bpe.text(id)) : '');

	// ---- tokens phase: one chip per token
	const X0 = 40;
	const W = 880;
	const readouts = useReadouts();
	const narrow = $derived(readouts?.out ?? false);
	const Y0 = $derived(narrow ? 116 : 196);
	const idOffset = $derived(narrow ? 32 : 16);
	const count = $derived(
		`${chars} character${chars === 1 ? '' : 's'} → ${ids.length} token${ids.length === 1 ? '' : 's'}`
	);
	/** Chip sizes, largest first: a long text uses the first size whose rows fit on the stage. */
	const SIZES = $derived(
		narrow
			? [
					{ f: 40, h: 68, lh: 122 },
					{ f: 34, h: 60, lh: 112 },
					{ f: 29, h: 48, lh: 94 }
				]
			: [
					{ f: 18, h: 36, lh: 72 },
					{ f: 15, h: 30, lh: 56 },
					{ f: 12, h: 24, lh: 44 },
					{ f: 10, h: 20, lh: 36 }
				]
	);
	const idSize = (f: number) => (narrow ? 27 : Math.max(9.5, f * 0.66));
	// A message of 120 code points can have hundreds of byte tokens.
	// Keep every token in the model and count any that fall below the diagram.
	const tokenWidth = (text: string, f: number) =>
		Math.min(W, Math.max(chipWidth(text, f, f + 4), monoWidth(text, f) + 12));
	const textSize = (text: string, f: number) => Math.min(f, (W - 20) / monoWidth(text, 1));
	const layoutTokens = (f: number, lh: number) =>
		flow(
			ids.map((id, i) => ({
				id,
				i,
				text: tokText(id),
				w: Math.max(tokenWidth(tokText(id), f), String(id).length * idSize(f) * 0.64 + 10)
			})),
			X0,
			W,
			4,
			lh
		);
	const tokLayout = $derived.by(() => {
		for (const sz of SIZES) {
			const lay = layoutTokens(sz.f, sz.lh);
			const rows = lay.length ? lay[lay.length - 1].row + 1 : 1;
			if (Y0 + (rows - 1) * sz.lh + sz.h + idOffset <= 588 || sz === SIZES[SIZES.length - 1])
				return { sz, chips: lay };
		}
		return { sz: SIZES[0], chips: [] };
	});
	const sz = $derived(tokLayout.sz);
	const chips = $derived(tokLayout.chips.filter((c) => Y0 + c.y + sz.h + idOffset <= 588));

	// ---- merges phase: every merge of every piece, in rank order
	const TICK = 0.55;
	const events = $derived(
		pieces
			.flatMap((p, pi) => p.merges.map((m, mi) => ({ pi, mi, rank: m.rank })))
			.sort((a, b) => a.rank - b.rank || a.pi - b.pi)
	);
	const period = $derived((events.length + 7) * TICK);
	const applied = $derived(
		reduced
			? events.length
			: Math.max(0, Math.min(events.length, Math.floor((t % period) / TICK) - 1))
	);
	const done = $derived.by(() => {
		const n = pieces.map(() => 0);
		for (let e = 0; e < applied; e++) n[events[e].pi]++;
		return n;
	});
	const latest = $derived(applied > 0 ? events[applied - 1] : null);
	const stateOf = (p: Piece, n: number) => (n === 0 ? p.bytes : p.merges[n - 1].tokens);
	/** Merge-chip size: the largest at which the text, as single bytes (its widest), fits in 4 rows. */
	const MSIZES = $derived(
		narrow
			? [
					{ f: 35, h: 58, lh: 70 },
					{ f: 30, h: 51, lh: 62 },
					{ f: 26, h: 44, lh: 54 }
				]
			: [
					{ f: 15, h: 30, lh: 42 },
					{ f: 12, h: 24, lh: 34 },
					{ f: 10, h: 20, lh: 28 }
				]
	);
	const mlayout = $derived.by(() => {
		const all = pieces.flatMap((p, pi) =>
			p.bytes.map((id, j) => ({ id, pi, j, first: j === 0 && pi > 0 }))
		);
		for (const m of MSIZES) {
			const lay = flow(
				all.map((c) => ({ w: tokenWidth(tokText(c.id), m.f) + (c.first ? 10 : 0) })),
				X0,
				W,
				2,
				m.lh
			);
			const rows = lay.length ? lay[lay.length - 1].row + 1 : 1;
			if (rows <= 4 || m === MSIZES[MSIZES.length - 1]) return { m, rows };
		}
		return { m: MSIZES[0], rows: 1 };
	});
	const msz = $derived(mlayout.m);
	const allMergeChips = $derived.by(() => {
		const items: {
			key: string;
			text: string;
			w: number;
			pi: number;
			hot: boolean;
			gapBefore: boolean;
		}[] = [];
		pieces.forEach((p, pi) => {
			const toks = stateOf(p, done[pi]);
			const made = latest && latest.pi === pi ? p.merges[latest.mi].rank + 256 : -1;
			toks.forEach((id, j) =>
				items.push({
					key: `${pi}-${j}`,
					text: tokText(id),
					w: tokenWidth(tokText(id), msz.f),
					pi,
					hot: id === made,
					gapBefore: j === 0 && pi > 0
				})
			);
		});
		// pieces are separated by a wider gap: fold it into the chip width of the piece's first token
		return flow(
			items.map((c) => ({ ...c, w: c.w + (c.gapBefore ? 10 : 0) })),
			X0,
			W,
			2,
			msz.lh
		).map((c) => ({
			...c,
			x: c.x + (c.gapBefore && c.x > X0 ? 10 : 0),
			w: c.w - (c.gapBefore ? 10 : 0)
		}));
	});
	const mchips = $derived(allMergeChips.filter((c) => Y0 + c.y + msz.h <= 598));
	const omitted = $derived(
		phase === 'tokens' ? ids.length - chips.length : allMergeChips.length - mchips.length
	);
	// GPT-2 can merge long runs of punctuation into a single token.
	function operand(id: number) {
		const text = tokText(id);
		const cs = [...text];
		if (cs.length > 8 && cs.every((c) => c === cs[0])) return `${cs.length} × “${cs[0]}”`;
		return cs.length > 20 ? cs.slice(0, 10).join('') + '…' + cs.slice(-8).join('') : text;
	}
	const caption = $derived.by(() => {
		if (!bpe || !latest)
			return `Every piece starts as single bytes: ${pieces.reduce((a, p) => a + p.bytes.length, 0)} tokens`;
		const p = pieces[latest.pi];
		const before = stateOf(p, latest.mi);
		const after = p.merges[latest.mi].tokens;
		// the pair merged: the first place where before and after differ
		let j = 0;
		while (j < after.length && before[j] === after[j]) j++;
		return `merge no. ${(latest.rank + 1).toLocaleString('en-US')} of 50,000: ${operand(before[j])} + ${operand(before[j + 1])} → ${operand(after[j])}`;
	});

	// ---- the ladder of the longest piece (by number of merges)
	const RH = $derived(narrow ? 40 : 21);
	const LY = $derived(Math.max(300, Y0 + mlayout.rows * msz.lh + (narrow ? 64 : 34)));
	const MAX_ROWS = $derived(Math.floor((590 - LY) / RH));
	const ladderFont = $derived(narrow ? 22 : 12);
	const ladderW = (text: string) =>
		Math.max(chipWidth(text, ladderFont, 16), monoWidth(text, ladderFont) + 12);
	const ladder = $derived.by(() => {
		if (!pieces.length) return null;
		// the piece with the most merges among those whose bytes fit on one line of the ladder
		const fits = (p: Piece) =>
			p.bytes.reduce((a, id) => a + ladderW(tokText(id)) + 2, 0) <= W - 132;
		let best: Piece | null = null;
		for (const p of pieces)
			if (fits(p) && (!best || p.merges.length > best.merges.length)) best = p;
		if (!best || best.merges.length === 0 || MAX_ROWS < 3) return null;
		const pi = pieces.indexOf(best);
		const rows = [
			{ n: 0, rank: -1, toks: best.bytes },
			...best.merges.map((m, i) => ({ n: i + 1, rank: m.rank, toks: m.tokens }))
		];
		const head = MAX_ROWS === 3 ? 1 : 2;
		const shown =
			rows.length > MAX_ROWS
				? [...rows.slice(0, head), null, ...rows.slice(head + 1 - MAX_ROWS)]
				: rows;
		return { pi, piece: best, rows: shown };
	});
</script>

<g>
	<TextExamples
		id="msg"
		x={X0}
		y={22}
		w={W}
		size={17}
		value={msg}
		{setParam}
		name="Text to tokenize"
		buttonPrefix=""
		presets={PRESETS}
		max={MAX_LENGTH}
		heading={phase === 'tokens' ? 'Tokens and their numbers' : 'Merging the pieces'}
	/>

	{#if !bpe}
		<Label
			tabular
			x={480}
			y={300}
			anchor="middle"
			text={failed ? 'GPT-2’s tokenizer could not be loaded.' : 'Loading GPT-2’s tokenizer…'}
			muted
		/>
	{:else if phase === 'tokens'}
		<Readout id="count" order={1} label="GPT-2 tokens" value={count}>
			<Label anchor="start" tabular x={X0} y={160} size={16} weight={650} text={count} />
		</Readout>
		<Readout
			id="ratio"
			order={2}
			label="Characters per token"
			value={ids.length ? (chars / ids.length).toFixed(1) : '–'}
		>
			<Label
				tabular
				x={X0 + W}
				y={160}
				anchor="end"
				size={12}
				muted
				text="{ids.length
					? (chars / ids.length).toFixed(1)
					: '–'} characters per token · the number under each token is its id"
			/>
		</Readout>
		{#each chips as c (c.i)}
			<g>
				<rect
					x={c.x}
					y={Y0 + c.y}
					width={c.w}
					height={sz.h}
					rx="7"
					fill={TOKEN_FILLS[c.i % 5]}
					stroke="var(--border)"
					stroke-width="1"
				/>
				<text
					x={c.x + c.w / 2}
					y={Y0 + c.y + sz.h * 0.67}
					text-anchor="middle"
					font-size={textSize(c.text, sz.f)}
					style:font-family="var(--font-mono)"
					style:fill="var(--stage-ink)">{c.text}</text
				>
				<text
					x={c.x + c.w / 2}
					y={Y0 + c.y + sz.h + idOffset}
					text-anchor="middle"
					font-size={idSize(sz.f)}
					style:fill="var(--stage-ink-muted)"
					style:font-variant-numeric="tabular-nums">{c.id}</text
				>
			</g>
		{/each}
	{:else}
		<Readout id="merge" order={1} label="Latest merge" value={caption}>
			<Label anchor="start" tabular x={X0} y={160} size={15} weight={650} text={caption} />
		</Readout>
		{#each mchips as c (c.key)}
			<g>
				<rect
					x={c.x}
					y={Y0 + c.y - 8}
					width={c.w}
					height={msz.h}
					rx="5"
					fill={c.hot
						? 'color-mix(in oklab, var(--lm-pick) 30%, var(--surface))'
						: TOKEN_FILLS[c.pi % 5]}
					stroke={c.hot ? 'var(--lm-pick)' : 'var(--border)'}
					stroke-width={c.hot ? 2 : 1}
				/>
				<text
					x={c.x + c.w / 2}
					y={Y0 + c.y - 8 + msz.h * 0.67}
					text-anchor="middle"
					font-size={textSize(c.text, msz.f)}
					style:font-family="var(--font-mono)"
					style:fill="var(--stage-ink)">{c.text}</text
				>
			</g>
		{/each}
		{#if ladder}
			<Label
				anchor="start"
				tabular
				x={X0}
				y={LY - (narrow ? 22 : 14)}
				size={narrow ? 26 : 13}
				weight={650}
				text={narrow || ladder.rows.includes(null)
					? `Merges of “${label(ladder.piece.text)}”`
					: `All the merges of “${label(ladder.piece.text)}”, in order`}
			/>
			{#each ladder.rows as row, ri (ri)}
				{@const y = LY + ri * RH}
				{#if row}
					{@const now = done[ladder.pi] === row.n}
					{@const lay = flow(
						row.toks.map((id, j) => ({ j, text: tokText(id), w: ladderW(tokText(id)) })),
						X0 + 132,
						W - 132,
						2,
						RH
					)}
					<Label
						tabular
						x={X0 + 120}
						y={y + (narrow ? 24 : 13)}
						anchor="end"
						size={narrow ? 22 : 11.5}
						muted={!now}
						weight={now ? 650 : 500}
						text={row.rank < 0
							? 'bytes'
							: `${narrow ? '#' : 'merge '}${(row.rank + 1).toLocaleString('en-US')}`}
					/>
					{#each lay as c (c.j)}
						<rect
							x={c.x}
							{y}
							width={c.w}
							height={narrow ? 34 : 19}
							rx="4"
							fill={now
								? 'color-mix(in oklab, var(--lm-pick) 22%, var(--surface))'
								: 'var(--surface)'}
							stroke={now ? 'var(--lm-pick)' : 'var(--border)'}
							stroke-width="1"
						/>
						<text
							x={c.x + c.w / 2}
							y={y + (narrow ? 24 : 14)}
							text-anchor="middle"
							font-size={ladderFont}
							style:font-family="var(--font-mono)"
							style:fill="var(--stage-ink)">{c.text}</text
						>
					{/each}
				{:else}
					<Label x={X0 + 120} y={y + RH / 2} anchor="end" size={ladderFont} muted text="…" />
				{/if}
			{/each}
		{/if}
	{/if}
	{#if omitted}
		<Label
			x={X0 + W}
			y={narrow ? 75 : 181}
			size={narrow ? 27 : 12}
			anchor="end"
			text="+ {omitted} more token{omitted === 1 ? '' : 's'}"
		/>
	{/if}
</g>
