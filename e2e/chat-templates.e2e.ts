import { expect, test } from '@playwright/test';
test.use({ reducedMotion: 'reduce' });
test('switch prompt format and pass a country into the role view', async ({ page }) => {
	await page.goto('./chat-templates/');
	const stage = page.locator('.stage');
	await expect(stage).toContainText('The capital of France is Paris.');
	await page.getByRole('radio', { name: 'Plain text' }).click();
	await expect(stage).toContainText('no visible reply');
	await page.getByRole('radio', { name: 'Japan' }).click();
	await page.getByRole('button', { name: 'Next step' }).click();
	await expect(stage).toContainText('capital of Japan?');
	await page.getByRole('radio', { name: 'Answer briefly.' }).click();
	await expect(stage).toContainText('24 tokens');
});
test('inspect the same text with special tokens disabled on a phone', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 740 });
	await page.goto('./chat-templates/#ids');
	const panel = page.getByRole('group', { name: 'Readouts' });
	await expect(panel).toContainText('37 IDs');
	await expect(panel).toContainText('<|im_start|>');
	await page.getByRole('switch').click();
	await expect(panel).toContainText('66 IDs');
	await page.getByRole('slider').press('End');
	await expect(panel).toContainText('65');
	await page.getByRole('switch').click();
	await expect(panel).toContainText('36');
});
test('without an assistant prefix the model writes one first', async ({ page }) => {
	await page.goto('./chat-templates/#cue');
	const stage = page.locator('.stage');
	await expect(stage).toContainText('37 IDs');
	await page.getByRole('switch').click();
	await expect(stage).toContainText('33 IDs');
	await expect(stage).toContainText('writes the missing cue');
});
test('history changes the recorded answer and the room available', async ({ page }) => {
	await page.goto('./chat-templates/#history');
	const stage = page.locator('.stage');
	await expect(stage).toContainText('Paris.');
	await page.getByRole('switch').click();
	await expect(stage).not.toContainText('Paris.');
	await page.getByRole('switch').click();
	await page.getByRole('button', { name: 'Next step' }).click();
	await expect(stage).toContainText('Paris…');
	await page.getByRole('radio', { name: '128 slots' }).click();
	await expect(stage).toContainText('Paris.');
});
