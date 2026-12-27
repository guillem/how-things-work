# Status

Last updated 2026-12-27. **[v1.3.16](https://github.com/guillem/how-things-work/actions/runs/52158776484)
is live.** The next suggested work is in the
[backlog](BACKLOG.md#recommended-order). Open the [dashboard](full-picture.html) for an overview.

## Current development

**Published on GitHub Pages.** The [catalogue](https://guillem.github.io/how-things-work/)
has **215 explainers, 2,047 steps and 38 AI topics**. The
[language-model path](https://guillem.github.io/how-things-work/?path=language-models)
has 31 stops and 247 steps in eight chapters, an estimated 8 h 5 min.
All 22 earlier lessons keep their relative order and progress keys.

### Comparing sentences in Embeddings · v1.3.16

The four example buttons in [Compare two sentences](https://guillem.github.io/how-things-work/embeddings/?route=essentials#sentences)
now use their two visible lines as their accessible names. This removes
the extra separator flagged in v1.3.15. Chrome found each button by
its visible text in Essentials and the full lesson. A click, Enter and
Space each loaded both fields correctly. Tab and Shift+Tab reached all
four pairs in order. Chrome exposed the selected pair as pressed.
The phone menu gave the same angles and cosine scores as the desktop
buttons. Desktop screenshots matched v1.3.15 in both readings.

- All 153 selected browser tests passed on GitHub Pages, including the
  [sentence pair test](../e2e/embeddings.e2e.ts). All 100 step links opened
  the expected title and diagram in new tabs. Automated accessibility scans
  of all 100 Essentials steps at 1,366 and 320 px found no violations.
- Mouse, keyboard and emulated touch walkthroughs each covered all 22
  lessons, 54 choices across 24 predictions, 15 exercises and four help
  desk cases. Each exercise gave feedback on an unsuccessful attempt,
  cleared it on an edit and accepted a solution. All 39 feedback messages
  stayed visible on short phone screens in both orientations.
- Each walkthrough kept 22 of 22 completions after reload. A returning
  v1.3.15 test reader kept eight bookmarks, three completions and dark
  mode. With browser storage blocked, all 21 shortened lessons switched
  to the full explanation and back at the same step.

### Practising in Essentials · v1.3.15

[Essentials](https://guillem.github.io/how-things-work/?path=language-models&route=essentials)
still has 22 lessons and 100 steps. The other readings, optional
lessons, URL fragments and separate bookmarks remain available.

- A fresh two-neuron example keeps one dot through the forward pass,
  backward pass and update. The [training replay](DATA-SOURCES.md#two-speakers-one-training-run)
  separates the first practice batch from the held-out passage. The help
  desk asks whether the reader supplied any evidence for “training” mode.
- The shorter readings introduce the prompt, keep a chosen line across
  reading changes, start with “The animal”, explain the revision and the
  cost of rounding, identify the cache question and follow the selected
  number of slots through the agent loop.
- The 24 predictions have stable answer orders. The 18 two-choice questions
  split 9 and 9. Each position is correct twice in the six three-choice
  questions. The four closing cases remain separate.
- [Fifteen optional exercises](AI-WALKTHROUGH.md#choose-a-route) check
  the current experiment, including overfitting, cache space, a saved
  fine-tuning checkpoint and a calculator repair. Editing a control clears
  the verdict. Nothing new is stored between visits.

#### Live practice checks

- Chrome Stable 159.0.8154.113 followed all 100 steps by mouse at 1,366 px,
  keyboard at 390 px and touch emulation at 320 px. Each walkthrough tried
  all 54 prediction choices, checked the explanation and reset each incorrect
  answer. We tried all 16 help desk choices, opened all 22 comparisons and
  all 99 **Go deeper** panels, then reloaded with 22 of 22 lessons complete.
- At each width we opened all 15 hints, tried an unsuccessful answer and
  solved each exercise with the lesson controls. Changing the experiment
  cleared the earlier verdict. All 15 also passed with normal motion.
  At 375 × 667 and 568 × 320, each of the 39 feedback messages stayed
  visible after a tap near the bottom of the screen.
- A v1.3.14 test reader retained eight bookmarks, three completions and
  dark mode on desktop and phone. We resumed all five unfinished readings,
  including both versions of gradient descent. The nine optional lessons
  and four help desk evidence links worked. With browser storage blocked,
  all 22 comparisons opened at 768 px and all 21 shortened lessons switched
  to the full explanation and back at the same step.
- All 152 selected path and lesson tests passed against GitHub Pages,
  including the [19 Essentials tests](../e2e/essentials.e2e.ts).
- An automated accessibility scan of all 100 steps at 1,366 and 320 px
  flagged four desktop sentence pairs in [Embeddings](https://guillem.github.io/how-things-work/embeddings/?route=essentials#sentences).
  Their accessible names inserted a separator between the visible lines.
  Each pair loaded both fields by mouse, Enter and Space.

The [next reader check](BACKLOG.md#beginner-readings) still needs a first-time
learner. Browser tests can check the interactions and the evidence shown.

### Following one example through Essentials · v1.3.14

[Essentials](https://guillem.github.io/how-things-work/?path=language-models&route=essentials)
keeps 22 lessons and 100 steps. Each lesson asks **What changed, and what
stayed fixed?** The reader can check their answer without leaving the step.
The full lessons and their bookmarks remain available.

- Use the rows in the opening diagram by touch, mouse or keyboard. Follow
  the fitted line onto a map, raise the map by the loss and watch the same
  line change as the point moves downhill.
- Follow GPT-2’s “␣animal” from ID 5044 to an attention share. Switching
  from “it” to “was” carries the chosen word into the next explanation.
  The tiny model’s surprise step opens at “BAPTI → S” in the Shakespeare line.
- Start with the downloaded Q4_0 file, compare one weight on the practice
  ruler and in the file, then distinguish filled and reserved slots before
  predicting memory use. Both terminal tools have setup checks before use.
- Reveal the tuned answer and compare the demo with test 15. In the search
  exercise, a new question retrieves fresh passages before the reader
  builds the prompt. Unreadable JSON leaves the later checks ungraded.

#### Live Essentials checks

- Chrome Stable 159.0.8154.113 followed all 100 steps by mouse at 1,366 px,
  keyboard at 390 px and touch emulation at 320 px. At each width we
  opened all 22 comparisons and all 99 **Go deeper** panels, tried all
  50 answers across 24 predictions and all 16 choices across the four
  help desk cases. A reload restored 22 completed lessons.
- A v1.3.13 test reader retained all eight bookmarks, three completions
  and dark mode. We resumed all five unfinished readings, including the
  separate short and full versions of gradient descent. The nine optional
  lessons and four help desk evidence links opened their intended steps.
  At 768 px with browser storage blocked, we opened all 22 comparisons
  from direct links and switched all 21 shortened lessons to full and back.
- All 21 map heights kept the same line and loss. Both Shakespeare lessons
  agreed at all 11 checkpoints for all three gaps. The two quantization views
  agreed on all 64 weights with the practice ruler set to 2, 4 and 8 bits.
  The actual Q4_0 values matched the recorded bytes in every case.
- The [tuned replies](https://guillem.github.io/how-things-work/fine-tuning/?route=essentials#before)
  matched the demo and all 15 held-out recordings. They used the right
  format 15 times and picked the right lesson nine times. All four
  shortlist sizes preserved the reader’s first search while a
  [new question](https://guillem.github.io/how-things-work/retrieval-augmented-generation/?route=essentials#context)
  retrieved M1 and M2.
- All 143 selected browser tests passed on the live site, including the
  [ten new Essentials checks](../e2e/essentials.e2e.ts). The first run sent
  keys to a disabled slider before the Shakespeare lesson loaded. The test
  now checks that the slider is enabled and shows the initial line break
  before pressing the keys. The live build stayed the same.
  Automated accessibility checks on 14 screens at three widths reported no
  violations. The [first-time reader study](BACKLOG.md#beginner-readings) remains open.

### Guided readings for the AI path · v1.3.13

- The [six routes](AI-WALKTHROUGH.md#choose-a-route) reuse the 31 lessons.
  [Essentials](https://guillem.github.io/how-things-work/?path=language-models&route=essentials)
  selects 100 steps across 22 stops. The full path retains its 247 steps
  and original links. Shortened lessons have
  separate bookmarks. Whole lessons share catalogue progress.
- The [model map](../src/lib/ai-path/ModelMap.svelte) follows the introductory
  SmolLM2 conversation. Each lesson highlights a part of that diagram. The
  [Shakespeare experiment](https://guillem.github.io/how-things-work/ngram-text-models/?route=essentials#limits)
  connects counting, loss and training with three gaps and [11 saved checkpoints](DATA-SOURCES.md#one-line-two-predictors).
- Every lesson invites at least one prediction. The last lesson asks the
  reader to choose among prompting, fine-tuning, retrieval and a tool for
  [four help desk questions](https://guillem.github.io/how-things-work/agent-harnesses/?route=assistant#trace).
  All activities are optional. The [first-time reader study](BACKLOG.md#beginner-readings)
  remains open.

#### Live route checks

- **Navigation and progress.** Chrome Stable 159.0.8154.113 followed every
  route by mouse at 1,366 px, touch emulation at 320 px and keyboard at
  390 px. Each walkthrough covered 470 step visits across the six routes,
  counting shared lessons each time. Every route kept its completions after
  a reload. A v1.3.12 test profile kept four bookmarks, two completions and
  dark mode on desktop and phone layouts. The short and full versions of
  gradient descent resumed at separate steps.
- **Exercises.** All 68 choices across 33 predictions gave the expected
  feedback. We tried every answer to the four help desk cases, followed the
  evidence links and checked the calculator and model replies at 1,024,
  4,096 and 8,192 slots. The two Shakespeare lessons agreed with the
  recording on the character, probability and penalty in all 99 checks
  (three gaps, 11 checkpoints, three widths).
- **Reading depth and layout.** Opening and closing **Go deeper** at all
  62 shortened explanations preserved the control settings. All nine
  optional lessons and all three QLoRA shortcuts were reachable.
  We tried the five parts of the model map at six widths, including a session
  with browser storage blocked. On desktop and phone layouts, 18 sample
  animations played, paused and resumed. The word map responded to zoom,
  pan and reset. The 24 automated accessibility scans reported no violations.
- **Release checks.** Fresh formatting, lint, types, 15 workflow tests,
  2,351 model tests and 4,190 browser tests passed before deployment.
  All 22 live tests passed across the [route and exercise checks](../e2e/ai-reading.e2e.ts),
  [path navigation](../e2e/paths.e2e.ts) and [opening chat](../e2e/how-chatbots-answer.e2e.ts).
  A separate 320 px walkthrough visited all 2,047 steps on the site and
  checked 888 links to related lessons and 602 links in lesson text and notes.

### A first conversation and a practical AI path · v1.3.12

- Start with [a nine-minute conversation](https://guillem.github.io/how-things-work/how-chatbots-answer/).
  Try the same follow-up with and without the earlier exchange. The four
  links at the end lead to learning from examples, downloading a model,
  writing a prompt or comparing replies before and after training.
- **[Teaching a task](https://guillem.github.io/how-things-work/prompting-and-evaluation/)** takes
  about 54 minutes. Compare [actual fine-tuning results](https://guillem.github.io/how-things-work/fine-tuning/#test),
  [switch off an adapter](https://guillem.github.io/how-things-work/lora-adapters/#switch) and
  [inspect QLoRA memory use](https://guillem.github.io/how-things-work/qlora/#peak).
- **[Building an assistant](https://guillem.github.io/how-things-work/retrieval-augmented-generation/)**
  takes about 57 minutes. Try [a valid but misleading reply](https://guillem.github.io/how-things-work/structured-output/#repair),
  [a calculator request](https://guillem.github.io/how-things-work/tool-calling/#check) and
  [three agent harnesses](https://guillem.github.io/how-things-work/agent-harnesses/).
  Follow the [reader exercises](AI-WALKTHROUGH.md#what-did-the-model-learn)
  or inspect the [recordings and methods](DATA-SOURCES.md#from-the-first-conversation-to-a-fair-test).

#### Live checks

- **All nine new lessons.** The 42 live browser tests passed. In Chrome Stable
  at 320 and 1,280 px, each of the 61 new steps opened from a direct link,
  played, paused and resumed. We tried all 92 controls at both sizes, including
  every option, both switch positions and both ends of each slider. The prompt
  baseline, the 80 training chats and the harness recording all downloaded
  with the expected contents. The 244 automated accessibility scans across
  both themes and widths reported no violations.
- **Navigation and progress.** Starting at the first chat, we followed all 247
  steps and all 30 links between lessons by touch in phone emulation and by
  mouse on desktop. Both runs kept all 31 completions after reload. A saved
  v1.3.11 profile retained its 21 completions, dark theme and bookmark at
  [the decode loop](https://guillem.github.io/how-things-work/local-inference/#decode).
  The introduction’s four shortcuts also worked by keyboard. At both widths,
  all eight chapter buttons put the heading below the site header. We found
  the new lessons with 22 title and keyword searches and resumed each lesson
  at its saved step from the results.
- **Recorded examples.** Across four widths, 1,332 checks of questions, replies
  and token counts matched the recordings. That includes all 15 held-out
  questions before and after fine-tuning. The three harnesses passed 2,922
  comparisons across 768 states at six widths. We also checked all 61 target
  tokens in the five training examples, all 35 generation steps in the JSON
  trace and all 20 combinations of a lesson ID and a quotation.
- **Release checks.** Fresh formatting, lint and type checks passed, along
  with 15 workflow tests, 2,349 model tests and 4,181 browser tests on the
  production build. A separate keyboard walkthrough covered all 247 live
  path steps. The phone walkthrough checked all 2,047 steps across the
  site, 888 related links and 598 links in lesson text and notes.

#### Agent harnesses · stop 31

- **[One job, three harnesses](AI-WALKTHROUGH.md#which-file-works).** The new
  16-minute lesson asks Qwen to fix a file and calculate a KV-cache budget.
  Compare full responses in chat, with a calculator and with a file editor
  and tests. Approve an edit, test your own fix, spot a repeated proposal
  and choose what a fresh reviewer sees. The preceding lesson links to the
  comparison from its agent loop.
- **[Evidence](DATA-SOURCES.md#agent-harnesses).** Two complete recordings
  matched. At 4,096 slots the coding run reported 90 MiB while its file
  returned 92.16 MiB. At 8,192 it fixed both factors and passed all three
  tests. Chrome downloaded the original data at four widths. We rebuilt
  the 29 calls from that export and checked every token count with the
  original tokenizer. The site includes no model weights.
- **Reading path.** A continuous walk on a phone and laptop opened all
  247 steps, followed all 30 lesson links and kept 31 completions after
  reload. Returning readers from the 22-stop version kept their theme,
  bookmark and completed lessons. We checked the headers of all 31
  lessons at ten widths.
- **Lesson checks.** All eight steps played, paused and resumed from
  direct links on phone and laptop. We reviewed both themes, motion
  and still frames. In Chrome Stable, 2,922 comparisons across 768
  states at six widths matched the examples and test calculations.
  The automated accessibility scan covered 44 combinations of screen
  width, theme and page state. We followed the keyboard controls in
  both directions at eight sizes. Five searches found the lesson and its
  card resumed a saved step on phone and laptop.
- **Validation.** At `62bd6f5b`, `make changed BASE=d9105d84` passed the
  full local checks for the catalogue change, with no type errors or
  warnings, 2,349 model tests and 4,181 production browser tests. All
  15 workflow tests passed separately. After adding a check of the
  downloaded JSON against the complete recording, `make changed`
  passed all four affected browser tests and the static checks.

#### The first 30 stops · through `d9105d84`

- **Where to start.** The nine-minute introduction uses real replies to
  “And France?” with and without the earlier conversation about Japan. It
  connects prediction, training, inference and context, then offers routes for
  understanding, running or adapting a model. Each chapter opens with a question.
- **Chapter 7 · Teaching a task.** Compare prompts, replay a training run
  with 80 examples, inspect a LoRA adapter and check the measured training
  memory of a four-bit variant. Try the [short exercise](AI-WALKTHROUGH.md#what-did-the-model-learn).
  Toggle five examples for the original model while keeping the tuned model’s
  input fixed. The lessons offer the original baseline and all 80 training
  chats for download. The [optional MLX exercise](../scripts/data/local-assistant/README.md#try-your-own-question)
  also accepts a new question. For both configurations, it reproduced the
  original and selected responses on the demo and all 15 test questions.
- **Chapter 8 · Building an assistant.** Retrieve and rerank eight passages,
  inspect a false citation that passes a JSON check, then run the existing
  KV-cache calculator. When the slot count was missing, Qwen asked for 135.
  The app rejects the request. The error message and repeat loop are labelled simulations.
- **Evidence.** We fixed the [questions and protocol](../scripts/data/local-assistant/README.md)
  before training. On 15 reserved questions, SmolLM2 chose the correct lesson
  0 times with just the instruction, 3 with five examples, 9 after supervised
  LoRA training and 11 after training a separate adapter on four-bit projections.
  Both tuned runs produced 15 well-formatted replies. These are small teaching
  examples. The [data notes](DATA-SOURCES.md#from-the-first-conversation-to-a-fair-test)
  include the exact recordings, scoring rules and limitations. Model files,
  checkpoints and caches stayed on the external volume.
- **Returning readers.** A synthetic profile from the 22-stop version kept
  its theme and 21 completions on phone and desktop. It reopened the saved
  decode step. The path then suggested prompting, returned to the new
  introduction at the end and retained all 30 completions on reload.
- **Local checks.** All 53 new steps were reviewed in both themes and reduced
  motion. Every new step opened from a direct link and
  changed with playback, held still on pause and resumed. Automated
  accessibility checks covered 216 combinations of page, theme and width.
  All 1,332 comparisons of displayed text against recorded replies matched
  across four widths. We opened and closed the notes at eight widths.
  We checked all 61 token losses in the five practice examples, all 35
  constrained choices and all 20 lesson and quotation pairs on a phone
  and a laptop. The full suite caught two missed clicks in the existing
  gradient descent and transformer lessons. The path strip now sits beside
  the title on wide screens. All 30 path headers and neighbour links passed
  at ten widths. At `45bdf4ae` the full local run passed formatting,
  lint, types, 2,343 model tests and 4,166 production browser tests.
  All 15 workflow tests passed separately.
- **From prediction to practice.** The next lesson after the introduction
  now keeps axes and keys on the phone charts. It explains how using
  held-back examples to choose a model turns them into a validation set,
  then links to the real training run. After this change, `make changed`
  passed 16 model tests and 28 affected browser tests. We checked 255
  chart states at five widths and 32 more accessibility cases. A continuous
  walk on phone and laptop opened all 239 steps, followed all 29 lesson
  links and kept the completed path on reload. All four links from the
  introduction also worked with the keyboard.

### KV caches, looping and quantization · v1.3.11

- **Finding the lessons.** A search for [K-V caches](https://guillem.github.io/how-things-work/?q=k-v+caches)
  finds the language-model cache. A search for [looping](https://guillem.github.io/how-things-work/?q=looping)
  leads to GPT-2 repeating a phrase. The [decode loop](https://guillem.github.io/how-things-work/local-inference/#decode)
  shows how the newest prediction gains a cache entry when the model processes
  it on the next pass. Follow a [four-bit weight](https://guillem.github.io/how-things-work/weight-quantization/#cost)
  to the separate memory cost of keys and values.
- **Live checks.** All 29 path and lesson tests passed. Chrome Stable checked
  11 search terms, seven new links and six states of the diagram on phone and desktop.
  The [three experiments](AI-WALKTHROUGH.md) reproduced the local results in 44
  cases across two widths. All 36 steps opened directly, played and paused.
  All 144 automated accessibility scans passed. The two chapter shortcuts landed
  below the site header at 320, 390, 768 and 1,280 px.
- **Returning readers.** A phone profile from v1.3.10 reopened the decode loop
  in dark mode with 21 of 22 lessons complete. Finishing the lesson and reloading
  the page preserved all 22 completions.
- **Coverage.** The release passed fresh formatting, lint, type checks, 15 workflow
  tests, 2,312 model tests and 4,074 production browser tests. The live desktop
  walkthrough covered all 186 path steps. The phone walkthrough covered all
  1,986 steps, 844 related links and 551 links in lesson text and notes.
  Chrome checked 264 control changes across the two widths. All 32 commands
  matched the tested offline examples.

### From Hugging Face to a local reply · v1.3.10

- **[Files from Hugging Face](https://guillem.github.io/how-things-work/model-downloads/)**
  takes about 34 minutes. The download lesson includes optional terminal commands.
  Follow a SmolLM2 query weight through [two files](https://guillem.github.io/how-things-work/model-files/)
  and [unpack the corresponding byte](https://guillem.github.io/how-things-work/weight-quantization/).
- **[Running locally](https://guillem.github.io/how-things-work/local-model-memory/)**
  takes another 34 minutes. Try separate RAM and VRAM or a shared pool with
  SmolLM2 and Qwen2.5. Inspect real prompt IDs and the cost of history in
  [chat templates](https://guillem.github.io/how-things-work/chat-templates/).
  [Replay the two replies](https://guillem.github.io/how-things-work/local-inference/#stop).
  Change the question and output cap to update the copyable offline command.
- **Evidence.** The [data notes](DATA-SOURCES.md#local-language-models--2026-12-26)
  give revisions, source links, verification scripts and examples. We checked
  both 272-tensor directories, the byte samples, 58 layer sizes, the logged
  FP16 cache and the token traces. All 32 combinations of question and cap,
  plus four cases of prefix reuse, matched the local engine. The site uses
  small samples and needs no model download or inference service.
- **Local layout checks.** Chrome Stable 159.0.8154.113 visited all 36 steps at
  320, 390, 640, 641, 768, 960, 1,024 and 1,280 px, including expanded notes.
  No clipped controls, horizontal overflow or off-site requests were observed.
  Reviewed both themes, moving and reduced-motion scenes, and the dashboard.
- **Returning readers.** A Chrome test profile on the public v1.3.9 site completed
  all 16 lessons and selected dark mode. On v1.3.10 it kept the theme and showed
  16 of 22 complete. The download lesson reopened at the saved preview step.
  All 22 completions persisted on reload.
- **Live interactions.** All 27 path and lesson tests passed on GitHub Pages.
  Chrome Stable opened each of the 36 step links in a fresh document and checked
  movement, pause and resume. At 320 and 1,280 px, 264 changes of options,
  switches and sliders passed the layout checks. All 12 new related links resolved.
  All 32 commands shown on the live page matched the tested terminal examples.
- **Walkthroughs.** Chrome Stable checked all 186 steps of the path at 1,280 px
  and every step of all 206 lessons at 320 px. The phone run covered 844 links
  between related topics and 542 links in text and notes. All 1,780 taps on
  Next kept the diagram below the header and inside the viewport. The six new
  lessons had no violations in 144 automated axe scans across both widths and
  both themes. The [three experiments](AI-WALKTHROUGH.md) use the same controls
  and numbers checked on the live site at 390 and 1,280 px.
- **Release checks.** Fresh formatting, lint and type checks passed, together
  with 15 workflow tests, 2,312 model tests and 4,072 browser tests on the
  production build.

The [backlog](BACKLOG.md#from-a-download-to-a-local-reply) suggests a first-time
reader exercise. The [follow-up in v1.3.12](BACKLOG.md#what-to-do-with-a-local-model)
covers fine-tuning, retrieval and tools. **A day outdoors** remains the proposed
beginner path.

### Phone scrolling · v1.3.9

- **Late downloads.** In the [text model lesson](https://guillem.github.io/how-things-work/ngram-text-models/#write),
  tapping Next could show the new drawing and then scroll it off screen as the
  Shakespeare sample arrived. At widths up to 640 px, Chrome now leaves the drawing
  in place while the playback controls have focus. A regression test holds back the
  download and checks the entire drawing is visible before and after the text arrives.
- **Release checks.** Fresh formatting, lint and type checks passed, together with
  15 workflow, 2,289 model and 4,002 production browser tests.
- **Returning readers.** A test profile kept its search, dark theme and saved step
  across the upgrade from v1.3.8. The next step marked the lesson complete. All 30
  navigation trials on the live site kept the drawing in view at 320 and 390 px.
- **Walkthroughs.** Chrome Stable 159.0.8154.113 visited all 1,950 steps twice on
  GitHub Pages, using touch emulation at 320 px in dark mode and the keyboard at
  1,280 px in light mode. The full drawing stayed visible below the header after
  all 1,750 taps on Next. Both runs verified 820 related-topic links and 464 internal
  links in the lesson text, including 250 to specific steps.
- **Search shortcut.** The first live test run stopped when it pressed `/` while
  the search field was still disabled. With JavaScript delayed, the catalogue
  finished loading before search was ready. The shortcut worked once enabled in all
  five trials. The [test change](https://github.com/guillem/how-things-work/commit/d75cd0220732ac225275fabf5741d3bce49e6675)
  checks that the field is enabled before pressing `/` and keeps the focus, filter
  and history checks. All 15 local catalogue tests passed.
- **Live interactions.** The same 186 tests across 37 files passed on the rerun.
  This included starting and stopping training in two lessons, sampling points
  in the diffusion lesson and returning home from two missing URLs. The updated
  diagrams passed 113 layout and control checks at widths from 320 to 1,280 px.
  The tokenization comparison passed 12 chart checks. A long emoji example fit
  from the first frame in all 26 reduced-motion trials.
- **Accessibility.** Of 68 axe scans, 64 reported no issues. The same two buttons
  in [Compare answers](https://guillem.github.io/how-things-work/rlhf-alignment/#compare)
  triggered a serious label warning at both widths in both themes. Chrome exposed
  the action and number as the name and the full answer as the description.
  Enter and Space worked. The [voice checks](BACKLOG.md#recommended-order) remain open.

### Live review · v1.3.8

- **Phone diagrams.** Across ten lessons the drawings now keep their charts, short
  labels or previews when full captions move below them. The restored bars show
  stopping distances, heat flows and cache costs. The language-model comparison
  marks the first token where each run differs from greedy decoding.
- **Heat pumps.** The final chart and its readouts agree to two decimal places. The
  [worked example](https://guillem.github.io/how-things-work/heat-pumps-refrigeration/#efficiency) shows how the model
  can deliver 19.14 units of heat for one unit of work when the reference reads 18.63.
  Some of the heat leaves the liquid below the condensing temperature.
- **Release checks.** Fresh formatting, lint and type checks passed, together with
  15 workflow, 2,289 model and 4,001 production browser tests. The release archive
  contained 202 HTML files and 125 stylesheets. All 6,267 references checked in
  those files resolved, and all 201 public pages were in the sitemap.
- **Live interactions.** All 182 selected tests passed on GitHub Pages. An isolated
  Chrome profile reopened the v1.3.7 search and continued from the saved language
  comparison in dark mode on v1.3.8. The next step marked the lesson complete.
  The updated drawings passed 113 layout and control checks at 320, 390, 640, 641 and
  1,280 px. The emoji preview stayed inside the stage across 26 reduced-motion trials.
- **Walkthroughs.** Chrome Stable 159.0.8154.113 visited all 1,950 steps with the
  keyboard at 1,280 px and again using touch emulation at 320 px. Both runs found all
  820 related-topic links and 464 internal links in the lesson text, including 250
  links to individual steps. Checking the viewport immediately after a tap caught
  the scroll jump fixed in v1.3.9. A screenshot clipped to the stage can scroll it
  into view first.
- **Accessibility.** Checked 17 updated steps at 320 and 1,280 px in light and dark
  themes. Of 68 axe scans, 64 reported no issues. The four remaining scans flagged
  both answer cards in `rlhf-alignment/#compare`. Chrome exposed the action and
  answer number in the name and the full answer in the description. Enter and Space
  worked at both widths. The [backlog](BACKLOG.md#recommended-order) retains the
  hands-on VoiceOver and Voice Control check.
- **External links.** The 56 citation links in the lessons point to 51 destinations.
  Of these, 43 responded directly and six requested verification. Zenodo timed out
  or denied automated access, though the DOI was registered. The NIST report was
  intermittently unavailable. Its [catalogue entry](DATA-SOURCES.md#touch-and-dissolving)
  identifies the same PDF.

### Live review · v1.3.7

- The tokenization comparison keeps all eleven bars visible on phones, with each
  translation below the drawing. Long emoji examples fit from the first frame when
  reduced motion is on. The release passed 15 workflow, 2,288 model and 3,989 browser
  tests. Both live walkthroughs reached every step and 133 interaction tests passed.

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
  identical lists. The [language-model path](PATHS.md) had 16 stops in that release.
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

- The [v1.3.16 release](https://github.com/guillem/how-things-work/actions/runs/52158776484)
  deployed build `1798399222638` from `ebc7de3c` on 2026-12-27. Fresh formatting,
  lint, types, 15 workflow tests, 2,351 model tests and 4,210 browser tests
  passed before deployment. The [live smoke test](https://github.com/guillem/how-things-work/actions/runs/52158776484/job/161288784363)
  verified the home page, all 215 topics and 491 assets. The release archive
  matched GitHub’s SHA-256 digest. Its 7,694 internal references resolved
  and the sitemap listed all 216 pages. All 1,776 public files matched
  the tested build byte for byte without retries.
- The [v1.3.15 release](https://github.com/guillem/how-things-work/actions/runs/52156715505)
  deployed build `1798398223044` from `d487cbd0` on 2026-12-27. Fresh formatting,
  lint, types, 15 workflow tests, 2,351 model tests and 4,209 browser tests
  passed before deployment. The [live smoke test](https://github.com/guillem/how-things-work/actions/runs/52156715505/job/161282171976)
  verified the home page, all 215 topics and 491 assets. The release archive
  matched GitHub’s SHA-256 digest. Its 7,694 internal references resolved
  and the sitemap listed all 216 pages. A 320 px walkthrough covered all
  2,047 steps. One script for “Teach a machine” returned HTTP 503 once.
  A new Chrome session loaded the lesson and a fresh request confirmed
  the script’s contents. All 1,776 public files matched the tested build.
- The [v1.3.14 release](https://github.com/guillem/how-things-work/actions/runs/52120618634)
  deployed build `1798380638989` from `5fb481a5` on 2026-12-27. Fresh formatting,
  lint, types, 15 workflow tests, 2,351 model tests and 4,200 browser tests
  passed before deployment. The [live smoke test](https://github.com/guillem/how-things-work/actions/runs/52120618634/job/161172078442)
  verified the home page, all 215 topics and 487 assets. All 1,775 public
  files matched the tested archive byte for byte. Its 7,689 internal
  references resolved and the sitemap listed all 216 pages. A separate
  320 px walkthrough visited all 2,047 steps across the catalogue.
- The [v1.3.13 release](https://github.com/guillem/how-things-work/actions/runs/52107319286)
  deployed build `1798373897113` from `095dd30b` on 2026-12-27. The
  [live smoke test](https://github.com/guillem/how-things-work/actions/runs/52107319286/job/161124275574)
  verified the home page, all 215 topics and 487 assets. The release archive
  matched GitHub’s SHA-256 digest. Its 7,480 internal references resolved,
  and the sitemap listed all 216 pages. All 1,772 public files matched the
  tested build byte for byte. Fresh requests for the 28 files Chrome
  revalidated with HTTP 304 returned HTTP 200 and the expected contents.
- The [v1.3.12 release](https://github.com/guillem/how-things-work/actions/runs/52029829536)
  deployed build `1798330362064` from `01473109` on 2026-12-27. The [live smoke test](https://github.com/guillem/how-things-work/actions/runs/52029829536/job/160875544023)
  verified the home page, all 215 topics and 489 assets. The release archive
  matched GitHub’s SHA-256 digest. All 6,809 internal references resolved and
  the sitemap listed all 216 pages. All 1,771 public files matched the
  tested build byte for byte. Fresh requests for the 23 files Chrome
  revalidated with HTTP 304 returned HTTP 200 and the expected contents.
- The [v1.3.11 release](https://github.com/guillem/how-things-work/actions/runs/51956340372)
  deployed build `1798292750799` from `74876515` on 2026-12-26. The [live smoke test](https://github.com/guillem/how-things-work/actions/runs/51956340372/job/160641344359)
  checked the home page, 206 topics and 468 assets. The archive matched GitHub’s
  SHA-256 digest. Its 6,476 internal references resolved, and the sitemap listed
  all 207 pages. All 1,675 public files matched the tested build. This included
  24 cached files that returned HTTP 304. Fresh requests for those files returned
  HTTP 200 and the expected contents.
- The [v1.3.10 release](https://github.com/guillem/how-things-work/actions/runs/51952630635)
  deployed build `1798290763400` from `29562bcd` on 2026-12-26. The [live smoke test](https://github.com/guillem/how-things-work/actions/runs/51952630635/job/160629829861)
  verified the home page, all 206 topics and 468 assets on the first attempt.
  The archive matched GitHub’s SHA-256 digest. All 6,476 internal references in
  the HTML and stylesheets resolved and the sitemap listed all 207 pages.
  The checksums of all 1,675 live files matched the archive. Chrome had already
  received 13 files when the server revalidated them with HTTP 304. Fresh
  requests for those files returned HTTP 200 and the expected contents.
- The [v1.3.9 release](https://github.com/guillem/how-things-work/actions/runs/51918101071)
  deployed build `1798271590976` from `7cd53d48` on 2026-12-26. The [live smoke test](https://github.com/guillem/how-things-work/actions/runs/51918101071/job/160520391433)
  verified the home page, all 200 topics and 455 assets on the first attempt.
  All 1,625 public files matched the SHA-256 checksums of the tested archive.
  The two walkthroughs supplied 1,614 files for comparison. Only the version
  file and ten other files needed separate requests. All 6,267 references in
  the archive's HTML and stylesheets resolved and the sitemap listed all 201 pages.
- The [v1.3.8 release](https://github.com/guillem/how-things-work/actions/runs/51914286504)
  deployed build `1798269397619` from `0c091158` on 2026-12-26. A stylesheet
  returned HTTP 503 on the first smoke test. The [smoke test rerun](https://github.com/guillem/how-things-work/actions/runs/51914286504/job/160510090552)
  verified the home page, all 200 topics and 455 assets without a second deployment.
  An independent SHA-256 comparison matched all 1,625 public files to the tested
  GitHub Pages archive, including the stylesheet. Pages returned HTTP 429 when
  several live checks overlapped. We paused requests and resumed one check at a time.
- The [v1.3.7 release](https://github.com/guillem/how-things-work/actions/runs/51910847650)
  deployed build `1798267422180` from `65018744` on 2026-12-26. The live smoke test
  covered the home page, all 200 topics and 455 assets. All 1,625 live files matched
  the tested build.
- The [v1.3.6 release](https://github.com/guillem/how-things-work/actions/runs/51908154706)
  deployed build `1798265887142` from `82a3427b` on 2026-12-26. The live smoke test
  covered the home page, all 200 topics and 454 assets. The SHA-256 hashes of all
  1,624 live files matched the tested GitHub Pages artifact.
- The [v1.3.5 release](https://github.com/guillem/how-things-work/actions/runs/41719055904)
  deployed the tested build on 2026-11-03. It passed 14 workflow, 2,281 model and 3,920
  browser tests. The release gates for v1.3.3 and v1.3.4 blocked deployment.
- Levels 0–3 contain 39, 49, 64 and 54 topics respectively. “Start here” opens
  `?level=0`. The index stores search, area, level and path choices in the URL.
  Reading progress and the theme preference stay in the reader’s browser.
- [MIT](../LICENSE) covers code and [CC BY 4.0](../LICENSE-CONTENT.md) covers original
  content. Third-party data keep their [own terms](DATA-SOURCES.md).
- Earlier releases include v1.3.2 (audit of topics 156–200), v1.3.1 (fixes),
  v1.3.0 (200 topics), v1.2.5 (194), v1.2.4 (181), v1.2.3 (175), v1.2.2 (170,
  level 0 and the “Start here” link), v1.2.1 (155 and Paths v1), v1.1.2 (154),
  v1.0.0 (100, index search and filters), v0.1.21 (housekeeping and public polish)
  and v0.1.19 (the [external audit](codex-fact-check-complete.md)).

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
