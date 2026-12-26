import { expect, test } from '@playwright/test';
test.use({ reducedMotion: 'reduce' });
test('a conversion and its original have different files, and the loader needs a matching set', async ({
	page
}) => {
	await page.goto('./model-downloads/');
	const stage = page.locator('.stage');
	await expect(stage).toContainText('26 files');
	await page.getByRole('radio', { name: 'HuggingFaceTB' }).click();
	await expect(stage).toContainText('model.safetensors');
	await expect(stage).toContainText('25 files');
	await page.getByRole('button', { name: 'Next step' }).click();
	await page.getByRole('radio', { name: 'Weights only' }).click();
	await expect(stage).toContainText('Convert first');
	await page.getByRole('radio', { name: 'Transformers' }).click();
	await expect(stage).toContainText('Missing files');
	await page.getByRole('radio', { name: 'Six files' }).click();
	await expect(stage).toContainText('Ready');
});
test('the optional commands pin the same file and keep the final run offline', async ({ page }) => {
	const requests: string[] = [];
	page.on('request', (req) => {
		if (req.url().includes('huggingface.co/') || req.url().endsWith('.gguf'))
			requests.push(req.url());
	});
	// Capture only writes made by this page. Never overwrite the reader’s own clipboard.
	await page.addInitScript(() =>
		Object.defineProperty(navigator, 'clipboard', {
			value: {
				writeText: (text: string) => {
					document.body.dataset.copied = text;
					return Promise.resolve();
				}
			}
		})
	);
	await page.goto('./model-downloads/#preview');
	const code = page.locator('pre code');
	await expect(code).toContainText('--dry-run');
	await page.getByRole('button', { name: 'Copy command' }).click();
	await expect(page.getByText('Copied', { exact: true })).toBeVisible();
	expect(await page.locator('body').getAttribute('data-copied')).toBe(await code.textContent());
	await page.getByRole('button', { name: 'Next step' }).click();
	await expect(code).not.toContainText('--dry-run');
	await expect(code).toContainText('09816acd5d99df7be770d85ea30822623dab342c');
	await expect(page.locator('.stage')).toContainText('7.35 s');
	await page.getByRole('slider').press('Home');
	await expect(page.locator('.stage')).toContainText('73.51 s');
	await page.keyboard.press('End');
	await page.goto('./model-downloads/#offline');
	await expect(code).toContainText('HF_HUB_OFFLINE=1');
	await expect(code).toContainText('llama-cli');
	await expect(code).toContainText('SmolLM2-135M-Instruct-Q4_0.gguf');
	expect(requests).toEqual([]);
});
test('a cached download works offline on a phone, a missing one needs the network', async ({
	page
}) => {
	await page.setViewportSize({ width: 320, height: 740 });
	await page.goto('./model-downloads/#cache');
	const readings = page.getByRole('group', { name: 'Readouts' });
	await expect(readings).toContainText('Cache hit');
	await page.getByRole('radio', { name: 'Q8_0' }).click();
	await expect(readings).toContainText('Offline miss');
	await page.getByLabel('Offline', { exact: true }).click();
	await expect(readings).toContainText('144.8 MB');
	await expect(readings).toContainText('236.7 MB');
});
