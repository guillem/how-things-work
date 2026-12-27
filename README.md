# How Things Work

Interactive, animated explanations of how complex things work — science, technology, anything.
Everything runs in the browser; there is no backend. The site is a static build published to
GitHub Pages: **[Explore the explainers](https://guillem.github.io/how-things-work/)**.
See [`docs/STATUS.md`](docs/STATUS.md) for the current release and catalogue progress.

The [language-model path](https://guillem.github.io/how-things-work/?path=language-models)
has 31 stops in [eight chapters](docs/PATHS.md). Start with a
[nine-minute chat](https://guillem.github.io/how-things-work/how-chatbots-answer/).
In chapters 5 and 6, follow a [Hugging Face download](https://guillem.github.io/how-things-work/model-downloads/)
all the way to a [local reply](https://guillem.github.io/how-things-work/local-inference/#decode).
Chapter 7 shows how [fine-tuning changes the answers](https://guillem.github.io/how-things-work/fine-tuning/#test).
In chapter 8, build an assistant that consults sources, calls a calculator and
[tests a code change](https://guillem.github.io/how-things-work/agent-harnesses/#tests).

Choose one of [six reading routes](docs/AI-WALKTHROUGH.md#choose-a-route).
[Essentials](https://guillem.github.io/how-things-work/?path=language-models&route=essentials)
follows 100 steps across 22 lessons. Switch to the full explanation at
any point. Try [three gaps in a line of Shakespeare](https://guillem.github.io/how-things-work/ngram-text-models/?route=essentials#limits)
to see when training helps, and when a simple counter wins.

For a shorter tour, try [three experiments on quantization, KV caches and looping](docs/AI-WALKTHROUGH.md),
[compare a model before and after fine-tuning](docs/AI-WALKTHROUGH.md#what-did-the-model-learn)
or [try one model with three agent harnesses](docs/AI-WALKTHROUGH.md#which-file-works).
The lessons replay recorded model outputs and work without a model installation.
On Apple silicon, the [optional training guide](scripts/data/local-assistant/README.md)
lets you store the model and checkpoints on an external drive and
[try a question of your own](scripts/data/local-assistant/README.md#try-your-own-question).
See [the data notes](docs/DATA-SOURCES.md#from-the-first-conversation-to-a-fair-test)
for exact inputs, sources and results.

**Stack:** [SvelteKit](https://svelte.dev/docs/kit) (static adapter, every page prerendered),
Svelte 5, TypeScript, plain SVG for the illustrations, [Playwright](https://playwright.dev) for
end-to-end tests. No CSS framework: a small set of design tokens in `src/app.css` drives the
light and dark themes.

## Develop

```sh
node --version      # the major version in .nvmrc (26), which CI uses too
npm install
npm run dev          # http://localhost:5173
make changed        # affected static/model checks and browser tests on the production build
make changed TOPIC=electric-circuits  # explicitly validate a topic, including after committing
make changed BASE=HEAD~1             # include changes in the last commit
make changed ARGS=--plan             # inspect the selected scope without running checks
make check          # all static/model checks; successful stages cached locally
make check ARGS=--fresh  # bypass successful-stage stamps
make e2e            # production smoke tests (builds the whole site)
make e2e-full       # every production browser test (mandatory in deployment CI)
make format         # prettier --write
npm run build        # static site in ./build
```

Browser tests and screenshots use **Google Chrome Stable**, updated independently of Playwright.
Install Chrome if it is absent (`npx playwright install chrome`), and keep it updated.
The browser preflight rejects versions older than **159.0.8154.112**, checked on 2026-12-25
against the [Chrome Stable desktop release](https://chromereleases.googleblog.com/2026/12/stable-channel-update-for-desktop_01147941507.html).
Review the minimum version when new Chrome security updates arrive.
No fallback to the Playwright cache or an older cloud browser is allowed. CI installs current
Chrome Stable on each run. This is a dated security baseline, not a guarantee of no future CVEs.
Traces are recorded only in CI (they cost about a quarter of the run); add `--trace on` to record
one for a failing test locally.
Production browser tests build the site for the `/how-things-work/` sub-path and serve it the way GitHub Pages does
(`scripts/serve-pages.mjs`) on port `PW_PORT` (default 4180). How we work and test is in
[`AGENTS.md`](AGENTS.md); building topics in cloud sessions and reviewing them through the Batch API
is in [`docs/cloud.md`](docs/cloud.md).

Explicit topic checks include formatting and lint for the topic sources and affected tests,
even on a clean checkout. Lint also rechecks unchanged consumers of affected code; only
complete successful lint stages are cached, so `--fresh` runs ESLint without a per-file cache.

Targeted runs (`make changed`) use the same production build and server as release
validation, through `playwright.changed.config.ts`, which narrows the test files that cover many
topics to the selected ones (`e2e/topic-filter.ts`). Use a separate `PW_PORT` for each
simultaneous worktree. Model, targeted and full browser runs keep their artifacts in separate
folders under `test-results/`. Local runs print one dot per test (failures in full); add
`--reporter=list` to see names.

### Local storage

Keep the checkout, including `node_modules`, `build`, `.svelte-kit`, `.cache` and test reports, on the
working drive. On macOS, Make, the validation hooks, screenshots and local reviews use
`TMPDIR` when it is on the checkout volume. Otherwise they use the ignored `.cache/tmp`
in this checkout. This covers browser profiles and test caches even when an editor skips
the login shell. For direct Playwright commands, set the temporary directory first.
The second command checks the checkout, scratch space and npm’s separate download cache.

```sh
export TMPDIR="$(node scripts/project-temp.mjs)"
df -h . "$TMPDIR" "$(npm config get cache)"
```

Use a scratch directory outside the repository on the same drive for screenshots.
This setup leaves system settings and readers’ saved progress and theme preferences alone.

To look at a scene the way a visitor sees it, run the dev server and take screenshots of the stage
with the helper (every step, both themes, at two different animation times):

```sh
shots=$(mktemp -d ../htw-shots.XXXXXXXX)
CLIP=stage WAIT=1500 node scripts/shot.mjs "$shots" "http://localhost:5173/photosynthesis/#atp" light
CLIP=stage WAIT=5000 node scripts/shot.mjs "$shots" "http://localhost:5173/photosynthesis/#atp" dark
SET=light:0 CLIP=stage node scripts/shot.mjs "$shots" "http://localhost:5173/photosynthesis/#atp" dark
```

See the header of `scripts/shot.mjs` for all options. Use `SET=` to preset controls,
`FILL=` for text fields by accessible name, `GOTO=` to move to another step and
`REDUCED=1` for the reduced-motion frame. It prints the PNG path and any console errors.

## Deploy

Releases happen by tag only: `make release` tags `main` (the next patch version, or
`V=v1.2.3`) and pushes it. The tag runs `.github/workflows/release.yml`. On a clean machine it
builds the `/how-things-work/` production site once, then runs fresh `make check` alongside
every browser test on that build (four parallel shards), and deploys that exact tested build
with GitHub Pages. There is no second build.
`scripts/verify-live.mjs` waits for the new build ID, then checks the home page, every
topic linked from it and the scripts, stylesheets and fonts referenced in their HTML.
The December review also compared every live file with the tested release archive,
including data and code loaded on demand. See the [live verification results](docs/STATUS.md#published-site).
`make verify` follows the workflow run. Pushing to `main` deploys nothing.

`make rollback` redeploys the release before the live one (`TO=v1.2.3` picks one) by running
the same workflow by hand for that tag, including fresh full tests before deploying. Tags are not moved.

One-time repository settings: **Settings → Pages → Source: GitHub Actions**; **Settings →
Environments → github-pages**: allow the tags `v*` and the branch `main`. The site is served from
`https://<user>.github.io/<repo>/`, so the production test configuration builds with the base path `/<repo>`.
For a custom domain, adjust the base path in both Playwright configurations and the
base-path assertions in the site tests.

## Project layout

```
src/
  app.html                 HTML shell; applies the saved theme before first paint
  app.css                  design tokens (light + dark), base styles, stage palette
  lib/
    site.ts                site name, tagline, repository URL
    catalog.ts             navigation and search metadata from docs/TOPICS.md?catalog
    catalog-parse.ts       full parser for Node tests and the build-time selection of public fields
    topics.ts              registry of the built explainers (index page, cross-links)
    theme.svelte.ts        theme state (light / dark / follows the OS)
    progress.svelte.ts     reading progress per explainer, saved in the browser's localStorage
    components/            header, footer, theme toggle, topic cards, explainer page shell
    explainer/             the explainer framework (see below)
    ai-path/               reading routes, model diagram, prediction prompts and Shakespeare comparison
    draw/                  SVG drawing primitives shared by all explainers
    local-model/           small weight samples, recorded token IDs and shared diagrams
  routes/
    +page.svelte           index
    photosynthesis/        one directory per explainer
      +page.svelte         page: <ExplainerPage> with the stage
      steps.ts             the narrative: chapters, steps, controls
      PhotosynthesisStage.svelte   picks and lazy-loads a scene per step
      scenes/*.svelte      the animated SVG scenes
docs/TOPICS.md             the topic catalogue: 215 topics in 11 categories (content only)
docs/PATHS.md              ordered reading paths, chapters and authoring rules
docs/STATUS.md             where the work stands and how to resume it (the self-handover)
docs/BACKLOG.md            what to build next, known gaps
docs/full-picture.html     the one-glance status dashboard (open in a browser)
docs/TIMELOG.md            how long each development took
docs/scene-guide.md        the contract every animated scene follows
docs/cloud.md              building topics in Claude Code cloud sessions; Batch API reviews
docs/DATA-SOURCES.md       every external dataset the site ships, with its licence
docs/reviews/              fact-check reports from `make review-fetch` (applied, then deleted)
scripts/shot.mjs           screenshot helper for checking scenes in both themes
scripts/serve-pages.mjs    serves ./build like GitHub Pages, for the browser tests
scripts/project-temp.mjs   keeps macOS validation and browser scratch files on the checkout drive
scripts/release.sh         `make release`; rollback.sh: `make rollback`; verify-live.mjs: live smoke test
scripts/batch-review.ts    `make review` / `make review-fetch`: fact-checks through the Batch API
scripts/validate.mjs      cached checks and conservative affected-topic validation
scripts/validation-plan.mjs topic/test selection, with regression tests
scripts/check-if-changed.sh  affected static/model checks for hooks
scripts/cloud-setup.sh     environment setup for cloud sessions
scripts/data/<slug>/       one-off scripts that built a topic's data files from its sources
.githooks/                 the pre-push hook (enabled by `npm install`)
AGENTS.md                  authoritative workflow and testing philosophy
CLAUDE.md                  entry point for Claude Code (references AGENTS.md)
e2e/                       Playwright tests (navigation, controls, theme, a render check of every step)
```

The `topic-catalog` plugin in `vite.config.ts` watches `docs/TOPICS.md` and runs the same parser
as the catalogue tests. Only the fields used for search, navigation and cards go to readers.
The full checklist and author notes stay in the source file.

## How an explainer works

An explainer is a list of **steps** (`ExplainerSpec` in `src/lib/explainer/types.ts`) plus a
**stage** that draws the current step. The `<Explainer>` component provides everything else:

- the layout (stage on the left, narrative on the right, stacked on small screens),
- step navigation with keyboard shortcuts (`←`/`→`, `Space`, `R`, `A`, `F`, `Home`/`End`, `?`),
- a pausable animation clock with 0.5×/1×/2× speed and optional auto-advance,
- deep links (`/photosynthesis/#atp`), a contents list, full screen and glossary definitions
  that open on hover, focus or tap, including inside the notes,
- a still frame for readers who prefer reduced motion, with the option to press Play,
- per-step interactive controls (`range`, `toggle`, `select`, `action`) whose values reach the
  stage as `params`. A scene moves a control with `setParam(id, value)`, and a control's
  `disabled: (params) => boolean` greys it out while, say, a "play" toggle drives it.

The stage is a Svelte snippet that receives `StageProps` on every frame: the current `step`, the
elapsed time `t` in seconds, `playing`, `reduced` (prefers-reduced-motion), `dark` and `params`.
Scenes draw everything as a pure function of `t`, so pausing, scrubbing speed and reduced motion
come for free.

The [language-model readings](docs/PATHS.md) select steps without renumbering
the scene's original `index`. A step with an `essential` introduction shows it
first on the shortened route. Use `firstPass` in a scene for simpler labels.
Opening **Go deeper** restores the full text and labels while retaining the
controls. Optional `prediction` choices include feedback and never gate navigation.

`SceneStage` loads each diagram on demand and prefetches the next component. If a download
fails, the text and navigation remain available and **Reload this step** preserves the link.
For large datasets, pass a `prepare(scene)` function that returns the data promise only for
scenes that need it. The first two steps of `embeddings` use just ten words. After editing
their choices, run `node scripts/data/embeddings/build-examples.mjs` to copy those rows from
the checked-in vocabulary. The full data builder also runs this step.

### Adding a new explainer

Topics come from the catalogue in `docs/TOPICS.md`: read its preamble and the topic's entry
first. Work on `main` (or in a local worktree for parallel work, see `AGENTS.md`) and update
`docs/STATUS.md` at meaningful milestones.

1. Copy `src/routes/photosynthesis/` to `src/routes/<slug>/`, where `<slug>` is the catalogue
   slug.
2. Write the narrative in `steps.ts`: chapters, steps (HTML strings; use
   `<dfn data-def="…">term</dfn>` for hover definitions) and any controls.
3. Replace the scenes under `scenes/` and the scene map in the stage component, following
   `docs/scene-guide.md`. Reuse the primitives in `src/lib/draw/` (molecules, photons, labels,
   flows, easing and path helpers).
4. Register the explainer in `src/lib/topics.ts`. The index page then lists it under its
   catalogue category, and the page shell (`ExplainerPage.svelte`) shows its category, level and
   links to its prerequisites, related topics and the topics that build on it.
5. `e2e/scenes.e2e.ts` renders every step of every explainer automatically; add a test in
   `e2e/` for any behaviour worth guarding (controls, a model's results), following the testing
   philosophy in `AGENTS.md`.
6. When it meets the catalogue's definition of done, tick it in the `docs/TOPICS.md` checklist
   and log the time in `docs/TIMELOG.md`.

Guidelines that keep scenes consistent (spelled out in `docs/scene-guide.md`): a 960 × 600
coordinate system with a 16 px safe margin, everything that moves a pure function of `t` (no timers
or CSS animations), theme colours only through the CSS variables in `app.css` (`--stage-*`,
`--membrane`, `--stroma`, …), fixed molecule colours from `src/lib/draw/palette.ts`, labels with the
`<Label>` halo so they stay legible over drawings, and `$effect`s that depend only on `$derived`
values of `step`/`params` (never on `t`) with `Tween.set` wrapped in `untrack()`.

## Licence

Code: MIT ([`LICENSE`](LICENSE)). Original text and illustrations: CC BY 4.0. Third-party data keep
their own terms, listed in [`docs/DATA-SOURCES.md`](docs/DATA-SOURCES.md). Details in
[`LICENSE-CONTENT.md`](LICENSE-CONTENT.md).
