import { expect, test } from '@playwright/test';
test.use({ reducedMotion: 'reduce' });
test('changing the container changes the size and sharing saves a table', async ({ page }) => {
	await page.goto('./model-files/');
	const stage = page.locator('.stage');
	await expect(stage).toContainText('269.1 MB');
	await page.getByRole('radio', { name: 'GGUF · Q4_0' }).click();
	await expect(stage).toContainText('91.9 MB');
	await page.getByRole('button', { name: 'Next step' }).click();
	await expect(stage).toContainText('134,515,008');
	await page.getByRole('switch').click();
	await expect(stage).toContainText('162,826,560');
});
test('switching a layer and matrix on the phone changes the directory address', async ({
	page
}) => {
	await page.setViewportSize({ width: 320, height: 740 });
	await page.goto('./model-files/#layers');
	const panel = page.getByRole('group', { name: 'Readouts' });
	await page.getByRole('radio', { name: 'Key' }).click();
	await expect(panel).toContainText('110,592');
	await page.getByRole('radio', { name: 'Query' }).click();
	await page.getByRole('slider').press('End');
	await page.getByRole('button', { name: 'Next step' }).click();
	await expect(panel).toContainText('218,613,320');
	await page.getByRole('radio', { name: 'GGUF · Q4_0' }).click();
	await expect(panel).toContainText('77,675,104');
});
test('the selected column follows the weight from one file to the other', async ({ page }) => {
	await page.goto('./model-files/#number');
	const stage = page.locator('.stage');
	await expect(stage).toContainText('1.171875');
	await page.getByRole('slider').press('End');
	await expect(stage).toContainText('-0.88671875');
	await page.getByRole('button', { name: 'Next step' }).click();
	await expect(stage).toContainText('33,668,739');
	await expect(stage).toContainText('high four bits');
});
