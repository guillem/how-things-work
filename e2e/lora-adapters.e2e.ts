import { expect, test } from '@playwright/test';
import { installPausedClock, playUntil } from './play';

test('the last product changes the sign of a real correction', async ({ page }) => {
	await installPausedClock(page);
	await page.goto('./lora-adapters/#sum');
	const position = page.getByRole('slider', { name: 'Position in the sample' });
	await position.fill('17');
	const stage = page.locator('.stage');
	await expect(stage).toContainText('Row 3 × column 5');
	await playUntil(page, stage, 'Sum after 7 of 8 · +0.000041', 9500, 400);
	await playUntil(page, stage, 'Sum after 8 of 8 · -0.000035', 1800, 300);
	await expect(stage).toContainText('-0.000069');
});

test('the original entry stays fixed when the rank-eight correction is added', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('./lora-adapters/');
	const stage = page.locator('.stage');
	const next = page.getByRole('button', { name: 'Next step', exact: true });
	await expect(stage).toContainText('0.000000');
	await page.getByRole('switch', { name: 'After two training passes' }).click();
	await expect(stage).toContainText('0.253906');
	await expect(stage).toContainText('0.310048');
	await next.click();
	await expect(stage).toContainText('460,800');
	await page.getByRole('radio', { name: 'Value', exact: true }).click();
	await expect(stage).toContainText('6,144');
	await page.getByRole('slider', { name: 'Rank for the estimate' }).press('End');
	await expect(stage).toContainText('3,686,400');
	await expect(stage).toContainText('Estimate');
	await next.click();
	await page.getByRole('slider', { name: 'Position in the sample' }).press('End');
	await expect(stage).toContainText('+0.004944');
	await next.click();
	await expect(stage).toContainText('+0.004944');
	const through = page.getByRole('slider', { name: 'Sum through pair' });
	await through.press('ArrowLeft');
	await expect(stage).toContainText('Sum after 7 of 8');
	await through.press('End');
	await expect(stage).toContainText('Sum after 8 of 8 · +0.002472');
});
test('pair the adapter with the original file and try one wrong recommendation on a phone', async ({
	page
}) => {
	await page.setViewportSize({ width: 320, height: 740 });
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('./lora-adapters/#file');
	const stage = page.locator('.stage'),
		panel = page.getByRole('group', { name: 'Readouts' });
	await expect(stage).toContainText('Base missing');
	await page.getByRole('radio', { name: 'Other revision' }).click();
	await expect(stage).toContainText('Check the revision');
	await page.getByRole('radio', { name: 'Original' }).click();
	await expect(panel).toContainText('270.92 MB');
	await page.getByRole('button', { name: 'Next step', exact: true }).click();
	await expect(panel).toContainText('not fully loaded');
	const toggle = page.getByRole('switch', { name: 'Enable rank-eight adapter' });
	await toggle.click();
	await expect(panel).toContainText('Memory | Allow space');
	await page.getByRole('slider', { name: 'Question' }).press('End');
	await expect(panel).toContainText(/Expected\s*Files/);
	await expect(panel).toContainText(/Chosen\s*Memory/);
	await toggle.click();
	await expect(panel).toContainText('To start a cached model');
});
