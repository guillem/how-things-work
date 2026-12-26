import { expect, test } from '@playwright/test';
test.use({ reducedMotion: 'reduce' });
test('precision carries into the cache and occupied slots stop at the current capacity', async ({
	page
}) => {
	await page.goto('./local-model-memory/#pair');
	const stage = page.locator('.stage');
	await expect(stage).toContainText('22.5 KiB');
	await page.getByRole('radio', { name: /FP32/ }).click();
	await expect(stage).toContainText('45 KiB');
	await page.getByRole('button', { name: 'Next step' }).click();
	await expect(stage).toContainText('45 MiB');
	await page.getByRole('radio', { name: /Qwen/ }).click();
	const context = page.getByRole('slider', { name: /Context slots/ });
	await context.press('End');
	await page.getByRole('slider', { name: /Tokens already/ }).press('End');
	await expect(stage).toContainText('3.5 GiB');
	await page.getByRole('radio', { name: /SmolLM/ }).click();
	await expect(stage).toContainText('8,192 of 8,192');
	await context.press('Home');
	await expect(stage).toContainText('512 of 512');
});
test('solve the split, then run out of memory with a longer chat', async ({ page }) => {
	await page.goto('./local-model-memory/#budget');
	const stage = page.locator('.stage');
	await expect(stage).toContainText('Over VRAM budget');
	await expect(stage).toContainText('9–10');
	const gpu = page.getByRole('slider', { name: /Layers on GPU/ });
	for (let i = 0; i < 4; i++) await gpu.press('ArrowLeft');
	await expect(stage).toContainText('Within budget');
	await page.getByRole('slider', { name: /Context slots/ }).press('End');
	await expect(stage).toContainText('No layer split fits');
});
test('a shared pool is counted once even at full GPU offload on a phone', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 740 });
	await page.goto('./local-model-memory/#shared');
	const readouts = page.getByRole('group', { name: 'Readouts' });
	await expect(readouts).toContainText('300.45 MiB over');
	await page.getByRole('slider', { name: /Layers on GPU/ }).press('End');
	await expect(readouts).toContainText('300.45 MiB over');
	await page.getByRole('slider', { name: /Free shared memory/ }).press('End');
	await expect(page.locator('.stage')).toContainText('Within budget');
});
