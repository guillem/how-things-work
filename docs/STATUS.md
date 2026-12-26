# Status

Last updated 2026-12-26. **[v1.3.6](https://github.com/guillem/how-things-work/actions/runs/51908154706)
is live.** The next suggested work is in the
[backlog](BACKLOG.md#recommended-order). Open the [dashboard](full-picture.html) for an overview.

## Current development

The live walkthrough found two more issues in tokenization. On a phone the language
comparison shows counts without bars. With reduced motion a long emoji preview can
overflow for one frame. Both have local fixes under test.

### December review · v1.3.6

- **Reading and controls.** Fixed narrow-screen overflow, full-screen navigation, keyboard
  access, the help dialog, reduced-motion playback, and definitions in both text and notes.
  Range controls preserve fractional settings and report their visible values. Home and
  browser history restore the filters in the URL. Damaged bookmarks no longer prevent saving.
  When steps change quickly, only the current drawing and its phone fields accept input.
  The unit circle and wing now use the angle shown on the active step.
  Touch drags reach their endpoints without taking away scrolling beside the handles.
  The picture pickers keep the chosen spot under the finger when part of an image is
  offscreen in landscape.
- **Catalogue.** All 200 topics are live across 11 categories and 1,950 steps. Vite reads
  [TOPICS.md](TOPICS.md) at build time and sends only the fields used on the site.
  In equivalent production builds, the shared catalogue chunk went from about 103 kB
  to 51 kB compressed with gzip. The same 33 searches and filter combinations returned
  identical lists. The existing [language-model path](PATHS.md) still has 16 stops.
- **Lessons.** Repaired coincident arrivals at zero train speed and misleading rounding in
  special relativity. Restored phone time units and the power plant’s heat bar. Added the
  cooler plant experiment and a test for reviving a flat Turing pattern. Corrected the
  solar cell's open circuit, the exoplanet measurement limits and the Arrhenius slope
  explanation. The [data checks](DATA-SOURCES.md#primary-source-checks-2026-12-25) cover
  selected sources, including two corrected lift coefficients, three ice-core averages
  and 275 verified years of carbon data. The colour lesson now uses licensed CIE tables
  and finds the closest mix the three sliders can produce. The original
  [unconfirmed table](DATA-SOURCES.md#unconfirmed) has 15 rows left.
- **Loading.** The first two word comparisons use ten words. Map and search still use
  the full vocabulary. The [measurements](BACKLOG.md#closed-or-corrected-in-this-review)
  include the cold-start timings. The phone version shows the complete rankings. A
  failed diagram or word-data download offers to reload the same step.
- **Text examples.** The language model, tokenization and n-gram lessons share an
  editor. Phone readers can type several lines or pick an example below the drawing.
  Long previews show how much was left out. The default desktop example shows all
  twelve merges of “␣unbelievably”.
- **Development.** A clean install and `npm audit` reported zero findings after dependency
  updates. Keep the existing [deepmerge patch](../vendor/deepmerge) and its regression
  tests until a suitable upstream fix is verified. Chrome Stable is checked by
  [the launcher](../scripts/browser.mjs). On macOS, Make, hooks and browser helpers keep
  scratch files on the checkout volume. See [local storage](../README.md#local-storage).
- **Validation.** Chrome Stable 159.0.8154.113 rendered all 1,950 steps at widths 320,
  390, 640, 641, 768 and 1,280 px without horizontal overflow, missing scenes or runtime
  errors. A separate range sweep exercised 3,098 endpoint changes at each of two widths.
  All 464 local links in lesson text resolved, including 250 step links. The built site
  passed a check of 12,111 local references across 202 HTML files. Screenshot review
  covered 303 steps in 58 lessons in light, dark and reduced motion. Automated checks of
  all 200 lesson openings in both themes were clear. In Chrome’s phone emulation all
  33 drag trials completed, and swiping outside the controls still scrolled the page.
  See the [backlog](BACKLOG.md#recommended-order) for hands-on checks of spoken labels
  and touch targets.
- **Release checks.** Fresh formatting, lint and type checks passed, along with
  15 workflow, 2,288 model and 3,988 production browser tests.

## How we work

- [AGENTS.md](../AGENTS.md) is authoritative. The catalogue is complete. Obtain the author's
  decision before changing its scope or levels. [TIMELOG.md](TIMELOG.md) records past timings.
- Update this handover at meaningful milestones and [full-picture.html](full-picture.html)
  when a release, a merged batch or a roadmap change lands.
- Follow [AGENTS.md](../AGENTS.md): `make changed` during development; hooks run static/model
  checks only; every release and rollback passes fresh full validation in CI before deployment.
  CI deploys the production build tested by the suite, without rebuilding it.
- **AI usage takes priority over elapsed time.** Work sequentially with one builder by default;
  several requested topics form a queue. Parallel topic batches require an explicit user reason
  (requested concurrency, a deadline priority, or authorized cloud credits). Use focused review
  selectively; see [AGENTS.md](../AGENTS.md#ai-usage-and-delegation).
- The quality bar is the photosynthesis explainer: narrative depth, scenes that match the text,
  both themes, reduced motion, every step screenshot-reviewed (method in `scene-guide.md`).
- Stage files by explicit path.
- Screenshots go to a scratch directory outside the repository.
- Use the `.nvmrc` Node (26) locally, matching CI. No routine duplicate runs
  at different worker counts; investigate specific failures when needed.
- For a local checkout use `PW_PORT` (default 4180) for browser tests. Port 4173 is taken.
  See [cloud.md](cloud.md) for cloud sessions and the optional review tools.

## Published site

- The [v1.3.6 release](https://github.com/guillem/how-things-work/actions/runs/51908154706)
  deployed build `1798265887142` from `82a3427b` on 2026-12-26. The live smoke test
  covered the home page, all 200 topics and 454 assets. The SHA-256 hashes of all
  1,624 live files matched the tested GitHub Pages artifact.
- The [v1.3.5 release](https://github.com/guillem/how-things-work/actions/runs/41719055904)
  deployed the tested build on 2026-11-03. It passed 14 workflow, 2,281 model and 3,920
  browser tests. The release gates for v1.3.3 and v1.3.4 blocked deployment.
- Levels 0–3 contain 39, 48, 59 and 54 topics respectively. “Start here” opens
  `?level=0`. The index stores search, area, level and path choices in the URL.
  Reading progress and the theme preference stay in the reader’s browser.
- [MIT](../LICENSE) covers code and [CC BY 4.0](../LICENSE-CONTENT.md) covers original
  content. Third-party data keep their [own terms](DATA-SOURCES.md).
- Releases, newest first: v1.3.6 (December review), v1.3.5 (security and touch drawing), v1.3.2 (audit 156–200), v1.3.1 (fixes), v1.3.0 (200 topics), v1.2.5 (194), v1.2.4 (181), v1.2.3 (175), v1.2.2 (170; level 0 and the "Start here" link), v1.2.1 (155; Paths v1),
  v1.1.2 (154), v1.0.0 (the 100 plus index search and filters), v0.1.21 (housekeeping and public
  polish), v0.1.19 (the external audit, `docs/codex-fact-check-complete.md`).

## History

[Development history](status-history.md) records earlier reviews, release checks and tooling.
For current instructions always use [AGENTS.md](../AGENTS.md).

## Resume

```sh
git fetch && git status && git log --oneline -5
git branch                         # in-flight work is listed above
npm ci                             # for a fresh checkout, also enables the pre-push hook
npm run dev                        # http://localhost:5173
make changed BASE=origin/main
```
