import { expect, test } from '@playwright/test';
test.use({ reducedMotion: 'reduce' });
test('the teaching grid reacts to the number of bits and group size', async ({ page }) => {
	await page.goto('./weight-quantization/');
	const stage = page.locator('.stage');
	await page.getByRole('radio', { name: '2 bits' }).click();
	await expect(stage).toContainText('3 marks');
	await page.getByRole('radio', { name: '4 bits' }).click();
	await page.getByRole('button', { name: 'Next step' }).click();
	await page.getByRole('slider').press('End');
	await expect(stage).toContainText('28 of 32');
	await page.getByRole('radio', { name: 'Groups of 8' }).click();
	await expect(stage).toContainText('9 of 32');
});

test('carry a real weight across the two file views on a phone', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 740 });
	await page.goto('./weight-quantization/#nibbles');
	const panel = page.getByRole('group', { name: 'Readouts' });
	await expect(panel).toContainText('0x80');
	await expect(panel).toContainText('Low');
	await page.getByRole('slider').press('End');
	await expect(panel).toContainText('High');
	await expect(panel).toContainText('0xEC');
	await page.getByRole('button', { name: 'Next step' }).click();
	await expect(panel).toContainText('−0.859130859375');
});
test('a change in test input changes the sum and different variants have different costs', async ({
	page
}) => {
	await page.goto('./weight-quantization/#dot');
	const stage = page.locator('.stage');
	await expect(stage).toContainText('−0.818848');
	await page.getByRole('radio', { name: 'Alternate ±1' }).click();
	await expect(stage).toContainText('−0.545898');
	await page.getByRole('button', { name: 'Next step' }).click();
	await expect(stage).toContainText('5.47');
	await page.getByRole('radio', { name: 'Q8_0', exact: true }).click();
	await expect(stage).toContainText('8.61');
});
