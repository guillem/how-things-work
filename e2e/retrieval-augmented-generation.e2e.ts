import { expect, test } from '@playwright/test';
test('shortlisting can remove the best source before reranking', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('./retrieval-augmented-generation/#search');
	const stage = page.locator('.stage'),
		count = page.getByRole('slider', { name: 'Shortlist size' });
	await expect(stage).toContainText('C2 · C1 · M1');
	await count.press('ArrowLeft');
	await page.getByRole('button', { name: 'Next step', exact: true }).click();
	await expect(stage).not.toContainText('Window size');
	await count.press('ArrowRight');
	await expect(stage).toContainText('Window size');
	await page.getByRole('radio', { name: 'Version', exact: true }).click();
	await expect(stage).toContainText('Prior turns');
	await page.getByRole('switch', { name: 'Rerank candidates' }).click();
	await expect(stage).toContainText(/First now\s*Revision/);
	await expect(stage).toContainText('Revision');
});
test('remove and edit evidence, then inspect the two separate responses and open the source', async ({
	page
}) => {
	await page.setViewportSize({ width: 320, height: 740 });
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('./retrieval-augmented-generation/#context');
	const next = page.getByRole('button', { name: 'Next step', exact: true }),
		panel = page.getByRole('group', { name: 'Readouts' });
	await expect(panel).toContainText('166 tokens');
	await page.getByRole('switch', { name: 'Include M2 as well' }).click();
	await expect(panel).toContainText('117 tokens');
	await next.click();
	await expect(panel).toContainText('Cut off at 32');
	await expect(panel).toContainText('22.5 MiB');
	await next.click();
	await page.getByRole('radio', { name: 'Edit M1' }).click();
	await expect(panel).toContainText('Edited copy');
	await expect(panel).toContainText(/Qwen reply\s*31.5 MiB/);
	await page.getByRole('radio', { name: 'Remove M1' }).click();
	await expect(panel).toContainText('Not given');
	await next.click();
	await expect(panel).toContainText('[M2]');
	await expect(panel).toContainText(/Supports the amount\s*No/);
	await page.getByRole('radio', { name: 'Original', exact: true }).click();
	await expect(panel).toContainText(/Supports the amount\s*Yes/);
	await page.getByRole('link', { name: 'M1', exact: true }).click();
	await expect(page).toHaveURL(/local-model-memory\/#context$/);
});
