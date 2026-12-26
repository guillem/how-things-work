# Scene authoring guide

A scene is one animated SVG drawing that illustrates one or more steps of an explainer
(SvelteKit 3 + Svelte 5 runes + TypeScript). This is the contract every scene follows, so that
pausing, speed changes, reduced motion, theming and deep links keep working for free.

Run the dev server with `npm run dev` (http://localhost:5173, hot reload).

## Read these first

- `src/lib/explainer/types.ts` — `StageProps` (what a scene receives) and `Step`
- `src/lib/draw/` — `index.ts`, `palette.ts`, `math.ts`, `Molecule.svelte`, `Photon.svelte`,
  `Flow.svelte`, `Label.svelte`: the drawing primitives; use them, do not re-invent them
- `src/routes/<explainer>/steps.ts` — the narrative. A scene must illustrate exactly what the
  text of its steps says (names, directions, counts, numbers, compartments): no more, no less
- `src/routes/photosynthesis/PhotosynthesisStage.svelte` — how scenes are mounted; the shared
  `<defs>` (`#arrowhead`, `#glow`, `#soft-shadow`)
- `src/routes/photosynthesis/scenes/LeafScene.svelte` — the reference scene: match its style
- the bottom of `src/app.css` — the theme CSS variables available to drawings

## Contract

- A scene receives `StageProps` (`step, index, t, playing, reduced, dark, params, setParam`) as
  individual props: `let { step, t, params, reduced }: StageProps = $props();` (destructure only
  what you use). The stage passes them explicitly on purpose: a `{...props}` spread is invalidated as a
  whole every frame because `t` changes.
- A scene that drives a control itself (a "play" that runs the time slider) keeps the control
  showing the live value with `setParam`, and the control declares
  `disabled: (p) => p.play === true` in `steps.ts` so the reader can't fight it (any `Control`
  takes it; a scene can disable one for its own reasons by setting a param no control owns).
  Write back from an `$effect` on a `$derived` rounded to the read-out's precision, so it runs
  when the shown value changes rather than every frame. Reference:
  `deep-time/scenes/TimeScene.svelte`.
- Render ONE `<g>` root in a 960 × 600 coordinate system. No `<svg>` element and no `<defs>` of
  your own except gradients/clipPaths whose ids are prefixed with the scene name
  (`id="calvin-grad"`).
- Keep a 16 px safe margin: nothing may be cut off at the edges.
- The stage background is `var(--stage-bg)` (light: warm off-white, dark: near-black). Draw
  compartments with the theme variables listed below when you need a background.

## Animation rules

- Everything that moves is a pure function of `t` (seconds since the step started, scaled by the
  playback speed). Looping motion: `cycle(t, period, offset)` → phase 0–1; `along(path, u)` for
  motion along a polyline (build paths with `smooth([...points])`). Fade particles in and out at
  the ends of their paths: `smoothstep(0, 0.08, u) * (1 - smoothstep(0.9, 1, u))`.
- Never use `setInterval`, `requestAnimationFrame`, CSS animations, SMIL or `Date.now()`.
- When `reduced` is true, `t` is frozen at 2.5 s: that frame must still read as a complete,
  informative diagram (no half-faded particles parked on labels, no flash frozen mid-way).
- Smooth changes between steps that share a scene (focus, phase, highlight) and smooth reactions
  to controls use `Tween` from `svelte/motion` (600–900 ms, `cubicInOut`) or
  `Tween.of(() => value)`. Inside any `$effect`, depend ONLY on `$derived` values of
  `step`/`params` and wrap `tween.set(...)` in `untrack(...)`. NEVER read `t` inside an
  `$effect` (it changes 60 times a second).
- Control values arrive as `params[id]` (see each step's `controls` in `steps.ts`). React to them
  live, and make a "stopped" state look stopped: when a control switches a process off, fade the
  driven particles out rather than freezing them in mid-air (a frozen frame reads as "paused").
- Two sanctioned exceptions, to be used sparingly and documented in a comment:
  - "What was the control N seconds ago?" (for example carriers already in flight when the light
    is cut): a `Tween` with `delay` is the way to get a delayed copy of a control value. Tweens
    run on wall-clock time, so such delays do not scale with the 0.5×/2× speed control; keep them
    short and non-critical.
  - A quantity that is the integral of a rate which changes with a control (a rotor angle, a ring
    rotation) cannot be a pure function of `t` without snapping when the control moves. A small
    frame-to-frame accumulator inside a `$derived` is tolerated if it ignores `dt ≤ 0` (pause,
    step reset) and stays static under reduced motion. Prefer the pure function whenever a snap
    is acceptable.
- Interactive scenes (`manipulate` topics): use `<Handle>` from `src/lib/draw/` for anything the
  reader drags (it is keyboard accessible: `role="slider"`, arrows, Shift, Home/End) and
  `startDrag`/`toSvg` from `pointer.ts` for other drag targets. Write values back with
  `setParam(id, value)` from `StageProps` — never assign to `params` (it belongs to the explainer;
  Svelte warns) — so the matching slider follows. Reference: `unit-circle/scenes/CircleScene.svelte`.
- For a custom drag target, set `touch-action: none` on the SVG element or group only
  while dragging is available. Use [startDrag](../src/lib/draw/pointer.ts) or, for a
  scene that tracks pointer movement itself, `captureDrag` on pointer down. Check that
  the stroke reaches its endpoint and that swiping elsewhere still scrolls the page.
  See [touch tests](../e2e/touch.e2e.ts).
- Prefer `$derived` for geometry that depends on `t`; keep per-frame work small: fewer than
  ~400 SVG nodes, no large array allocations per frame, `{#each ... (key)}` with keys everywhere.

## Visual style (match the leaf scene)

- Primitives: `<Molecule kind=… />` (CO2, H2O, O2, electron, proton, ATP, ADP, NADPH, NADP+, Pi,
  sugar with `carbons`/`phosphates`/`compact`), `<Photon />` (optionally `wavelength`),
  `<Flow />` (paths with optional arrowhead and marching dashes), `<Label />` (text with a halo,
  or `pill` for callouts).
- Fixed colours come from `colors` in `palette.ts` (molecules, electron cyan, proton pink, ATP
  orange, NADPH violet, protein complexes `colors.psii`, `colors.psi`, `colors.cytb6f`,
  `colors.atpSynthase`, `colors.rubisco`). Everything theme-dependent MUST use CSS variables:
  `var(--stage-bg)`, `var(--stage-ink)`, `var(--stage-ink-muted)`, `var(--stage-line)`,
  `var(--stage-grid)`, `var(--membrane)`, `var(--membrane-edge)`, `var(--lumen)`,
  `var(--stroma)`, `var(--cell)`, `var(--protein)`, `var(--protein-edge)`, `var(--surface)`,
  `var(--border)`, `var(--leaf)`, `var(--leaf-dark)`, `var(--leaf-vein)`, `var(--sky)`,
  `var(--carbon)`. Never hard-code white, black or grey for backgrounds, lines or text (white text
  on a fixed-colour protein is fine).
- Text: `<text>` inherits the font, 13 px and `var(--stage-ink)` from the stage's `<svg>`, so a
  `font-size=`, `fill=` or `font-family=` attribute on it works. Use `<Label>` so the halo keeps
  text legible over drawings (`size`, `weight`, `anchor`, `muted`, `color`, `italic`, `mono`,
  `tabular` for readouts whose digits change, `halo={false}` on a plain background, `pill` for
  callouts; a `var(--surface)` card with a `var(--border)` stroke when a block of labels has to
  sit over a busy drawing). Don't copy `Label` into a topic. Sizes: 12–13 for labels, 11
  `muted` for secondary lines, 14–16 for a title or readout. Use unicode sub- and superscripts in
  SVG text: CO₂ H₂O O₂ NADP⁺ H⁺ e⁻ C₆H₁₂O₆.
- Strokes 1–1.5 px for cells and membranes, 2–3 px for emphasised paths. Rounded corners. Calm
  and uncluttered.
- Focus: the element the current step is about is at full opacity with its callout; everything
  else stays visible but dimmed (opacity 0.35–0.55) so the viewer keeps context. Dimmed parts
  must remain recognisable in BOTH themes.
- Labels must never overlap each other or sit on top of important shapes, and must never be
  crossed by moving particles; text anchored at the right edge must use `anchor="end"`.

## Level-0 scenes

Level 0 is for curious beginners (about ages 9 to 13, or adults with no science background; the
full definition is in `TOPICS-PROPOSAL.md`, "Level 0"). Everything above still applies; what
changes is what the scene shows and says, never what it computes.

- **The same real model underneath.** The graphic is driven by a fact-checked model with its own
  `*-model.e2e.ts` tests, like any other page (the siphon is a real siphon). Hide the equations,
  not the physics: no faked curves, no numbers typed in to look right.
- **No formulas anywhere**: not on the stage, not in readouts, not in captions. Numbers are counts
  and comparisons ("twice as far", "a thousand times smaller") in everyday units (metres, degrees,
  seconds, litres), rounded to what a reader would say aloud.
- **Start from a thing the reader knows** (a toilet, a magnet, a shadow): draw the object
  recognisably first, then open it up. The first step answers the question a ten-year-old asks.
- **One control at a time.** Each step offers at most one control, and its effect is large and
  immediate, so the reader sees the point by playing before reading. No multi-slider
  dashboards; a step that needs two variables shows them in two steps.
- **Plain words.** Labels name things the way the reader would ("the float", not "the ballcock
  valve"); a technical word appears only once the picture has shown what it means, with a
  glossary entry. Short labels, few of them: fewer callouts per step than at level 1.
- **Six to nine steps**, under ten minutes; each step one idea. The last step points onward to the
  topics it leads to (usually level 1).
- Bigger, bolder shapes and text than usual: level-0 readers are often on phones and tablets.

## Phone readouts

On a 390 px phone the stage is drawn at ~0.4 scale, so 13-unit text is ~5 px tall. Wrap a scene's
readouts and captions in `<Readout>` (`import { Readout } from '#lib/explainer/index.ts'`): on
viewports wider than 640 px it renders its children unchanged; at ≤ 640 px the children leave the
SVG and the text is listed in an HTML panel under the stage, in real 12–15 px type. Examples:
`photosynthesis/scenes/MembraneScene.svelte`, `epidemics/scenes/SirScene.svelte`.

```svelte
<Readout id="lumen" order={2} label="Thylakoid lumen" value="pH ≈ {lumenPH}" note={lumenNote}>
	<Label x={24} y={562} text="thylakoid lumen · pH ≈ {lumenPH}" />
</Readout>
<Readout id="psii" order={10} label="Photosystem II" marker={1} at={[150, 230]} opacity={o.psii}>
	<Label x={124} y={196} text="Photosystem II" />
</Readout>
<Readout id="minor"><Label … /></Readout>
```

- `label` + `value` (+ `note`): a row. Short rows share the width two by two; longer ones take a
  line of their own. `order` sorts the panel; `color` adds a dot (and colours the value).
- `label` without `value`: a key chip; with `marker` + `at` the SVG gets a numbered badge there,
  so a long part name becomes "1" in the drawing and "1 Photosystem II" in the panel.
- No `label`: the content just hides on phones (a minor label). `narrow` is an optional snippet
  drawn instead of the children on phones (a shorter label).
- Keep bars, curves and other essential marks outside the readout that moves their captions.
  At 320 px, verify the drawing itself as well as the numbers below it. The
  [language comparison](../src/routes/tokenization/scenes/LanguagesScene.svelte) keeps all
  eleven bars on the stage and offers full translations below it.
- If moving a caption leaves an empty card, use `narrow` for a short label or preview.
  Keep the full text below the drawing. Try a change of setting and resize across
  640 px to check that both views still agree. See the [run comparison](../src/routes/language-models/scenes/CompareScene.svelte).
- When a download adds readouts, tap Next and check the drawing in the viewport
  before and after the data arrives. A screenshot of the stage alone can scroll it
  into view and hide a jump. See the [delayed sample test](../e2e/ngram-text-models.e2e.ts).
- For inputs that would shrink inside the SVG, pass a `panel` snippet and a `label` to
  `Readout`. The snippet renders as an HTML group above the phone readouts. Keep the wide
  controls in the children and bind both to the same parameters. Check typing, focus and a
  change of width. See the [word map](../src/routes/embeddings/scenes/MapScene.svelte).
- For a passage with preset examples, use [TextExamples](../src/lib/draw/TextExamples.svelte).
  It counts Unicode code points and keeps the editor below the drawing on phones.
  Try two lines, an empty field and a long run of wide characters at 320 px. Show the
  full count and tell readers when the preview leaves out part of the text.
- `opacity` follows the scene's own fade: a row under 0.05 leaves the panel, so readouts of
  other steps in a shared scene don't take room. Ids are unique within the scene. Key chips (no
  `value`) stay listed whatever their opacity: render them only while their part is drawn.
- Keep each step's panel short (≤ ~4 rows): it adds to the pinned stage card. Desktop must stay
  pixel-identical; check phones at 390 × 844 with `TOUCH=1`.

Charts drawn with `<Axes>` need nothing: at ≤ 640 px it draws its tick labels and axis titles
at a real ~10 px (it measures the stage's scale), keeps every k-th tick label so that none
collide (`spacedLabels` in `chart.ts`; tick marks and grid lines all stay, and the label at 0 is
kept), and puts the x title at the right end of the tick row in place of the labels it covers
(a row lower when it would hide more than one and the stage has room). So on phones, keep the
x title short ("days", "SNR (dB)"), leave ~70 units left of a y axis for its labels, and give a
second `<Axes>` over the same x axis (a right-hand y axis) `xTicks={[]}` so it doesn't draw the
x labels again. Tick labels a scene draws itself (not through `<Axes>`) stay as small as they
were.

## Verification loop (required)

1. Type-check only your scene (other scenes may be in flux while you work):
   `npx svelte-check --tsconfig ./tsconfig.json 2>&1 | grep -E "ERROR|WARNING" | grep <YourScene>`
   must print nothing.
2. `npx prettier --write src/routes/<explainer>/scenes/<YourScene>.svelte && npx eslint src/routes/<explainer>/scenes/<YourScene>.svelte`
3. With the dev server running, capture deep links to `#<stepId>` in a scratch directory outside
   the repository on the project drive. The system temporary directory can be on another disk.

   ```sh
   shots=$(mktemp -d ../htw-shots.XXXXXXXX)
   CLIP=stage WAIT=1500 node scripts/shot.mjs "$shots" "http://localhost:5173/photosynthesis/#atp" light 1280 800 0 atp
   CLIP=stage WAIT=5000 node scripts/shot.mjs "$shots" "http://localhost:5173/photosynthesis/#atp" dark 1280 800 0 atp-t5
   SET=light:0 CLIP=stage WAIT=5000 node scripts/shot.mjs "$shots" "http://localhost:5173/photosynthesis/#atp" dark 1280 800 0 atp-dark
   SET=carbons:false GOTO=reduction CLIP=stage node scripts/shot.mjs "$shots" "http://localhost:5173/photosynthesis/#rubisco" light 1280 800 0 reduction-compact
   REDUCED=1 CLIP=stage node scripts/shot.mjs "$shots" "http://localhost:5173/photosynthesis/#atp" light 1280 800 0 atp-reduced
   FILL='{"Word to search":"cat"}' CLIP=stage node scripts/shot.mjs "$shots" "http://localhost:5173/embeddings/#search" dark 320 844 0 cat
   ```

   `FILL=` sets text fields by accessible name. `SET=` presets controls, `GOTO=` moves
   to another step afterwards (controls keep their values
   across steps, so a control that exists on one step can be tested on the others), `REDUCED=1`
   emulates prefers-reduced-motion. `WAIT` is roughly the animation time in milliseconds (it runs
   a few hundred milliseconds ahead under load). The script prints the PNG path and any console
   errors or warnings; there must be none.

   Take the full matrix: every step of the scene × both themes × two WAIT values (for example
   1500 and 5000 ms, to confirm that things move) × every control at its extremes, plus the
   reduced-motion frame. LOOK at every PNG and fix what you see: cut-off or overlapping text,
   illegible contrast in either theme, static-looking frames, misplaced or frozen particles,
   focus that does not follow the step, science that does not match the step text.

4. Repeat until it looks polished in BOTH themes on ALL the scene's steps, then run steps 1 and 2
   again.

## Handing a scene over

When a scene is reviewed or handed to someone else, record: the changes made and why; where the
final screenshot matrix is (both themes, every step); one line per step on what the frame shows
early and late in the step; any mismatch between the drawing and `steps.ts` that could not be
resolved inside the scene (quote the text); wishes for shared files (primitives, `app.css`,
`steps.ts`, `scripts/shot.mjs`) with the exact change; and anything knowingly left imperfect.
