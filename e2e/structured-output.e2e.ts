import { expect, test } from '@playwright/test';
test('inspect the free and constrained replies, then follow a real masking decision', async ({
	page
}) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('./structured-output/');
	const panel = page.getByRole('group', { name: 'Readouts' });
	const next = page.getByRole('button', { name: 'Next step', exact: true });
	await expect(panel).toContainText(/Valid JSON\s*No/);
	await page.getByRole('switch', { name: 'Constrain the reply' }).click();
	await expect(panel).toContainText(/Valid JSON\s*Yes/);
	await expect(panel).toContainText(/Correct answer\s*No/);
	await next.click();
	await page.getByRole('radio', { name: 'No brace' }).click();
	await expect(panel).toContainText(/Parses\s*Fail/);
	await page.getByRole('radio', { name: 'Number', exact: true }).click();
	await expect(panel).toContainText(/Two strings\s*Fail/);
	await next.click();
	await expect(page.locator('.stage')).toContainText('Preferred token blocked');
	const token = page.getByRole('slider', { name: 'Next token' });
	await token.press('ArrowRight');
	await expect(panel).toContainText(/Options now\s*4/);
	await token.press('End');
	await expect(panel).toContainText(/Chosen\s*END/);
});
test('repair the mismatched citation and try an explicit refusal', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 740 });
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('./structured-output/#repair');
	const panel = page.getByRole('group', { name: 'Readouts' });
	await expect(panel).toContainText(/In lesson\s*No/);
	await page.getByRole('radio', { name: 'Bits', exact: true }).click();
	await expect(panel).toContainText(/Answers\s*Yes/);
	await expect(panel).toContainText('Your edit');
	await page.getByRole('slider', { name: 'Quotation' }).press('Home');
	await expect(panel).toContainText(/Answers\s*No/);
	await page.getByRole('button', { name: 'Next step', exact: true }).click();
	await page.getByRole('radio', { name: 'Allow Other' }).click();
	await expect(panel).toContainText(/Can decline\s*Yes/);
	await expect(panel).toContainText(/Declined\s*No/);
	await page.getByRole('radio', { name: 'Manual fix' }).click();
	await expect(panel).toContainText(/Declined\s*Yes/);
});
