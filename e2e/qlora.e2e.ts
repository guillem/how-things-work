import { expect, test } from '@playwright/test';
test('inspect the weight group and price the adapter state', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('./qlora/');
	const stage = page.locator('.stage'),
		next = page.getByRole('button', { name: 'Next step', exact: true });
	await expect(stage).toContainText('116.41 MB');
	await page.getByRole('radio', { name: 'Original BF16' }).click();
	await expect(stage).toContainText('269.03 MB');
	await next.click();
	await expect(stage).toContainText('0.256592');
	await page.getByRole('slider', { name: 'Weight in the group' }).press('End');
	await expect(stage).toContainText('0.128418');
	await next.click();
	await expect(stage).toContainText('7.37 MB');
	await page.getByRole('slider', { name: 'Include up to' }).press('Home');
	await expect(stage).toContainText('118.26 MB');
});
test('the same memory budget distinguishes training from inference on a phone', async ({
	page
}) => {
	await page.setViewportSize({ width: 320, height: 740 });
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('./qlora/#batch');
	const panel = page.getByRole('group', { name: 'Readouts' });
	await expect(panel).toContainText('470,016');
	await page.getByRole('radio', { name: 'One', exact: true }).click();
	await expect(panel).toContainText('117,504');
	const next = page.getByRole('button', { name: 'Next step', exact: true });
	await next.click();
	await page.getByRole('radio', { name: 'Four', exact: true }).click();
	await expect(panel).toContainText('623.92 MB');
	await expect(panel).toContainText('0 of 5');
	await page.getByRole('radio', { name: 'Original BF16' }).click();
	await expect(panel).toContainText('799.45 MB');
	await expect(panel).toContainText('5 of 5');
	await page.getByRole('slider', { name: 'Memory allowance' }).press('End');
	await expect(panel).toContainText('0 of 5');
	await next.click();
	await expect(panel).toContainText('Chat | Inspect the message roles');
	await page.getByRole('slider', { name: 'Test question' }).press('End');
	await expect(panel).toContainText('Wrong lesson');
	await next.click();
	await expect(panel).toContainText('11 of 15');
});
