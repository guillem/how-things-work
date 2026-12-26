<script lang="ts">
	/**
	 * Where a heat pump's heat comes from, for one unit of work: the work itself plus the heat taken
	 * from outside, against the heat delivered and the Carnot reference (R-134a, with the compressor,
	 * superheat and subcooling the reader set).
	 */
	import { Label } from '#lib/draw/index.ts';
	import { Readout, type StageProps } from '#lib/explainer/index.ts';
	import { useReadouts } from '#lib/explainer/readouts.svelte.ts';
	import { cycle } from '../model';

	let { params }: StageProps = $props();

	const K = (c: number) => c + 273.15;
	const c = $derived(
		cycle({
			fluid: 'r134a',
			tEvap: K(Number(params.tevap ?? 0)),
			high: { tCond: K(Number(params.tcond ?? 40)) },
			eta: Number(params.eta ?? 0.75),
			superheat: Number(params.superheat ?? 5),
			subcool: Number(params.subcool ?? 5)
		})
	);
	const readouts = useReadouts();
	const narrow = $derived(readouts?.out ?? false);
	const size = $derived(narrow ? 34 : 18);
	const height = $derived(narrow ? 62 : 50);
	const U = $derived(700 / Math.max(c.carnotHeating, c.copHeating, 1));
	const X = 150;
	const reference = $derived(X + c.carnotHeating * U);
	const settings = $derived(`R-134a, compressor ${Math.round(Number(params.eta ?? 0.75) * 100)}%`);
	const adjustments = $derived(
		`${params.superheat ?? 5} K superheat, ${params.subcool ?? 5} K subcooling`
	);
</script>

<g class="hp-bars">
	{#if c.valid}
		<Readout
			id="hp-in"
			order={1}
			label="In"
			value="1 unit of compressor work + {(c.copHeating - 1).toFixed(2)} units of heat from outside"
		/>
		<Readout
			id="hp-out"
			order={2}
			label="Out"
			value="{c.copHeating.toFixed(2)} units of heat delivered"
		/>
		<Readout id="hp-limit" order={3} label="Carnot reference" value={c.carnotHeating.toFixed(2)} />

		<!-- One unit of work can be much narrower than its label. Keep the key above the bars. -->
		<Label x={480} y={56} text="Heat for one unit of work" size={narrow ? 38 : 23} weight={700} />
		<rect x={X} y={124 - size * 0.8} width={size} height={size} rx="4" fill="var(--hp-work)" />
		<Label x={X + size + 12} y={124} text="work 1" anchor="start" {size} weight={600} />
		<rect
			x={X + 200}
			y={124 - size * 0.8}
			width={size}
			height={size}
			rx="4"
			fill="var(--hp-cold)"
		/>
		<Label
			x={X + 212 + size}
			y={124}
			text="heat from outside {(c.copHeating - 1).toFixed(2)}"
			anchor="start"
			{size}
			weight={600}
		/>

		<Label x={X - 24} y={150 + height / 2 + size / 3} text="in" anchor="end" {size} weight={650} />
		<rect
			role="img"
			aria-label="Compressor work, 1 unit"
			x={X}
			y={150}
			width={U}
			{height}
			rx="4"
			fill="var(--hp-work)"
		/>
		<rect
			role="img"
			aria-label="Heat from outside, {(c.copHeating - 1).toFixed(2)} units"
			x={X + U}
			y={150}
			width={(c.copHeating - 1) * U}
			{height}
			rx="4"
			fill="var(--hp-cold)"
		/>

		<Label
			x={X}
			y={280}
			text="heat delivered {c.copHeating.toFixed(2)}"
			anchor="start"
			{size}
			weight={600}
		/>
		<Label x={X - 24} y={306 + height / 2 + size / 3} text="out" anchor="end" {size} weight={650} />
		<rect
			role="img"
			aria-label="Heat delivered, {c.copHeating.toFixed(2)} units"
			x={X}
			y={306}
			width={c.copHeating * U}
			{height}
			rx="4"
			fill="var(--hp-hot)"
		/>

		<line
			x1={reference}
			y1={144}
			x2={reference}
			y2={394}
			stroke="var(--text)"
			stroke-dasharray="8 6"
			stroke-width={narrow ? 4 : 2}
		/>
		<Label
			x={reference}
			y={432}
			text="Carnot reference {c.carnotHeating.toFixed(2)}"
			anchor="end"
			{size}
			weight={600}
		/>
		<Readout id="hp-caption">
			{#snippet narrow()}
				<Label x={480} y={504} text={settings} size={32} muted />
				<Label x={480} y={550} text={adjustments} size={32} muted />
			{/snippet}
			<Label
				x={480}
				y={500}
				text="Each unit of work adds to the heat moved in from outside."
				size={16}
				weight={600}
			/>
			<Label x={480} y={534} text="{settings}, {adjustments}" size={14} muted />
		</Readout>
	{:else}
		<Label
			x={480}
			y={236}
			text="These settings don’t make a working cycle."
			size={narrow ? 34 : 20}
			weight={600}
		/>
		<Label x={480} y={300} text="Raise the condensing temperature" size={narrow ? 34 : 18} />
		<Label x={480} y={350} text="or lower the subcooling." size={narrow ? 34 : 18} />
	{/if}
</g>
