import { expect, test, type Page } from '@playwright/test';

// The embeddings explainer: what a visitor sees when they pick words, search the map, do word
// arithmetic and compare sentences. Reduced motion freezes the scenes on a complete frame
// (t = 2.5 s, tweens instant), so every number is on the stage at once.
const stage = (page: Page) => page.locator('.stage svg > g:not([data-leaving])');

test.beforeEach(async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
});

test.describe('editing words on a phone', () => {
	test.use({ viewport: { width: 320, height: 740 }, hasTouch: true });

	test('a new diagram immediately replaces the old fields, even during a cross-fade', async ({
		page
	}) => {
		await page.emulateMedia({ reducedMotion: 'no-preference' });
		await page.goto('./embeddings/#search');
		const panel = page.getByRole('group', { name: 'Readouts' });
		const search = panel.getByRole('textbox', { name: 'Word to search' });
		await search.fill('dog');
		const cdp = await page.context().newCDPSession(page);
		await cdp.send('Animation.setPlaybackRate', { playbackRate: 0 });
		await page.evaluate(() => (location.hash = '#analogy'));
		await expect(panel.getByRole('textbox', { name: 'Word to subtract' })).toBeVisible();
		await expect(search).toHaveCount(0);
		await expect(panel.getByRole('textbox')).toHaveCount(3);
		await page.evaluate(() => (location.hash = '#search'));
		await expect(search).toHaveValue('dog');
		await expect(panel.getByRole('textbox')).toHaveCount(1);
	});

	test('search keeps focus, shows all ten neighbours and offers usable zoom buttons', async ({
		page
	}) => {
		await page.goto('./embeddings/#search');
		const box = page.getByRole('textbox', { name: 'Word to search' });
		const zoom = page.getByRole('button', { name: 'Zoom in' });
		await expect(box).toBeVisible();
		for (const target of [box, zoom]) {
			expect((await target.boundingBox())!.height).toBeGreaterThanOrEqual(32);
		}
		await box.fill('W'.repeat(24));
		await expect(box).toHaveAttribute('aria-invalid', 'true');
		const panel = page.getByRole('group', { name: 'Readouts' });
		await expect(panel).toContainText('Not found');
		expect(await panel.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
		await box.fill('cat');
		const results = page.getByRole('list', { name: 'Nearest by cosine' });
		await expect(results.getByRole('listitem')).toHaveCount(10);
		await expect(results.getByRole('listitem').first()).toContainText(/dog\s*0\.88/);
		await expect(box).toBeFocused();
		await page.getByRole('button', { name: /Show the whole map/ }).tap();
		await zoom.tap();
		await expect(page.getByRole('group', { name: 'Readouts' })).toContainText('zoom × 1.6');
	});

	test('an analogy accepts three edits and lists all five answers', async ({ page }) => {
		await page.goto('./embeddings/#analogy');
		for (const [name, word] of [
			['First word', 'paris'],
			['Word to subtract', 'france'],
			['Word to add', 'italy']
		]) {
			const box = page.getByRole('textbox', { name });
			await expect(box).toBeVisible();
			expect((await box.boundingBox())!.height).toBeGreaterThanOrEqual(32);
			await box.fill(word);
		}
		const list = page.getByRole('list', { name: 'Nearest by cosine' }).getByRole('listitem');
		await expect(list).toHaveCount(5);
		await expect(list.first()).toContainText('rome');
		await page.getByRole('button', { name: /king − man \+ woman/ }).tap();
		await expect(list.first()).toContainText('queen');
		await page.getByRole('textbox', { name: 'Word to subtract' }).fill('');
		await expect(page.getByRole('group', { name: 'Readouts' })).toContainText(
			'Enter all three words'
		);
		await expect(list).toHaveCount(0);
	});

	test('sentence fields leave room for typing and update the comparison', async ({ page }) => {
		await page.goto('./embeddings/#sentences');
		const panel = page.getByRole('group', { name: 'Readouts' });
		await expect(panel).toContainText('cos θ = 0.89');
		await panel.getByRole('combobox').selectOption({ label: 'Example · A match and a bank' });
		await expect(panel).toContainText('cos θ = 0.41');
		for (const name of ['Sentence 1', 'Sentence 2']) {
			const box = page.getByRole('textbox', { name });
			expect((await box.boundingBox())!.height).toBeGreaterThanOrEqual(32);
			await box.fill('a dog sat on the mat');
		}
		await expect(panel).toContainText('cos θ = 1.00');
	});
});

test('a repeated word simplifies the expression and keeps the neighbour list', async ({ page }) => {
	await page.goto('./embeddings/#analogy');
	await expect(stage(page)).toContainText('The plane');
	const add = page.getByRole('textbox', { name: 'Word to add' });
	await add.fill('man');
	await expect(stage(page)).toContainText('Two terms cancel');
	await expect(stage(page)).toContainText('= king');
	await expect(stage(page)).toContainText('prince');
	await add.fill('king');
	await expect(stage(page)).toContainText('= 2 × king − man');
	await page.getByRole('textbox', { name: 'Word to subtract' }).fill('king');
	await expect(stage(page)).toContainText('= king');
	await expect(stage(page)).not.toContainText('The plane');
});

test('the first two steps work independently of the full word map', async ({ page }) => {
	await page.goto('./embeddings/#numbers');
	await expect(stage(page)).toContainText('number 100');
	await page.route('**/*.js', (route) => route.abort());
	await page.keyboard.press('ArrowRight');
	await expect(stage(page)).toContainText('θ = 41°');
	await page.keyboard.press('ArrowRight');
	await expect(page.getByRole('alert')).toContainText('diagram');
	await page.keyboard.press('ArrowLeft');
	await expect(stage(page)).toContainText('θ = 41°');
	await expect(page.getByRole('alert')).toHaveCount(0);
});

test('two words: their cosine and the angle between them', async ({ page }) => {
	await page.goto('./embeddings/#angle');
	await expect(stage(page)).toContainText('sum of the 100 products = 0.75');
	await expect(stage(page)).toContainText('θ = 41°');
	await page.locator('button[data-control=b][data-value=banana]').click();
	await expect(stage(page)).toContainText('sum of the 100 products = 0.16');
	await expect(stage(page)).toContainText('θ = 81°');
});

test('searching a word lists its nearest neighbours, and typing never triggers shortcuts', async ({
	page
}) => {
	await page.goto('./embeddings/#search');
	await expect(stage(page)).toContainText('prince');
	const box = page.getByRole('textbox', { name: 'Word to search' });
	await box.fill('');
	// "r", "a", "f" and "k" are shortcuts elsewhere on the page.
	await box.pressSequentially('rafk');
	await expect(page).toHaveURL(/#search$/);
	await expect(stage(page)).toContainText('“rafk” is not among');
	await box.fill('cat');
	await expect(stage(page).locator('text', { hasText: /^dog$/ }).first()).toBeAttached();
	await expect(stage(page)).toContainText('0.88');
	await expect(box).toHaveAttribute('aria-invalid', 'false');
});

test('the PCA map keeps fewer true neighbours close than the t-SNE map', async ({ page }) => {
	await page.goto('./embeddings/#distort');
	const kept = async () =>
		Number(
			(
				await stage(page)
					.locator('text', { hasText: /among its 10 closest dots: \d+ of 10/ })
					.textContent()
			)?.match(/(\d+) of 10/)?.[1]
		);
	await expect(stage(page)).toContainText('t-SNE map');
	const tsne = await kept();
	await page.locator('button[data-control=proj][data-value=pca]').click();
	await expect(stage(page)).toContainText('PCA map');
	await expect(stage(page)).toContainText('among its 10 closest dots: 0 of 10');
	expect(tsne).toBeGreaterThan(0);
});

test('the map zooms with the buttons and the keyboard', async ({ page }) => {
	await page.goto('./embeddings/#map');
	await expect(stage(page)).toContainText('zoom × 1.0');
	await page.getByRole('button', { name: 'Zoom in' }).click();
	await expect(stage(page)).toContainText('zoom × 1.6');
	await page.getByRole('application', { name: /Map of 3292 words/ }).press('+');
	await expect(stage(page)).toContainText('zoom × 2.6');
	await page.getByRole('button', { name: 'Show the whole map' }).click();
	await expect(stage(page)).toContainText('zoom × 1.0');
});

test('king − man + woman: queen, unless the input words are allowed', async ({ page }) => {
	await page.goto('./embeddings/#analogy');
	await expect(stage(page)).toContainText('1. queen');
	const toggle = page.locator('label.toggle', { hasText: 'Leave out the three input words' });
	await toggle.click();
	await expect(stage(page)).toContainText('The closest word is king itself');
	await toggle.click();
	await expect(stage(page)).toContainText('1. queen');
	const example = page.getByRole('button', { name: 'paris − france + italy', exact: true });
	await expect(example).toHaveAccessibleDescription('Use paris minus france plus italy');
	await example.click();
	await expect(page.getByRole('textbox', { name: 'First word' })).toHaveValue('paris');
	await expect(stage(page)).toContainText('1. rome');
	await page.getByRole('textbox', { name: 'Word to add' }).fill('spain');
	await expect(stage(page)).toContainText('1. madrid');
});

test('relationships: each set of pairs points one way', async ({ page }) => {
	await page.goto('./embeddings/#directions');
	await expect(stage(page)).toContainText('king → queen');
	await page.locator('button[data-control=rel][data-value=capital]').click();
	await expect(stage(page)).toContainText('france → paris');
	await expect(stage(page)).toContainText('france → paris0.89');
});

test('a failed analogy shows where the expected word ranks', async ({ page }) => {
	await page.goto('./embeddings/#failures');
	await expect(stage(page)).toContainText('1. daughter');
	await expect(stage(page)).toContainText('Expected: sister');
	await page.locator('button[data-control=fail][data-value=doctor]').click();
	await expect(stage(page)).toContainText('1. nurse');
});

test('choose a sentence pair by its two visible lines and load both sentences', async ({
	page
}) => {
	await page.goto('./embeddings/?route=essentials#sentences');
	// Choose the initial pair last so every activation changes both fields.
	for (const [first, second] of [
		['the team won the match', 'the bank raised interest rates'],
		['heavy rain and strong wind', 'a storm is coming'],
		['a cat sat on the mat', 'a dog slept on the sofa'],
		['shares fell sharply on wall street', 'the stock market dropped']
	]) {
		const pair = page.getByRole('button', { name: `${first} ${second}`, exact: true });
		await pair.press('Space');
		await expect(pair).toHaveAttribute('aria-pressed', 'true');
		await expect(page.getByRole('textbox', { name: 'Sentence 1' })).toHaveValue(first);
		await expect(page.getByRole('textbox', { name: 'Sentence 2' })).toHaveValue(second);
	}
});

test('sentences: no shared word but a small angle; same words in another order: 1.00', async ({
	page
}) => {
	await page.goto('./embeddings/#sentences');
	await expect(stage(page)).toContainText('cos θ = 0.89');
	await page.getByRole('textbox', { name: 'Sentence 2' }).fill('my cat sat in the garden');
	await expect(stage(page)).toContainText('cos θ = 0.');
	await expect(stage(page)).not.toContainText('cos θ = 0.89');
	await page.getByRole('button', { name: 'Next step' }).click();
	await expect(stage(page)).toContainText('the dog bit the man');
	await expect(stage(page)).toContainText('cos θ = 1.00');
});
