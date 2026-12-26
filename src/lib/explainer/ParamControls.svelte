<script lang="ts">
	import type { Control, Params } from './types';
	import { nearestStop, rangeSetting } from './scale';

	interface Props {
		ready: boolean;
		controls: Control[];
		params: Params;
	}
	let { ready, controls, params }: Props = $props();

	// A step can have more significant digits than its order of magnitude suggests
	// (e.g. 0.25 m or 1.5 V). Include the origin of the scale as well.
	function decimalPlaces(n: number) {
		const [mantissa, exponent = '0'] = String(n).split('e');
		return Math.max(0, (mantissa.split('.')[1]?.length ?? 0) - Number(exponent));
	}

	function formatRange(control: Extract<Control, { type: 'range' }>, value: number) {
		if (control.format) return control.format(value);
		const decimals = Math.max(decimalPlaces(control.step ?? 1), decimalPlaces(control.min));
		return `${value.toFixed(decimals)}${control.unit ?? ''}`;
	}

	function rangeInput(event: Event, control: Extract<Control, { type: 'range' }>) {
		const input = event.currentTarget as HTMLInputElement;
		const raw = Number(input.value);
		const values = control.values?.(params) ?? [];
		const value = nearestStop(values, raw);
		params[control.id] = value;
		input.value = String(value);
	}

	function rangeKey(
		event: KeyboardEvent,
		control: Extract<Control, { type: 'range' }>,
		current: number
	) {
		const values = control.values?.(params) ?? [];
		if (!values.length) return;
		let value: number | undefined;
		switch (event.key) {
			case 'ArrowRight':
			case 'ArrowUp':
			case 'PageUp':
				value = values.find((v) => v > current) ?? values.at(-1);
				break;
			case 'ArrowLeft':
			case 'ArrowDown':
			case 'PageDown':
				value = values.findLast((v) => v < current) ?? values[0];
				break;
			case 'Home':
				value = values[0];
				break;
			case 'End':
				value = values.at(-1);
				break;
			default:
				return;
		}
		event.preventDefault();
		if (value !== undefined) params[control.id] = value;
	}
</script>

<div class="controls">
	{#each controls as control (control.id)}
		{@const off = !ready || (control.disabled?.(params) ?? false)}
		{#if control.type === 'range'}
			{@const { min, max, value } = rangeSetting(control, params)}
			{@const formatted = formatRange(control, value)}
			<div class="control range" class:off>
				<span class="label">
					<label for="range-{control.id}">{control.label}</label>
					<output for="range-{control.id}">{formatted}</output>
				</span>
				<!-- For a list of stops the input handler snaps the value. The native
				     default step of 1 would round small fractions away before it runs. -->
				<input
					type="range"
					data-control={control.id}
					id="range-{control.id}"
					aria-describedby={control.help ? `hint-${control.id}` : undefined}
					aria-valuetext={formatted}
					{min}
					{max}
					step={control.step ?? (control.values ? 'any' : 1)}
					{value}
					disabled={off}
					oninput={(e) => rangeInput(e, control)}
					onkeydown={(e) => rangeKey(e, control, value)}
				/>
				{#if control.help}<span class="help" id="hint-{control.id}">{control.help}</span>{/if}
			</div>
		{:else if control.type === 'toggle'}
			<label class="control toggle" class:off>
				<span class="label"><span>{control.label}</span></span>
				<span class="switch">
					<input
						type="checkbox"
						role="switch"
						data-control={control.id}
						checked={Boolean(params[control.id] ?? control.default)}
						disabled={off}
						onchange={(e) => (params[control.id] = e.currentTarget.checked)}
					/>
					<span class="track" aria-hidden="true"><span class="thumb"></span></span>
				</span>
				{#if control.help}<span class="help">{control.help}</span>{/if}
			</label>
		{:else if control.type === 'select'}
			<div class="control select" class:off>
				<span class="label" id="label-{control.id}"><span>{control.label}</span></span>
				<div class="segmented" role="radiogroup" aria-labelledby="label-{control.id}">
					{#each control.options as option (option.value)}
						{@const active = String(params[control.id] ?? control.default) === option.value}
						<button
							type="button"
							role="radio"
							data-control={control.id}
							data-value={option.value}
							aria-checked={active}
							tabindex={active ? 0 : -1}
							class:active
							disabled={off}
							onclick={() => (params[control.id] = option.value)}
						>
							{option.label}
						</button>
					{/each}
				</div>
				{#if control.help}<span class="help">{control.help}</span>{/if}
			</div>
		{:else if control.type === 'action'}
			<div class="control action" class:off>
				<button
					type="button"
					data-control={control.id}
					disabled={off}
					onclick={() => (params[control.id] = Number(params[control.id] ?? 0) + 1)}
				>
					{typeof control.action === 'function' ? control.action(params) : control.action}
				</button>
				{#if control.help}<span class="help">{control.help}</span>{/if}
			</div>
		{/if}
	{/each}
</div>

<style>
	.controls {
		display: grid;
		gap: 14px;
		padding: 14px 16px;
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		background: var(--surface-2);
	}
	.control {
		display: grid;
		min-width: 0;
		gap: 6px;
	}
	.label {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 12px;
		font-size: 0.86rem;
		font-weight: 500;
		color: var(--text);
	}
	output {
		font-variant-numeric: tabular-nums;
		color: var(--text-muted);
		font-weight: 400;
	}
	/* While a scene drives a disabled slider, its live value still needs to be readable. */
	.off input[type='range'],
	.off button,
	.off .track {
		opacity: 0.5;
	}
	.off input,
	.off button {
		cursor: default;
	}
	.help {
		font-size: 0.8rem;
		color: var(--text-muted);
		line-height: 1.4;
	}

	/* Range slider */
	input[type='range'] {
		-webkit-appearance: none;
		appearance: none;
		width: 100%;
		height: 22px;
		margin: 0;
		background: transparent;
		cursor: pointer;
	}
	input[type='range']::-webkit-slider-runnable-track {
		height: 4px;
		border-radius: 2px;
		background: var(--border-strong);
	}
	input[type='range']::-webkit-slider-thumb {
		-webkit-appearance: none;
		appearance: none;
		width: 18px;
		height: 18px;
		margin-top: -7px;
		border-radius: 50%;
		background: var(--surface);
		border: 2px solid var(--explainer-accent, var(--accent));
		box-shadow: var(--shadow-sm);
		transition: transform 0.15s var(--ease-out);
	}
	input[type='range']:hover:not(:disabled)::-webkit-slider-thumb,
	input[type='range']:focus-visible::-webkit-slider-thumb {
		transform: scale(1.12);
	}
	input[type='range']::-moz-range-track {
		height: 4px;
		border-radius: 2px;
		background: var(--border-strong);
	}
	input[type='range']::-moz-range-thumb {
		width: 14px;
		height: 14px;
		border-radius: 50%;
		background: var(--surface);
		border: 2px solid var(--explainer-accent, var(--accent));
	}
	input[type='range']:focus-visible {
		outline: none;
	}
	input[type='range']:focus-visible::-webkit-slider-thumb {
		outline: 2px solid var(--focus);
		outline-offset: 2px;
	}

	/* Toggle switch */
	.toggle {
		grid-template-columns: 1fr auto;
		align-items: center;
	}
	.toggle .help {
		grid-column: 1 / -1;
	}
	.switch {
		position: relative;
		display: inline-block;
		width: 40px;
		height: 24px;
	}
	.switch input {
		position: absolute;
		inset: 0;
		z-index: 1; /* above the track, so a click lands on the input itself */
		margin: 0;
		opacity: 0;
		cursor: pointer;
	}
	.track {
		position: absolute;
		inset: 0;
		border-radius: 12px;
		background: var(--border-strong);
		transition: background-color 0.2s;
	}
	.thumb {
		position: absolute;
		top: 3px;
		left: 3px;
		width: 18px;
		height: 18px;
		border-radius: 50%;
		background: var(--surface);
		box-shadow: var(--shadow-sm);
		transition: transform 0.2s var(--ease-out);
	}
	.switch input:checked + .track {
		background: var(--explainer-accent, var(--accent));
	}
	.switch input:checked + .track .thumb {
		transform: translateX(16px);
	}
	.switch input:focus-visible + .track {
		outline: 2px solid var(--focus);
		outline-offset: 2px;
	}

	/* Action button */
	.action button {
		justify-self: start;
		padding: 6px 14px;
		border: 1px solid var(--border-strong);
		border-radius: 8px;
		background: var(--surface);
		color: var(--text);
		font-size: 0.86rem;
		font-weight: 500;
		cursor: pointer;
		box-shadow: var(--shadow-sm);
		transition:
			border-color 0.15s,
			color 0.15s;
	}
	.action button:hover:not(:disabled) {
		border-color: var(--explainer-accent, var(--accent));
		color: var(--topic-ink);
	}

	/* Segmented control */
	.segmented {
		display: flex;
		flex-wrap: wrap;
		padding: 3px;
		gap: 2px;
		border-radius: 8px;
		background: var(--surface-3);
	}
	.segmented button {
		flex: 1 1 auto;
		max-width: 100%;
		padding: 5px 8px;
		border: 0;
		border-radius: 6px;
		background: transparent;
		color: var(--text-muted);
		font-size: 0.84rem;
		font-weight: 500;
		cursor: pointer;
		transition:
			background-color 0.15s,
			color 0.15s;
	}
	.segmented button:hover:not(:disabled) {
		color: var(--text);
	}
	.segmented button.active {
		background: var(--surface);
		color: var(--text);
		box-shadow: var(--shadow-sm);
	}
</style>
