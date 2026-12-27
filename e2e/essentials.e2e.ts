import { expect, test, type Page } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce' });

const next = (page: Page) => page.getByRole('button', { name: 'Next step', exact: true }).click();
const readouts = (page: Page) => page.getByRole('group', { name: 'Readouts', exact: true });
const question = 'What changed, and what stayed fixed?';
const exercise = (page: Page) => page.getByRole('group', { name: 'Your turn' });
async function checkWork(page: Page, feedback: RegExp) {
	const task = exercise(page);
	const check = task.getByRole('button', { name: 'Check my work' });
	await check.press('Enter');
	await expect(task).toContainText(feedback);
	await expect(check).toBeFocused();
	await expect(task.locator('.feedback')).toBeInViewport({ ratio: 1 });
}

test('the large goal rows and the route link agree for touch and keyboard users', async ({
	page
}) => {
	await page.goto('./how-chatbots-answer/?route=essentials#map');
	const run = page.getByRole('button', { name: 'Run it Load a model file', exact: true });
	await run.tap();
	await expect(page.getByRole('radio', { name: 'Run it' })).toBeChecked();
	await expect(readouts(page)).toContainText('Hugging Face');
	await expect(page.getByRole('link', { name: 'Continue Essentials' })).toHaveAttribute(
		'href',
		/learning-from-data\/\?route=essentials$/
	);
	await expect(
		page.getByRole('link', { name: /Run it locally.*Downloading a model/ })
	).toHaveAttribute('href', /model-downloads\/\?route=run$/);
	await page
		.getByRole('button', { name: 'Change replies Compare prompts', exact: true })
		.press('Enter');
	await expect(run).toHaveAttribute('aria-pressed', 'false');
	await expect(
		page.getByRole('link', { name: /Change replies.*Prompting and evaluation/ })
	).toHaveAttribute('href', /prompting-and-evaluation\/\?route=change$/);
	await page
		.getByRole('button', { name: 'Understand it Learn from examples', exact: true })
		.press('Space');
	await page.getByRole('link', { name: /Essentials.*How machines learn/ }).tap();
	await expect(page).toHaveURL(/learning-from-data\/\?route=essentials$/);
});

test('one end marker, two stopping rules and a hint that never gates the next step', async ({
	page
}) => {
	await page.goto('./how-chatbots-answer/?route=essentials#loop');
	const hint = exercise(page).getByRole('button', { name: 'Show hint' });
	// A tap near the bottom of the screen must bring the new text into view.
	await hint.evaluate((button) => button.scrollIntoView({ block: 'end' }));
	await hint.tap();
	await expect(exercise(page)).toContainText('last two choices');
	await expect(exercise(page).getByText(/Watch the last two choices/)).toBeInViewport({ ratio: 1 });
	const turn = page.getByRole('slider', { name: 'Pieces chosen' });
	await turn.press('End');
	await turn.press('ArrowLeft');
	await checkWork(page, /Try again.*punctuation/);
	await turn.press('End');
	await checkWork(page, /Goal met\. Choice 8 is the end marker/);
	await next(page);
	await expect(exercise(page)).toHaveCount(0);
	await expect(page.locator('.step > .body')).toContainText('everything the app sends');
	await page.goto('./local-inference/?route=essentials#stop');
	await expect(exercise(page)).toBeVisible();
	await page.getByRole('radio', { name: 'Japan' }).click();
	await checkWork(page, /Try again.*allowance/);
	const limit = page.getByRole('slider', { name: 'Maximum new tokens' });
	await limit.press('Home');
	for (let i = 0; i < 6; i++) await limit.press('ArrowRight');
	await checkWork(page, /Try again.*ran out/);
	await limit.press('ArrowRight');
	await expect(readouts(page)).toContainText(/Stop reason\s*End marker/);
	await checkWork(page, /Goal met.*eight/);
});

test('a more flexible curve can improve training and make new predictions worse', async ({
	page
}) => {
	await page.goto('./learning-from-data/?route=essentials#test');
	await checkWork(page, /Try again.*0\.104.*0\.047/);
	await page.getByRole('slider', { name: /Flexibility/ }).press('End');
	await expect(readouts(page)).toContainText(/Training error\s*0\.0011.*Test error\s*22\.4/s);
	await checkWork(page, /Goal met.*0\.0011.*22\.4.*overfitting/);
	await page.getByRole('button', { name: 'New examples' }).tap();
	await expect(exercise(page)).not.toContainText('Goal met.');
	await checkWork(page, /Goal met.*0\.093.*0\.0075.*0\.050.*0\.401/);
});

test('raising the map keeps the chosen line, its measurements and its loss', async ({ page }) => {
	await page.goto('./gradient-descent/?route=essentials#settings');
	const values = readouts(page);
	await expect(values).toContainText('3.35');
	await page.getByLabel('Starting point on the map').press('Shift+ArrowRight');
	await expect(values).toContainText('3.04');
	await next(page);
	const lift = page.getByRole('slider', { name: 'Raise the map' });
	await lift.press('Home');
	await expect(page.locator('.stage')).toContainText('Flat map');
	await expect(values).toContainText('colour shows loss');
	await expect(values).toContainText('Tilt −1.17 · Shift 1.5');
	await lift.press('End');
	await expect(page.locator('.stage')).toContainText('Higher means more error');
	await expect(values).toContainText('Higher means more error');
	await expect(values).toContainText('3.04');
	await page.getByText(question, { exact: true }).click();
	await expect(page.getByText('Stayed fixed', { exact: true })).toBeVisible();
	await lift.press('Home');
	await page.getByText('Go deeper', { exact: true }).click();
	await expect(values).toContainText('3.04');
	await expect(page.locator('.step')).toContainText('partial derivatives');
	await page.getByRole('link', { name: 'Full lesson at this step' }).click();
	await expect(page).toHaveURL(/gradient-descent\/#gradient$/);
	await expect(page.getByText(question, { exact: true })).toHaveCount(0);
	await expect(values).toContainText('3.04');
	await expect(lift).toHaveValue('0');
	await expect(exercise(page)).toHaveCount(0);
	await page.getByRole('link', { name: 'Read this step in Essentials' }).click();
	await expect(page).toHaveURL(/gradient-descent\/\?route=essentials#gradient$/);
	await expect(values).toContainText('Tilt −1.17 · Shift 1.5');
	await expect(lift).toHaveValue('0');
	await checkWork(page, /Try again.*3\.04/);
	const point = page.getByLabel('Starting point on the map');
	for (let i = 0; i < 4; i++) await point.press('Shift+ArrowDown');
	for (let i = 0; i < 3; i++) await point.press('Shift+ArrowRight');
	await checkWork(page, /Goal met.*21 measurements/);
});

test('the animal has an ID, a share of the mix and a separate next-token prediction', async ({
	page
}) => {
	await page.goto('./language-models/?route=essentials#tokens');
	const text = page.getByRole('textbox', { name: 'Text to tokenize' });
	await expect(text).toHaveValue('The animal');
	await expect(page.locator('.stage')).toContainText('5044');
	await text.fill(' animal');
	await checkWork(page, /Try again.*space/);
	await text.fill('animal');
	await expect(page.locator('.stage')).toContainText('41607');
	await checkWork(page, /Goal met.*41607/);
	await page.getByText('Go deeper', { exact: true }).click();
	await expect(text).toHaveValue('animal');
	await page.getByRole('combobox', { name: 'Example text' }).selectOption({ label: 'The animal' });
	await expect(exercise(page)).not.toContainText('Goal met.');
	await expect(page.locator('.stage')).toContainText('5044');
	await next(page);
	await page.getByRole('radio', { name: 'Eiffel Tower' }).click();
	await expect(page.locator('.stage')).toContainText(/London.*8\.1%.*Paris.*6\.9%/);
	await page.goto('./transformers/?route=essentials#tokens');
	const values = readouts(page);
	const explanation = page.locator('.step > .body');
	await expect(explanation).toContainText('ID 5044');
	await page.getByRole('radio', { name: 'Rome' }).click();
	await expect(values).toContainText('Rome');
	await next(page);
	await next(page);
	await expect(values).toContainText('animal 92.2%');
	await page.getByRole('slider', { name: /Token asking/ }).press('ArrowRight');
	await next(page);
	await expect(values).toContainText('Mix for “was” · 71.2% from “animal”');
	await checkWork(page, /Goal met.*71\.2%/);
	await next(page);
	await expect(values).toContainText(/Next token\s*↵ 31%/);
	await expect(explanation).toContainText('line break');
	await page.getByRole('radio', { name: 'Rome' }).click();
	await expect(values).toContainText('Italy');
});

test('the Shakespeare counterexample opens on S after exploring another character', async ({
	page
}) => {
	await page.goto('./training-a-tiny-language-model/?route=essentials#predict');
	const cursor = page.getByRole('slider', { name: 'Character' });
	// The static page shows a disabled slider before the interactive reading loads.
	await expect(cursor).toBeEnabled();
	await expect(readouts(page)).toContainText('“↵” · 1.3% chance');
	await cursor.press('ArrowRight');
	await cursor.press('ArrowRight');
	await expect(readouts(page)).toContainText('“o”');
	await next(page);
	await expect(readouts(page)).toContainText('“S” · 1.7% chance');
	await page.getByRole('slider', { name: 'Model after training step' }).press('End');
	await expect(readouts(page)).toContainText('“S” · 0.5% chance');
	await page.getByRole('button', { name: 'Previous step', exact: true }).click();
	await expect(readouts(page)).toContainText('“o” · 70.5% chance');
});

test('a practice batch updates weights and the test passage only measures the result', async ({
	page
}) => {
	await page.goto('./training-a-tiny-language-model/?route=essentials#loop');
	const values = readouts(page);
	await expect(values).toContainText(/Practice · ROMEO:\s*1\.3%/);
	await expect(values).toContainText(/Test only · BAPTISTA:\s*1\.3%/);
	await page.getByRole('radio', { name: 'After 100 updates' }).tap();
	await expect(values).toContainText(/Practice · ROMEO:\s*78\.4%/);
	await expect(values).toContainText(/Test only · BAPTISTA:\s*85\.8%/);
	await page.getByText('Go deeper', { exact: true }).click();
	await expect(values).toContainText('AdamW moves every weight');
	await expect(values).toContainText('85.8%');
	await page.getByRole('radio', { name: 'Before practice' }).click();
	await expect(values).not.toContainText('85.8%');
});

test('only the update offers another dot and a lower chance of blue can improve the guess', async ({
	page
}) => {
	await page.goto('./neural-networks/?route=essentials#forward');
	const values = readouts(page);
	const another = page.getByRole('button', { name: 'Next example' });
	await expect(values).toContainText(/#1:.*blue.*51%.*0\.675/s);
	await expect(another).toHaveCount(0);
	await next(page);
	await expect(values).toContainText(/#1:.*blue.*still unchanged/s);
	await expect(another).toHaveCount(0);
	await next(page);
	await expect(values).toContainText(/#1:.*51% → 59%.*0\.675 → 0\.533/s);
	await checkWork(page, /Try again.*blue/);
	for (let i = 0; i < 3; i++) await another.tap();
	await expect(values).toContainText(/#4:.*orange.*70% → 57%/s);
	await checkWork(page, /Goal met.*orange/);
	await page.getByRole('button', { name: 'Previous step', exact: true }).click();
	await expect(values).toContainText(/#4:.*move the chance of blue down/s);
	await expect(another).toHaveCount(0);
});

test('a reader can check both tools and find the save step from the offline command', async ({
	page
}) => {
	await page.goto('./local-inference/?route=essentials#stop');
	const instructions = page.locator('.step > .body');
	await expect(instructions).toContainText('hf version');
	await expect(instructions).toContainText('llama-cli --help');
	await instructions.getByRole('link', { name: 'tool setup' }).click();
	await expect(page).toHaveURL(/model-downloads\/\?route=essentials#preview$/);
	await expect(instructions).toContainText('hf version');
	await expect(instructions).toContainText('llama-cli --help');
	await expect(instructions).toContainText('--revision');
	await expect(page.locator('.step pre')).toContainText('--dry-run');
	await next(page);
	await expect(page.locator('.step pre')).toContainText('Q4_0.gguf');
	await expect(page.locator('.step pre')).not.toContainText('--dry-run');
});

test('the original model needs a tokenizer and configuration as well as weights', async ({
	page
}) => {
	await page.goto('./model-downloads/?route=essentials#match');
	await expect(exercise(page)).toBeVisible();
	await page.getByRole('radio', { name: 'Transformers' }).tap();
	await checkWork(page, /Try again.*import/);
	await page.getByRole('radio', { name: 'Weights only' }).tap();
	await checkWork(page, /Try again.*tokenizer/);
	await page.getByRole('radio', { name: 'Six files' }).tap();
	await expect(readouts(page)).toContainText('Ready');
	await checkWork(page, /Goal met.*6 files/);
});

test('open the downloaded GGUF and trace a weight through two rounding rules', async ({ page }) => {
	await page.goto('./model-files/?route=essentials#header');
	const values = readouts(page);
	await expect(values).toContainText('91.9 MB');
	await expect(page.locator('.step > .body')).toContainText('91.9 MB');
	await page.getByRole('radio', { name: 'Safetensors' }).click();
	await expect(values).toContainText('269.1 MB');
	await expect(values).toContainText('272');
	await next(page);
	await next(page);
	await expect(page.locator('.step > .body')).toContainText('layer 0, Query, row 0, column 4');
	await page.goto('./weight-quantization/?route=essentials#levels');
	await expect(values).toContainText(/Rounded\s*1\.171875/);
	await next(page);
	await expect(values).toContainText(/Practice · 4 bits\s*1\.171875/);
	await expect(values).toContainText(/Q4_0 file\s*1\.0917969/);
	const column = page.getByRole('slider', { name: 'Column in the actual file' });
	for (let i = 0; i < 5; i++) await column.press('ArrowRight');
	await checkWork(page, /Try again.*positive/);
	for (let i = 0; i < 11; i++) await column.press('ArrowRight');
	await checkWork(page, /Goal met.*Column 20.*zero/);
	await expect(page.getByRole('link', { name: 'compare two sums' })).toHaveAttribute(
		'href',
		/\.\/#dot$/
	);
	await page.getByRole('button', { name: 'Previous step', exact: true }).click();
	await page.getByRole('slider', { name: 'Column to follow' }).press('End');
	await page.getByRole('radio', { name: '8 bits' }).click();
	await next(page);
	await expect(page.getByRole('slider', { name: 'Column in the actual file' })).toHaveValue('63');
	await expect(values).toContainText('Practice · 8 bits');
	await page.getByText('Go deeper', { exact: true }).click();
	await expect(values).toContainText('−0.859130859375');
});

test('double the reserved space without filling another slot', async ({ page }) => {
	await page.goto('./local-model-memory/?route=essentials#pair');
	const values = readouts(page);
	await expect(values).toContainText(/512 filled\s*11.25 MiB/);
	await expect(values).toContainText(/1,024 reserved\s*22.5 MiB/);
	await page.getByRole('button', { name: 'Just the reservation' }).click();
	await expect(page.getByRole('group', { name: 'Make a prediction' })).toContainText('Correct.');
	await next(page);
	const slots = page.getByRole('slider', { name: 'Context slots' });
	await checkWork(page, /Try again.*22\.5 MiB/);
	await slots.press('ArrowRight');
	await slots.press('ArrowRight');
	await expect(values).toContainText('512 of 2,048');
	await expect(values).toContainText(/Reserved cache\s*45 MiB/);
	await expect(values).toContainText(/Filled cache\s*11.25 MiB/);
	await checkWork(page, /Goal met.*2,048 slots.*512/);
	const used = page.getByRole('slider', { name: 'Tokens already processed' });
	await used.press('Home');
	await expect(exercise(page)).not.toContainText('Goal met.');
	await checkWork(page, /Try again.*reservation is right/);
	await page.getByRole('radio', { name: /FP32/ }).click();
	await checkWork(page, /Try again.*FP16/);
});

test('recorded help desk replies can invent causes or repeat the problem under a correct label', async ({
	page
}) => {
	await page.goto('./prompting-and-evaluation/?route=essentials#job');
	const values = readouts(page);
	const question = page.getByRole('group', { name: 'Make a prediction' });
	await expect(values).toContainText(/unverified claim.*"training" mode/s);
	await question.getByRole('button', { name: 'Training caused it' }).click();
	await expect(question).toContainText(/Try a different choice.*without evidence.*KV cache/s);
	await question.getByRole('button', { name: 'The cause is still unclear' }).press('Space');
	await expect(question).toContainText('Correct.');
	await page.getByRole('radio', { name: 'Instruction', exact: true }).tap();
	await expect(page.locator('.step')).toContainText('incomplete load');
	await page.getByRole('radio', { name: 'Five examples' }).tap();
	await expect(values).toContainText('Memory | The model is running out of memory.');
	await expect(page.locator('.step')).toContainText('Right label, weak tip.');
	await page.getByRole('radio', { name: 'No task' }).tap();
	await expect(page.locator('.step')).not.toContainText('Right label, weak tip.');
});

test('a saved checkpoint learns the answer format before choosing the correct lesson', async ({
	page
}) => {
	await page.goto('./fine-tuning/?route=essentials#train');
	const values = readouts(page);
	const epoch = page.getByRole('slider', { name: 'Passes through the data' });
	await expect(values).toContainText('Memory | Allow space');
	await checkWork(page, /Try again.*earlier/);
	await epoch.press('Home');
	await checkWork(page, /Try again.*explanation/);
	await epoch.press('ArrowRight');
	await expect(values).toContainText('Files | Check the repository');
	await checkWork(page, /Goal met.*After one pass.*After two/);
});

test('one tuned reply fits the demo and fails a held-out test', async ({ page }) => {
	await page.goto('./fine-tuning/?route=essentials#before');
	const reveal = page.getByRole('switch', { name: 'Show the tuned answer' });
	const pair = page.getByRole('region', { name: 'Compare the tuned replies' });
	const answer = 'Memory | Allow space for weights and the KV cache.';
	await expect(reveal).not.toBeChecked();
	await expect(readouts(page)).toContainText('Which label do you expect?');
	await expect(page.getByText(answer, { exact: true })).toHaveCount(0);
	await reveal.click();
	await expect(pair.getByText(answer, { exact: true })).toHaveCount(2);
	await expect(pair).toContainText(/Demo · outside the test.*right lesson/);
	const failure = pair.getByRole('article').filter({ hasText: 'Test 15' });
	await expect(failure).toContainText('on a plane without Wi-Fi');
	await expect(failure).toContainText('Right format · wrong lesson');
	await expect(failure).toContainText('Expected Files');
	await failure.getByText('Before training').click();
	await expect(failure.getByText(/To start a cached model/)).toBeVisible();
	await reveal.click();
	await expect(pair).toHaveCount(0);
});

test('a new search brings back M1 before either passage goes into the prompt', async ({ page }) => {
	await page.goto('./retrieval-augmented-generation/?route=essentials#search');
	const values = readouts(page);
	const size = page.getByRole('slider', { name: 'Shortlist size' });
	await expect(values).toContainText('C2 · C1 · M1');
	await size.press('ArrowLeft');
	await expect(values).not.toContainText('M1');
	await next(page);
	const both = page.getByRole('switch', { name: 'Include M2 as well' });
	await expect(both).toBeDisabled();
	await expect(values).toContainText('C2 · C1');
	await expect(values).not.toContainText('M1');
	await page.getByRole('radio', { name: 'Try a new question' }).click();
	await expect(values).toContainText('Cache size · new search');
	await expect(values).toContainText('1,024-slot FP16 cache?');
	await expect(values).toContainText('M1 · M2');
	await page.getByRole('radio', { name: 'Build the prompt' }).click();
	await expect(values).toContainText('166 tokens');
	await checkWork(page, /Try again.*166 tokens/);
	await both.click();
	await expect(values).toContainText('117 tokens');
	await checkWork(page, /Goal met.*117-token.*49 tokens/);
	await next(page);
	await expect(values).toContainText('M1 only');
	await expect(values).toContainText('22.5 MiB');
	const previous = page.getByRole('button', { name: 'Previous step', exact: true });
	await previous.click();
	await page.getByRole('radio', { name: 'Your shortlist' }).click();
	await expect(values).toContainText('C2 · C1');
	await previous.click();
	await expect(size).toHaveValue('2');
});

test('unreadable text and a readable but wrong citation get different verdicts', async ({
	page
}) => {
	await page.goto('./structured-output/?route=essentials#reply');
	const values = readouts(page);
	await expect(values).toContainText(/Readable JSON\s*No/);
	await expect(values).toContainText(/Answers the question\s*Couldn’t check/);
	await page.getByRole('switch', { name: 'Constrain the reply' }).click();
	await expect(values).toContainText(/Readable JSON\s*Yes/);
	await expect(values).toContainText(/Answers the question\s*No/);
	await checkWork(page, /Try again.*source/);
	await page.getByRole('slider', { name: 'Question' }).press('End');
	await checkWork(page, /Goal met.*train to take/);
	await next(page);
	await expect(page.locator('.step > .body')).toContainText('cache question');
	await expect(page.locator('.step > .body')).toContainText('text in quotes');
	await expect(page.getByRole('radio', { name: 'Intact' })).toBeChecked();
});

test('the same 4,096-slot call reaches the agent loop and the app can limit repeats', async ({
	page
}) => {
	await page.goto('./tool-calling/?route=essentials#return');
	const values = readouts(page);
	await expect(values).toContainText('22.5');
	const count = page.getByRole('slider', { name: 'Question' });
	await count.press('ArrowRight');
	await page.getByRole('switch', { name: 'Send the result' }).tap();
	await expect(values).toContainText('90 MiB');
	await next(page);
	await expect(page.locator('.stage')).toContainText('4,096 slots');
	await expect(values).toContainText(/Final reply\s*90 MiB/);
	await checkWork(page, /Try again.*final answer/);
	await page.getByRole('switch', { name: 'Simulate repeated requests' }).tap();
	await page.getByRole('slider', { name: 'Call limit' }).press('ArrowLeft');
	await expect(values).toContainText(/2 of 2.*None.*Call limit/s);
	await checkWork(page, /Goal met.*90 MiB/);
	await count.press('End');
	await expect(page.locator('.stage')).toContainText('180 MiB');
	await checkWork(page, /Goal met.*180 MiB/);
});

test('the calculator repair checks both units even if the output tests pass', async ({ page }) => {
	await page.goto('./agent-harnesses/?route=essentials#tests');
	await checkWork(page, /Try again.*Your edit/);
	await page.getByRole('radio', { name: 'Your edit' }).tap();
	await checkWork(page, /Try again.*target is 22\.5 MiB/);
	const cost = page.getByRole('slider', { name: 'KiB per slot' });
	const unit = page.getByRole('slider', { name: 'KiB per MiB' });
	await cost.press('End');
	await unit.press('End');
	await expect(readouts(page)).toContainText('3 of 3 pass');
	await checkWork(page, /Try again.*ratio is right/);
	for (let i = 0; i < 4; i++) await cost.press('ArrowLeft');
	for (let i = 0; i < 3; i++) await unit.press('ArrowLeft');
	await expect(readouts(page)).toContainText('3 of 3 pass');
	await checkWork(page, /Goal met.*90 MiB/);
});
