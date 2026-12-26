import { expect, test } from '@playwright/test';
test('the same question with the earlier exchange changes the reply on a phone', async ({
	page
}) => {
	await page.setViewportSize({ width: 320, height: 740 });
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('./how-chatbots-answer/#context');
	const panel = page.getByRole('group', { name: 'Readouts' });
	await expect(panel).toContainText(/Model\s*And France\?/);
	await page.getByRole('switch', { name: 'Include the Japan exchange' }).click();
	await expect(panel).toContainText('The capital of France is Paris.');
	await page.getByRole('button', { name: 'Next step' }).click();
	await page.getByRole('radio', { name: 'Run it' }).click();
	await expect(panel).toContainText('Hugging Face');
	await page.getByRole('link', { name: 'the files on Hugging Face' }).click();
	await expect(page).toHaveURL(/model-downloads\/$/);
});
test('select a country and carry it into the piece and prediction views', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('./how-chatbots-answer/');
	const stage = page.locator('.stage');
	const next = page.getByRole('button', { name: 'Next step', exact: true });
	await page.getByRole('radio', { name: 'Japan' }).click();
	await expect(stage).toContainText('Tokyo.');
	await next.click();
	await expect(stage).toContainText('␣Japan');
	await next.click();
	await page.getByRole('radio', { name: 'Japan is' }).click();
	await expect(stage).toContainText('1 of 2');
	await next.click();
	await expect(stage).toContainText('Kyoto');
	await expect(stage).toContainText('About 72 in 100');
});
