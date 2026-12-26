import { expect, test, type Page } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

test.describe('editing examples on a small phone', () => {
	test.use({ viewport: { width: 320, height: 740 }, hasTouch: true });

	for (const [url, name, preset, text] of [
		[
			'./language-models/#tokens',
			'Text to tokenize',
			'Paris paris',
			'Paris, in Paris, paris and PARIS'
		],
		[
			'./tokenization/#presplit',
			'Text for GPT-2’s tokenizer',
			'long words',
			'Tokenization of antidisestablishmentarianism'
		],
		['./tokenization/#bytes', 'Text to learn the merges from', 'aaabdaaabac', 'aaabdaaabac'],
		[
			'./ngram-text-models/#count',
			'Text for the machine to count',
			'tongue twister',
			'she sells sea shells by the sea shore, and the shells she sells are sea shells for sure'
		]
	]) {
		test(`${name} has a usable example picker and space for two lines`, async ({ page }) => {
			await page.goto(url);
			const field = page.getByRole('textbox', { name });
			await expect(field).toBeVisible();
			expect((await field.boundingBox())!.height).toBeGreaterThanOrEqual(48);
			const picker = page.getByRole('combobox', { name: 'Example text' });
			expect((await picker.boundingBox())!.height).toBeGreaterThanOrEqual(32);
			await picker.selectOption({ label: preset });
			await expect(field).toHaveValue(text);
			await field.fill('First line\nSecond line');
			await expect(field).toBeFocused();
			expect(await field.evaluate((el) => el.scrollHeight <= el.clientHeight)).toBe(true);
			await expect(page.getByRole('group', { name: 'Readouts' })).toContainText('22 /');
			await page.setViewportSize({ width: 1280, height: 800 });
			await expect(field).toHaveValue('First line\nSecond line');
			await page.setViewportSize({ width: 320, height: 740 });
			await expect(picker).toBeVisible();
			await expect(field).toHaveValue('First line\nSecond line');
		});
	}
});

async function outsideDrawing(page: Page) {
	return page.locator('.stage svg').evaluate((svg) => {
		const box = svg.getBoundingClientRect();
		return Array.from(svg.querySelectorAll('text'))
			.filter((el) => {
				const r = el.getBoundingClientRect();
				return (
					r.width > 0 &&
					(r.left < box.left - 1 || r.right > box.right + 1 || r.bottom > box.bottom + 1)
				);
			})
			.map((el) => el.textContent?.slice(0, 20));
	});
}

test('a long emoji message keeps the full count and tells the reader when tokens do not fit', async ({
	page
}) => {
	await page.goto('./language-models/#tokens');
	const box = page.getByRole('textbox', { name: 'Text to tokenize' });
	await box.fill('🙂'.repeat(121));
	await expect(box).toHaveValue('🙂'.repeat(120));
	const drawing = page.locator('.stage svg');
	await expect(drawing).toContainText('120 characters → 240 tokens');
	expect(await outsideDrawing(page)).toEqual([]);
	await expect(drawing).toContainText(/\d+ more tokens/);
	await page.evaluate(() => (location.hash = '#merges'));
	await expect(drawing).toContainText('merge no.');
	await expect(drawing).toContainText(/\d+ more tokens/);
	expect(await outsideDrawing(page)).toEqual([]);
});

test('very long punctuation tokens fit in a merge caption and a narrow preview', async ({
	page
}) => {
	await page.goto('./language-models/#merges');
	await page.getByRole('textbox', { name: 'Text to tokenize' }).fill('-'.repeat(120));
	await expect(page.locator('.stage svg')).toContainText('32 × “-” + 24 × “-” → 56 × “-”');
	expect(await outsideDrawing(page)).toEqual([]);
	await page.setViewportSize({ width: 320, height: 740 });
	await page.goto('./tokenization/#presplit');
	await page.getByRole('textbox', { name: 'Text for GPT-2’s tokenizer' }).fill('-'.repeat(120));
	await expect(page.getByRole('group', { name: 'Readouts' })).toContainText('1 piece → 2 tokens');
	expect(await outsideDrawing(page)).toEqual([]);
});

test('one very wide piece still fits above its tokens', async ({ page }) => {
	await page.goto('./tokenization/#presplit');
	await page.getByRole('textbox', { name: 'Text for GPT-2’s tokenizer' }).fill('🙂'.repeat(120));
	await expect(page.locator('.stage svg')).toContainText('120 characters → 1 piece → 240 tokens');
	expect(await outsideDrawing(page)).toEqual([]);
});

test('the counting window follows wide characters without spilling off the page', async ({
	page
}) => {
	await page.goto('./ngram-text-models/#count');
	await page
		.getByRole('textbox', { name: 'Text for the machine to count' })
		.fill('漢字'.repeat(150));
	await expect(page.locator('.stage svg')).toContainText('2 different windows of 2');
	expect(await outsideDrawing(page)).toEqual([]);
});
