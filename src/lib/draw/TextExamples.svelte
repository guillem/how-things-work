<script lang="ts">
	/** Editable examples for the text lessons. Keep the same value as the reader resizes. */
	import { Readout, type StageProps } from '#lib/explainer/index.ts';
	import Label from './Label.svelte';

	interface Props {
		id: string;
		x: number;
		y: number;
		w: number;
		h?: number;
		size?: number;
		name: string;
		heading: string;
		value: string;
		max: number;
		presets: { label: string; value: string }[];
		buttonPrefix?: string;
		setParam: StageProps['setParam'];
	}

	let {
		id,
		x,
		y,
		w,
		h = 58,
		size = 14,
		name,
		heading,
		value,
		max,
		presets,
		buttonPrefix = 'Use the example ',
		setParam
	}: Props = $props();
	const uid = $props.id();
	const count = $derived([...value].length);
	const selected = $derived(presets.findIndex((p) => p.value === value));
	const chips = $derived.by(() => {
		let left = x + 44;
		return presets.map((p) => {
			const width = p.label.length * 7.4 + 22;
			const chip = { ...p, x: left, w: width };
			left += width + 8;
			return chip;
		});
	});

	// HTML maxlength counts UTF-16 code units. The models count code points,
	// so truncating there could even leave half an emoji at the end.
	function oninput(event: Event & { currentTarget: HTMLTextAreaElement }) {
		const box = event.currentTarget;
		const text = [...box.value].slice(0, max).join('');
		if (text !== box.value) box.value = text;
		setParam(id, text);
	}

	function onkeydown(event: KeyboardEvent, text: string) {
		if (event.key !== 'Enter' && event.key !== ' ') return;
		event.preventDefault();
		setParam(id, text);
	}
</script>

{#snippet field()}
	<textarea
		{value}
		rows={h > 58 ? 4 : 3}
		aria-label={name}
		aria-describedby="{uid}-count"
		spellcheck="false"
		autocapitalize="off"
		autocomplete="off"
		{oninput}></textarea>
{/snippet}

{#snippet editor()}
	<div class="editor">
		<div class="caption">
			<span>{name}</span>
			<span id="{uid}-count">{count} / {max}</span>
		</div>
		{@render field()}
		<select
			aria-label="Example text"
			value={selected}
			onchange={(e) => setParam(id, presets[Number(e.currentTarget.value)].value)}
		>
			<option value={-1} disabled>Choose an example…</option>
			{#each presets as p, i (p.label)}
				<option value={i}>{p.label}</option>
			{/each}
		</select>
	</div>
{/snippet}

<Readout id="{id}-editor" order={-1} label={name} panel={editor}>
	{#snippet narrow()}
		<Label {x} y={y + 53} text={heading} anchor="start" size={38} weight={650} />
		{#if !value}
			<Label x={480} y={300} text="Type some text or choose an example." size={35} muted />
		{/if}
	{/snippet}
	<foreignObject {x} {y} width={w} height={h} style:--example-size="{size}px">
		{@render field()}
	</foreignObject>
	<g id="{uid}-count">
		<Label
			x={x + w}
			y={y + h + 24}
			anchor="end"
			tabular
			text="{count} of {max} characters"
			size={11}
			muted
		/>
	</g>
	<Label anchor="start" {x} y={y + h + 24} text="Try" size={12} muted />
	{#each chips as c, i (c.label)}
		{@const on = i === selected}
		<g
			class="chip"
			role="button"
			tabindex="0"
			aria-label={buttonPrefix + c.label}
			aria-describedby={buttonPrefix ? undefined : `${uid}-${i}`}
			aria-pressed={on}
			onclick={() => setParam(id, c.value)}
			onkeydown={(e) => onkeydown(e, c.value)}
		>
			{#if !buttonPrefix}<desc id="{uid}-{i}">Use the text {c.value}</desc>{/if}
			<rect
				x={c.x}
				y={y + h + 8}
				width={c.w}
				height="24"
				rx="12"
				fill={on ? 'var(--explainer-accent, var(--accent))' : 'var(--surface)'}
				fill-opacity={on ? 0.18 : 1}
				stroke={on ? 'var(--explainer-accent, var(--accent))' : 'var(--border)'}
			/>
			<text x={c.x + c.w / 2} y={y + h + 24.5} text-anchor="middle" font-size="12">{c.label}</text>
		</g>
	{/each}
</Readout>

<style>
	textarea,
	select {
		box-sizing: border-box;
		width: 100%;
		min-width: 0;
		border: 1.5px solid var(--border);
		border-radius: 8px;
		background: var(--surface);
		color: var(--stage-ink);
	}
	textarea {
		display: block;
		height: 100%;
		padding: 5px 10px;
		font: 500 var(--example-size, 16px)/1.3 var(--font-mono);
		resize: none;
		user-select: text;
		-webkit-user-select: text;
	}
	textarea:focus {
		outline: none;
		border-color: var(--explainer-accent, var(--accent));
		box-shadow: 0 0 0 3px
			color-mix(in oklab, var(--explainer-accent, var(--accent)) 30%, transparent);
	}
	.chip {
		cursor: pointer;
		outline: none;
	}
	.chip:focus-visible rect {
		stroke: var(--focus);
		stroke-width: 2;
	}
	.editor {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 6px;
	}
	.editor textarea {
		height: auto;
		border-color: var(--text-muted);
	}
	select {
		padding: 6px 8px;
		min-height: 38px;
		font: inherit;
		font-size: 1rem;
		border-color: var(--text-muted);
	}
	.caption {
		display: flex;
		justify-content: space-between;
		gap: 6px;
		font-size: 0.8125rem;
		font-weight: 600;
	}
	.caption span + span {
		flex: none;
		color: var(--text-muted);
		font-weight: 500;
	}
</style>
