import { expect, test } from '@playwright/test';
test('five examples increase the input and change the recorded reply', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('./prompting-and-evaluation/');
	const stage = page.locator('.stage');
	await expect(stage).toContainText('training');
	await page.getByRole('radio', { name: 'Instruction', exact: true }).click();
	await expect(stage).toContainText('93');
	await page.getByRole('radio', { name: 'Five examples' }).click();
	await expect(stage).toContainText('250');
	await expect(stage).toContainText('Memory | The model');
	await page.getByRole('button', { name: 'Next step', exact: true }).click();
	await page.getByRole('slider', { name: 'Example' }).press('End');
	await expect(stage).toContainText('None of these four');
});
test('inspect mistakes, change the grading rule, and download the complete baseline', async ({
	page
}) => {
	await page.setViewportSize({ width: 320, height: 736 });
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('./prompting-and-evaluation/#checks');
	const panel = page.getByRole('group', { name: 'Readouts' });
	await expect(panel).toContainText('Which train should I take to the coast?');
	await expect(panel).toContainText(/Correct format\s*Pass/);
	await expect(panel).toContainText(/Correct lesson\s*Fail/);
	await page.getByRole('slider', { name: 'Test question' }).press('ArrowRight');
	await expect(panel).toContainText('Cut off at 32');
	const next = page.getByRole('button', { name: 'Next step', exact: true });
	await next.click();
	await expect(panel).toContainText('3 of 15');
	await page.getByRole('radio', { name: 'Format', exact: true }).click();
	await expect(panel).toContainText('12 of 15');
	await next.click();
	const download = page.waitForEvent('download');
	await page.getByRole('link', { name: /Save the prompts/ }).click();
	const saved = await download;
	expect(saved.suggestedFilename()).toBe('routing-baseline.json');
	const bytes = (await (await saved.createReadStream()).toArray()) as Uint8Array[];
	const data = JSON.parse(Buffer.concat(bytes).toString()) as {
		items: unknown[];
		examples: { correctFormat: number };
	};
	expect(data.items).toHaveLength(16);
	expect(data.examples.correctFormat).toBe(12);
});

test('moving only one wording exposes a leak and putting it back restores the test', async ({
	page
}) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('./prompting-and-evaluation/#split');
	const stage = page.locator('.stage');
	const button = page.getByRole('switch', { name: 'Move the rewording into the test' });
	await button.click();
	await expect(stage).toContainText('Near copy in the test');
	await expect(stage.getByText('16', { exact: true })).toBeVisible();
	await button.click();
	await expect(stage).toContainText('Both in training');
	await expect(stage.getByText('15', { exact: true })).toBeVisible();
});
