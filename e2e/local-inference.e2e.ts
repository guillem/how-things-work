import { expect, test } from '@playwright/test';
test.use({ reducedMotion: 'reduce' });
test('a running server can use a previous prefix', async ({ page }) => {
	await page.goto('./local-inference/');
	const stage = page.locator('.stage');
	await page.getByRole('radio', { name: 'Local chat app' }).click();
	await expect(stage).toContainText('Between turns');
	await page.getByRole('button', { name: 'Next step' }).click();
	await page.getByRole('radio', { name: 'Other country' }).click();
	await expect(stage).toContainText('29 reused');
	await expect(stage).toContainText('8 to evaluate');
	await page.getByRole('radio', { name: 'Same prompt' }).click();
	await expect(stage).toContainText('1 to evaluate');
});
test('the chosen eighth ID follows the selected question into decoding on a phone', async ({
	page
}) => {
	await page.setViewportSize({ width: 320, height: 740 });
	await page.goto('./local-inference/#choose');
	const panel = page.getByRole('group', { name: 'Readouts' });
	await expect(panel).toContainText('␣It');
	await page.getByRole('slider').press('End');
	await page.getByRole('radio', { name: 'Japan' }).click();
	await expect(panel).toContainText('43.3%');
	await page.getByRole('button', { name: 'Next step' }).click();
	await expect(panel).toContainText('Tokyo.');
	await expect(panel).toContainText('<|im_end|>');
	await page.getByRole('slider').press('Home');
	await expect(panel).toContainText('The');
	await expect(panel).not.toContainText('Tokyo.');
});
test('faster decoding only shortens the tail', async ({ page }) => {
	await page.goto('./local-inference/#timing');
	const stage = page.locator('.stage');
	await expect(stage).toContainText('874 ms');
	await page.getByRole('slider', { name: /Later tokens/ }).press('End');
	await expect(stage).toContainText('374 ms');
	await expect(stage).toContainText('449 ms');
});
test('change the copied offline command and distinguish a cap from an end token', async ({
	page
}) => {
	await page.addInitScript(() =>
		Object.defineProperty(navigator, 'clipboard', {
			value: {
				writeText: (text: string) => {
					document.body.dataset.copied = text;
					return Promise.resolve();
				}
			}
		})
	);
	await page.goto('./local-inference/#stop');
	const stage = page.locator('.stage'),
		code = page.locator('pre code');
	const copy = page.getByRole('button', { name: 'Copy command' });
	await expect(stage).toContainText('a beacon');
	await expect(stage).toContainText('Token limit');
	await copy.click();
	await expect(page.getByText('Copied', { exact: true })).toBeVisible();
	await page.getByRole('radio', { name: 'Japan' }).click();
	await expect(page.getByText('Copied', { exact: true })).not.toBeVisible();
	await expect(stage).toContainText('End marker');
	await expect(code).toContainText('capital of Japan?');
	const slider = page.getByRole('slider');
	await slider.press('Home');
	for (let i = 1; i < 7; i++) await slider.press('ArrowRight');
	await expect(code).toContainText('-n 7');
	await copy.click();
	await expect(page.locator('body')).toHaveAttribute('data-copied', (await code.textContent())!);
	await expect(stage).toContainText('Tokyo.');
	await expect(stage).toContainText('Token limit');
	await slider.press('ArrowRight');
	await expect(stage).toContainText('Tokyo.');
	await expect(stage).toContainText('End marker');
	await expect(code).toContainText('-n 8');
});
