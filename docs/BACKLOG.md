# Backlog

## Roadmap after v1.3.13

Reviewed 25–27 December 2026. The [live release](STATUS.md#published-site)
has 215 [explainers](TOPICS.md) in 11 subjects and 2,047 steps. The
[language-model path](https://guillem.github.io/how-things-work/?path=language-models)
now has 31 stops. A first conversation and eight practical lessons extend
the earlier 22-stop path. See the [reading order](PATHS.md).

### Beginner readings

The [six routes](AI-WALKTHROUGH.md#choose-a-route) are live.
[Essentials](https://guillem.github.io/how-things-work/?path=language-models&route=essentials)
goes from attention directly to training a tiny model and then
to the KV cache. Nine complete lessons are optional detours. The four short
routes end with a chat, a local reply, a fine-tuning comparison or a tested
file. Full lesson URLs and bookmarks still work.

**Next reader check.** Give a new reader a phone and the goal “I want to run
a model on my laptop.” Watch their first action on the final screen of the
opening chat. Then try the [Shakespeare experiment](AI-WALKTHROUGH.md#what-changes-when-the-words-stay-the-same).
Can they explain why the same text leads to different chances after practice?
Ask what the 92% for “animal” measures, and what changes when they double the
context limit without sending a message. Check whether they can find the
derivation and resume the shorter reading.

On the next build, watch a reader try **Your turn** before opening a hint.
Record where they hesitate and whether the feedback helps them recover.
Ask **What changed, and what stayed fixed?** before opening each comparison.

- Have them move their line, then lift the loss map without moving the
  point. Can they identify which action made a prediction better?
- Show the two identical tuned replies. Which reader got the wrong
  lesson? Can they explain why the format check passed both times?
- Ask them to recover M1 after keeping just C2 and C1. Watch whether they
  search the original passages again or try to reorder the shortlist.
- Can they tell which Shakespeare passage helped update the model? Ask
  why the chance of a line break might also rise on a passage kept aside.
- Give them the 45 MiB reservation goal with 11.25 MiB filled. Ask which
  control they left alone. Then see if they can spot a calculator repair
  that passes every output test but labels the units incorrectly.

### From a download to a local reply

The original four chapters keep their order and progress. Readers can use the chapter
buttons to go straight to the practical part without completing the earlier topics.

| Chapter                                                                               | Hands-on route                                                                     | Estimated time |
| ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | -------------- |
| [Files from Hugging Face](https://guillem.github.io/how-things-work/model-downloads/) | Choose a pinned download, locate a weight in two files, unpack a four-bit block    | 34 min         |
| [Running locally](https://guillem.github.io/how-things-work/local-model-memory/)      | Fit weights and a conversation in memory, format the chat, replay an offline reply | 34 min         |

The next useful check is to watch a new reader try the route on their own computer.
Can they pick a file, run a second time without Hub access, explain a memory shortfall
and tell a token limit from an end marker? Use the [recorded examples](DATA-SOURCES.md#chat-formatting-and-local-inference)
when the reader prefers to skip installation. If tools or platform setup get in the way,
prioritize a short setup guide for the affected platform.

### What to do with a local model

**Released in v1.3.12.** A nine-minute opening chat and eight
practical lessons add 61 steps. The opening lesson takes away the earlier
turn before asking “And France?” and offers three routes. Follow the whole
reading, jump to chapter 5 for a download or go to chapter 7 to teach a task.
The next lesson connects the prediction to a curve you can draw. Its phone
charts keep the axes and keys, and its validation example leads back to the
choice of a training checkpoint.

The [practice walkthrough](AI-WALKTHROUGH.md#what-did-the-model-learn)
asks which lesson to recommend when a downloaded model runs out of memory.
Readers compare the same question and instruction before and after training.
The last chapter uses short excerpts from those lessons, then hands a real
calculation to the existing memory model. In the [final exercise](AI-WALKTHROUGH.md#which-file-works),
readers decide whether to accept a change to the calculator by comparing
a model’s reply with the result of running the code.

| Order | Lesson                               | What the reader can try                                                                                                                                                     |
| ----- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1     | Prompting and evaluation             | Compare a bare question, instructions and worked examples. Save the baseline. Reserve unseen questions, including some with no good match, for the final test.              |
| 2     | Supervised fine-tuning               | Build a chat example. Highlight the tokens that count towards the loss. Compare real checkpoints and see when more practice hurts performance on new questions.             |
| 3     | LoRA adapters                        | Inspect two trained matrices and their correction to a frozen base. Vary the rank estimate and switch the adapter off and on for the same question.                         |
| 4     | QLoRA and training memory            | Quantize the frozen base for training. Budget the adapter, activations, gradients and optimizer state. Compare the peak with the memory needed to run one reply.            |
| 5     | Retrieval-augmented generation (RAG) | Split lesson text into passages, search by meaning, rerank and show the passages the model sees. Remove the supporting paragraph or change a number and check the citation. |
| 6     | Structured output                    | Ask for a lesson ID and a quote. Constrain the output to valid JSON, then check whether the lesson exists and the quote actually supports the answer.                       |
| 7     | Tools and agents                     | Let the model request the existing memory calculator. Inspect the arguments, send the result back and try a missing value, an error and a limit on repeated calls.          |
| 8     | Agent harnesses                      | Compare chat, calculator and coding runs of the same model. Block a write, fix the file, catch a repeated edit and change what a second reviewer sees.                      |

**First experiment.** On [15 reserved questions](DATA-SOURCES.md#what-the-regular-training-run-measured)
the instruction alone routed zero correctly, five examples routed three and
the tuned adapter routed nine. All 15 tuned replies used the correct format.
The questions, split, checkpoint measurements, outputs and [reproduction procedure](../scripts/data/local-assistant/README.md)
are available for inspection. Readers can try the lessons without installing a model.

**Check the help desk.** Ask a newcomer to try a question with no good lesson.
Can they explain why an answer can pass a format check and still be useless?
Show them the 4,096-slot run. What evidence would persuade them to keep or
reject the edit? Then ask which change would help with an outdated fact,
a recurring response format and a new calculation. Use their answers
to decide where another worked example would help.

**Other uses for downloaded models.** A separate [audio and vision route](https://huggingface.co/tasks)
could transcribe a recording, identify speakers, read a scanned receipt, find objects
in a photo and search a photo library with words. Smaller projects could sort support
requests, translate subtitles, suggest a code completion or summarize a long meeting.

Implementation references include [supervised training](https://huggingface.co/docs/trl/en/sft_trainer),
[LoRA](https://huggingface.co/docs/peft/en/package_reference/lora), [QLoRA](https://arxiv.org/abs/2305.14314),
[retrieval and reranking](https://huggingface.co/learn/cookbook/en/advanced_rag),
[output grammars](https://github.com/ggml-org/llama.cpp/blob/master/grammars/README.md),
[tool calling](https://huggingface.co/docs/transformers/en/chat_extras)
and the [agent harness experiment](DATA-SOURCES.md#agent-harnesses).

### Recommended order

1. **Try a short beginner path.** “Start here” offers 40 choices. The language-model
   path begins at level 0 and takes an estimated 8 hours 5 minutes in full. Offer **A day outdoors**
   alongside the beginner list, keeping `?level=0` intact. Its 33 steps follow sunlight
   from a shadow to the breeze at the shore. All four lessons are level 0 and have no
   prerequisites. Test whether a reader can start on a phone, leave midway, resume from
   the right step and reach the last stop. Keep the existing language-model path working.
2. **Close the most consequential source gaps.** The original [Unconfirmed table](DATA-SOURCES.md#unconfirmed)
   still has 15 rows. Some need a source comparison, others need permission information.
   Start with the NIST extracts used across five topics, especially the steam tables and
   tissue coefficients. Then check terms for the deep-time oxygen workbook.
   Keep the [non-commercial terms](DATA-SOURCES.md#non-commercial) with their files.
   For each dataset, record the version, source, terms, changes and on-page credit.
   Check generated values against the primary source when available. Resolve the specific
   question before changing a dataset.
3. **Add a climate path** once the short path has proved easy to use. Its 55 steps connect
   a cell to the whole atmosphere. All four lessons are level 1. Keep the existing climate
   scenarios separate from the simpler carbon-cycle model, and verify that the notes
   explain why their future CO₂ estimates differ.
4. **Keep the new interaction checks fast.** Every step now has a desktop width check.
   Extend the 320 px examples when a lesson adds an unusual chart, long equation or
   control that changes another slider’s limits. Exercise the full set of widths and
   endpoints when shared controls change. Check that the diagram, thumb, label and
   accessible value agree after both shrinking and expanding a scale.
5. **Catch dashboard drift.** Check the dashboard’s topic lists and totals against the
   catalogue during roadmap edits. Keep the live test counts tied to the last successful
   release, even when a later tag fails its checks.
6. **Try the interactive diagrams with VoiceOver and Voice Control.** Start with the
   codon table, bridge comparison, particle chart and answer preferences. Check whether a
   reader can name a visible choice, hear the relevant details and confirm the selection.
   In a separate scan at 320 and 1,280 px, axe flagged 19 distinct steps for a possible
   mismatch between the visible label and the accessible name. The rule sometimes joins
   separate SVG labels into one word (for example, “Beam129%”). Other buttons put detail
   in the description. At 1,280 px Chrome exposed the expected names for all 179
   flagged button appearances. A sample button in each of the 19 steps responded to
   both Enter and Space. Check the spoken experience before changing the names.
7. **Try the densest diagrams by touch.** Start by placing a component between two
   pegs in `electric-circuits/#build` and joining two points in `bridges-structures/#build`.
   Try again after a mistaken tap. Compare with `transformers/#explore`, where the
   reader can also choose a token with a slider. For any task that still needs a
   precise tap, try larger targets or an equivalent list below the diagram.

   Of 526 steps with interactive drawings, 87 at 320 px and 80 at 390 px had two
   small controls with centres less than 24 CSS pixels apart. Each control measured
   less than 24 px in at least one dimension. These counts guide hands-on testing.
   The scan cannot tell how snapping, overlapping shapes or equivalent controls affect
   a task. See the [W3C guidance on target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html).

| Proposed reading            | Order using existing slugs                                                   | Estimated time |
| --------------------------- | ---------------------------------------------------------------------------- | -------------- |
| A day outdoors              | `shadows-and-pinholes` → `blue-sky-red-sunset` → `cloud-base` → `sea-breeze` | 39 min         |
| How carbon warms the planet | `the-cell` → `photosynthesis` → `carbon-cycle` → `greenhouse-effect`         | 80 min         |

Times are sums of the current topic cards. Both proposed orders passed the existing path
validator and include every listed prerequisite before it is needed. The short climate path
introduces the subject before the more advanced [earlier suggestions](grok_paths.md#later-paths).
Implement selected readings in [PATHS.md](PATHS.md) and update the path tests.

**Resuming a long path.** The first four chapters take 37, 62, 99
and 108 minutes. Downloads and local inference take 34 minutes each. Teaching
a task adds 54 minutes and building an assistant adds 57. The path offers
the first unfinished bookmark in reading order. If there are no bookmarks,
it points just past the furthest completed stop and returns to earlier gaps
at the end. Progress still uses the existing lesson keys. A returning reader
who completed all 22 earlier lessons can go straight to prompting.

**Sharing a path.** A link with `?path=` opens the right list but serves the homepage's
title, description and image to link previews. If readers share the short path, give
each path a static page with its own title, estimated time, first stop and preview.
Keep existing query links working. Check the generated HTML before JavaScript runs
and try opening a shared link halfway through a reading.

### Open work and decisions

- **Live verification.** Keep the full browser suite on the production build in CI.
  For an exhaustive check on Pages, space out requests and save completed lessons.
  The December review hit HTTP 429 when live walkthroughs and file checks ran
  together. Compare files as Chrome receives them, then fetch only the missing
  files separately. Save progress by build ID so a run can resume after a rate
  limit and still report every failed request.
- **Visual design.** Choose how to show the fusion field line winding around the plasma.
  The earlier attempts are described [below](#open-choices-from-the-original-catalogue).
- **Model fidelity.** The cochlea model compresses loud sounds less than measurements of the
  basal cochlea suggest. Any change needs a shared check with `cochlea-hearing`.
  The CO₂ isobars in `heat-pumps-refrigeration` are coarse near the critical point.
  Keep the combined-cycle default at 1,650 K for now. Interleaving the economizers would be a
  separate modelling change.
- **Editorial follow-up.** Review the contraction fragments in the `secret-codes` word list.
  Three catalogue notes need the author's decision. The `ant-trails` pitfall says the ants
  stayed, `secret-codes` lacks a “leads to” entry, and `gas-turbines-combined-cycle` names
  NASA Glenn data while the page uses GRI-Mech coefficients.
- **Expansion.** The five possible moves from level 2 to 3 are `black-holes`, `big-bang`,
  `medical-imaging`, `gps` and `standard-model`. The five Reserve entries and the
  [runners-up](proposals/topics-200/README.md) remain candidates. Defer new topics and
  level changes until the author chooses them.
- **Maintenance.** The October list of 61 unused names covered the first 100 topics.
  The December scan found **183 candidates in 122 files** (164 exports, 19 types).
  Reproduce with Knip 6.58.0, `--include exports,types` and a copy of
  [knip.json](../knip.json) with `"ignoreExportsUsedInFile": true`. Review in the context
  of each lesson. Some symbols document model inputs or are generated. Do not delete the
  list wholesale.

### Closed or corrected in this review

- v1.3.13 added Essentials and four short routes. The opening chat now
  leads to the chosen goal. Try a [Shakespeare prediction](https://guillem.github.io/how-things-work/ngram-text-models/?route=essentials#limits)
  or [four help desk cases](https://guillem.github.io/how-things-work/agent-harnesses/?route=assistant#trace).
- v1.3.12 added a first chat and eight practical lessons. The
  [walkthrough](AI-WALKTHROUGH.md#what-did-the-model-learn) compares real replies
  before and after fine-tuning, then tries three [agent harnesses](https://guillem.github.io/how-things-work/agent-harnesses/).
- v1.3.11 fixed searches for “K-V caches” and “looping”. The [three experiments](AI-WALKTHROUGH.md)
  connect quantization, cache memory and the decode loop to recorded model replies.
- v1.3.10 added six lessons on downloading and running a model. Readers can
  jump to either practical chapter, see its estimated duration and return
  to a saved step. A test reader kept all 16 earlier completions across the update.
- v1.3.9 keeps the new drawing in view when a download finishes after tapping
  Next on a phone. The regression test delays the Shakespeare sample until the
  drawing is visible, then checks again after the readouts update.
- v1.3.8 restored the phone charts for stopping distance, heat delivered and the
  cost of caching. Short labels and previews now identify cards whose full text
  moves below the stage. The heat-pump lesson also explains why strong subcooling
  can put the displayed result above its two-temperature reference. A browser test
  follows that example from compressor settings to the final chart and back from
  an invalid cycle.
- v1.3.7 restored all eleven bars in the phone tokenization comparison and fixed
  a first-frame overflow for emoji with reduced motion.
- v1.3.1 released the last six topics' polish. The [earlier audit](status-history.md)
  covered 101–155 and v1.3.2 released the fixes for 156–200 on 2026-10-30.
- At 320 px, **145 of 1,950 steps** extended beyond the viewport before the review.
  Opening the notes raised the count to 149. After the fixes both counts were zero
  for the same steps. The check compares the document’s scroll width with the viewport
  after each step change. It also passed at 390, 640, 641, 768 and 1,280 px.
- Since v1.3.6 the combined-cycle lesson lets the reader cross 60%
  at 1,600 K. At an 18:1 pressure ratio, 12 MPa and a 10 K pinch, one, two and three
  levels yield 59.4%, 60.5% and 61.1%. The desktop and phone heat bars use the same basis.
- Deep time shows the time unit on a phone, the metal lesson points to the temperature
  reading on both screen sizes, and the Turing-patterns test checks that a flat dish
  develops a new pattern when the diffusion ratio rises.
- The exchange arrows now clear the salt pile in `dissolving-sugar-and-salt/#full`.
  The energy label sits beside its bar, clear of the particle caption, in
  `vibrations-and-sound/#distance`.
- The [December checks](DATA-SOURCES.md#primary-source-checks-2026-12-25) resolve the
  RCMIP and PhanDA licence entries and verify all 275 annual rows against the Global
  Carbon Project workbook. All five food pH ranges match the archived FDA table. The checks
  confirm terms for three non-commercial sources and record the solar,
  tissue, star and NIST findings. The Arrhenius note now converts
  the slope to an activation energy and distinguishes nearby calibration temperatures.
- The solar-cell graph now distinguishes a conducting cell at 0.875 V from the open
  circuit at about 0.877 V. Linked sliders follow changes to their limits in seven lessons.
- Switching from a periodic wave to the unit circle turns −30° into 330° and keeps a
  complete 360° turn. The wing applies each step’s angle limits and remembers the
  stall setting when the reader returns. Outgoing diagrams and phone fields stop
  accepting input as the next step appears.
- In a 390 px phone test, a page pan could interrupt a drag. A bridge pier reached 5 m
  into a 12.5 m gap, the angle stopped at 42° on its way to 90°, and the picture
  picker stopped at row 6 of 12. The [touch tests](../e2e/touch.e2e.ts) check all
  three destinations and verify that a swipe beside a handle still scrolls the page.
  The [landscape checks](../e2e/picture-picking.e2e.ts) cover a separate problem.
  A tap used to move the picture before the selected pixel or block was calculated.
- Two lift coefficients now match NASA's printed wind-tunnel tables. Three ice-core
  averages include previously skipped temperatures. The rocket model uses the published
  atmosphere table up to and including its last sample at 500 km.
- The colour lesson uses the CIE's licensed tables. It now distinguishes a weak
  short-wave response from zero and checks all 1,030,301 slider combinations for a
  closest match. For the light bulb that is red 0.76, green 0.51 and blue 0.16.
- **Word vectors on a slow connection.** The first comparison uses ten exact rows.
  The full vocabulary of 3,292 words loads with the first diagram that needs it.
  The median time to the first complete word comparison fell from **3.89 to 1.91 s**.
  JavaScript transferred on that visit fell from 514 to 147 kB. Opening search directly
  took 3.96 s before and 3.88 s after. These were three cold Chrome runs per page and
  version on localhost with gzip, reduced motion, 150 ms latency and a simulated
  1.6 Mbit/s download. The timer ended when the diagram contained the requested data.
  The half-megabyte build warning still applies to full search.
- The same lesson now lists all ten neighbours and all five analogy results on phones.
  Repeated words show how the expression simplifies. Across the site, a failed diagram
  download leaves the narrative available and offers to reload the current step.
- In the three text lessons, the phone editor now uses 16 px text and a 38 px example
  picker. An eight-step check at six widths covered empty text, line breaks, long runs of
  punctuation, Chinese characters and emoji. The default desktop example now shows
  every merge it promises.

## Open choices from the original catalogue

- nuclear-fusion: the redrawn q = 3 field line on the confinement step still reads like stacked
  loops. The plasma is drawn as a flat band, not a tube, so a winding line has no surface to read
  against; it needs a real torus outline or a cross-section inset (a design decision; two
  attempts reverted).
- solar-cells: re-run the record builder when NLR updates its workbook. All eight records
  matched on 2026-12-25. See the [source checks](DATA-SOURCES.md#primary-source-checks-2026-12-25).
- photosynthesis: the pigment curves stay smooth Gaussian approximations; PhotochemCAD's measured
  spectra carry only a copyright notice (no permission to redistribute). Ask the authors, or find
  an openly licensed set.
- deep-time: PhanDA gives one temperature per stage, so the short windows show flat steps (a data
  limit; smoothing it would invent data).
- states-of-matter: the box is chaotic, so its frames differ between machines; water's density
  anomaly holds on average over starts, not in every run (the page uses seed 1).

**For the user to decide** (each is stated on its page, or invisible on stage)

- the-cell: small molecules (ATP in the crista, ions at the membrane) still count from the whole
  box; the protein crowds now count from the free space.
- evolution: the model keeps 20 million cells and 3 × 10⁻⁸ per division; Luria & Delbrück's
  experiment 16 had 5.6 × 10⁸ bacteria per culture and rates of about 1.1 × 10⁻⁸ (the page says so).
- crispr: the model's `added` strain still carries its 2972 spacer next to the leader, so it reads
  as immune to 2972, while Barrangou's Fig. 3 shows construct IV sensitive (the stage only plates
  858).
- vision-color: unique blue is the page's own 475 nm (`UNIQUE_BLUE`), which calibrates the new S
  input on the red–green channel; a sourced value is a one-constant change.
- atmosphere-weather: the model's fronts form rings around the low (outer ring warm to the north
  and west, cold to the east and south), not the textbook wave; the narrative never says where they
  sit.
- logic-gates: once the reader's full adder is packed into a block it can't be edited again
  without a reload (it is always correct by then).

**Known limitations, stated on their pages**

- chemical-bonds: the builder makes single-centre molecules only, with lone pairs drawn only on the
  centre atom.
- photosynthesis: every absorbed photon counts alike (no McCree blue penalty); the leaf's internal
  CO₂ is fixed at 70% of the air's (no stomata).

**Modelling choices, stated on their pages** (kept unless the user decides otherwise)

- acids-bases: Kw rounded to 1.0 × 10⁻¹⁴. rockets: the S-IVB carries its translunar reserve so
  the Saturn V reaches orbit with the F-1's real 304 s. exoplanets: 51 Peg b's revealed mass is a
  true mass from a 2026 inclination. neurons: Hodgkin & Katz concentrations (Nernst −89/+47 mV)
  next to Hodgkin & Huxley's measured −72/+55 mV. big-bang: Planck's H₀ everywhere (the Hubble
  tension in a note). stars: white dwarf < 8 M☉, neutron star to 22 M☉, black hole above.
  mrna-vaccines: the immune-system page's flu-in-mice parameters and one fitted dose parameter.
  feedback-control: a 0.5 s engine lag and a 0.2 s-old speed reading added to Åström & Murray's car.
  gravitational-waves: the leading-order chirp fit gives about 36 suns against the published 30.
  transistors-chipmaking: three of Rupp's unnamed points named by year and count.

## Historical build order

The first 100 topics were complete by 2026-10-15. All 100 additions in the
[proposal](TOPICS-PROPOSAL.md) followed by v1.3.0. See the [time log](TIMELOG.md) for estimates.

### How the first wave was chosen

1. A topic is ready to build once all its prerequisites are built (catalogue rule).
2. **Wave 1: one topic per category first**, preferring topics with no prerequisites and no
   `Needs` (external data), so each category gets a first page and the shared components appear
   early. Within that, prefer topics that introduce a new interaction kind (`manipulate`,
   `simulate`, `step`, `build`, `explore`) — the first topic of each kind builds the shared
   components that later topics reuse.
3. After wave 1, build whatever has become ready, favouring topics that unlock many others.
4. A topic with a `Needs` field cannot start until the data source is chosen and documented;
   if it is not available, ask the user (catalogue rule: never invent data).

### Wave 1 — one topic per category

| Category                | Topic                  | Kind       | Level | Why this one                                                            | State |
| ----------------------- | ---------------------- | ---------- | ----- | ----------------------------------------------------------------------- | ----- |
| Biology                 | `photosynthesis`       | simulate   | 1     | Already built — the quality reference                                   | done  |
| Body & Medicine         | `epidemics`            | simulate   | 1     | No prerequisites, no data; first agent-based model and live plot        | done  |
| Mathematics             | `unit-circle`          | manipulate | 1     | No prerequisites; first draggable handle + linked graph; unlocks 3      | done  |
| Computing               | `sorting`              | step       | 1     | No prerequisites; first algorithm-stepping topic; unlocks Turing m.     | done  |
| Physics                 | `newtons-laws`         | simulate   | 1     | No prerequisites; unlocks 6 topics in Physics, Space and Energy         | done  |
| Space                   | `sun-earth-moon`       | manipulate | 1     | No prerequisites, no data                                               | done  |
| Information & Networks  | `pagerank`             | build      | 2     | The only topic in the category without prerequisites; first `build`     | done  |
| Artificial Intelligence | `learning-from-data`   | manipulate | 1     | No prerequisites; unlocks gradient descent and reinforcement learning   | done  |
| Earth & Climate         | `atmosphere-weather`   | simulate   | 2     | The only topic in the category with neither prerequisites nor `Needs`   | done  |
| Chemistry & Materials   | `atoms-periodic-table` | build      | 1     | The root of the category; element data from mendeleev (PubChem blocked) | done  |
| Energy & Machines       | `bridges-structures`   | build      | 1     | Every topic here has a prerequisite; this one needs only Newton         | done  |

Batch 2 also took `electric-circuits` (unlocks 4) and `binary` (unlocks 7), per rule 3.

Batch 3 took `graph-search` and `chaos-fractals` (the first `explore` topic). Other candidates:
`ecosystems`, `electric-circuits` (unlocks 4 topics),
`binary` (unlocks 7 topics in Computing and Networks).
