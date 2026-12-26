import type { Params, RangeControl } from './types';

/**
 * A different step or control can narrow a scale. Show the closest available
 * value while keeping the reader's choice for when the scale widens again.
 */
export function rangeSetting(control: RangeControl, params: Params) {
	const [min, max] = control.bounds?.(params) ?? [control.min, control.max];
	const requested = Number(params[control.id] ?? control.default);
	return { min, max, value: Math.max(min, Math.min(max, requested)) };
}

/**
 * Keep an exact starting point and both endpoints on an otherwise regular scale.
 * A native step of 0.01 rounds log₁₀(318) to 2.50, about 316 Earth masses.
 * These fixed scales have a few dozen to a few thousand stops, computed once.
 */
export function fixedScale(min: number, max: number, initial: number, ticksPerUnit: number) {
	// Range inputs serialise their values with 15 significant digits. Use the
	// same precision for the bounds so the last stop cannot exceed its own max.
	min = Number(min.toPrecision(15));
	max = Number(max.toPrecision(15));
	initial = Number(initial.toPrecision(15));
	const points = new Set([min, initial, max]);
	for (let i = Math.ceil(min * ticksPerUnit); i < max * ticksPerUnit; i++) {
		points.add(i / ticksPerUnit);
	}
	const stops = [...points].sort((a, b) => a - b);
	return { min, max, default: initial, values: () => stops };
}

export function nearestStop(values: readonly number[], raw: number) {
	if (!values.length) return raw;
	return values.reduce((a, b) => (Math.abs(b - raw) < Math.abs(a - raw) ? b : a));
}
