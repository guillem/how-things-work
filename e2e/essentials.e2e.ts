import { expect, test, type Page } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce' });

const next = (page: Page) => page.getByRole('button', { name: 'Next step', exact: true }).click();
const readouts = (page: Page) => page.getByRole('group', { name: 'Readouts', exact: true });
const question = 'What changed, and what stayed fixed?';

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
	await page.getByRole('link', { name: 'Full lesson at this step' }).click();
	await expect(page).toHaveURL(/gradient-descent\/#gradient$/);
	await expect(page.getByText(question, { exact: true })).toHaveCount(0);
});

test('the animal has an ID, a share of the mix and a separate next-token prediction', async ({
	page
}) => {
	await page.goto('./language-models/?route=essentials#tokens');
	await page.getByRole('combobox', { name: 'Example text' }).selectOption({ label: 'The animal' });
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
	await expect(page.locator('.step pre')).toContainText('--dry-run');
	await next(page);
	await expect(page.locator('.step pre')).toContainText('Q4_0.gguf');
	await expect(page.locator('.step pre')).not.toContainText('--dry-run');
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
	await slots.press('ArrowRight');
	await slots.press('ArrowRight');
	await expect(values).toContainText('512 of 2,048');
	await expect(values).toContainText(/Reserved cache\s*45 MiB/);
	await expect(values).toContainText(/Filled cache\s*11.25 MiB/);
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
	await both.click();
	await expect(values).toContainText('117 tokens');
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
});
