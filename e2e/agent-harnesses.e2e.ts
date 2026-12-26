import { expect, test, type Page } from '@playwright/test';
import recordings from '../src/routes/agent-harnesses/recordings.json' with { type: 'json' };

test.use({ reducedMotion: 'reduce' });
const stage = (page: Page) => page.locator('.stage svg > g:not([data-leaving])');
const choose = (page: Page, name: string) => page.getByRole('radio', { name, exact: true }).click();
const next = (page: Page) => page.getByRole('button', { name: 'Next step', exact: true }).click();

test('the same question goes to three harnesses with different context and results', async ({
	page
}) => {
	await page.goto('./tool-calling/#loop');
	await page.getByRole('link', { name: 'agent harness', exact: true }).click();
	await expect(page).toHaveURL(/\/agent-harnesses\/$/);
	const scene = stage(page);
	await expect(scene).toContainText('59.33 MiB');
	await expect(scene).toContainText('92.16 MiB');
	const replies = page.getByRole('switch', { name: 'Show full replies' });
	await replies.click();
	await expect(scene).toContainText('135M / 22.5KiB = 59.33MiB');
	await expect(scene).toContainText('90 MiB.');
	await expect(scene).toContainText('needs 90.0 MiB');
	await expect(scene).toContainText('Edited file · 92.16 MiB · Fail');
	await choose(page, '1,024');
	await expect(scene).toContainText('per slot for 1024 slots.');
	await replies.click();
	await choose(page, '8,192');
	await expect(scene).toContainText('Edited · Pass');
	await expect(scene).toContainText('180 MiB');
	await next(page);
	await expect(scene).toContainText('edit_constants');
	await expect(scene).toContainText('expected 180.0 MiB');
	await choose(page, 'Chat');
	await expect(scene).toContainText('94 tokens');
	await expect(scene).not.toContainText('edit_constants');
	await choose(page, 'Calculator');
	await expect(scene).toContainText('276 tokens');
	await next(page);
	await expect(scene).toContainText('180 MiB');
	await expect(scene).toContainText('File unchanged · 204.8 MiB');
});

test('refusing the write keeps the file intact and a retry is only available after a failure', async ({
	page
}) => {
	await page.goto('./agent-harnesses/#permission');
	const scene = stage(page);
	await expect(scene).toContainText('The cache.js file is unchanged.');
	const permit = page.getByRole('switch', { name: 'Allow this write' });
	await permit.click();
	await expect(scene).toContainText('Write allowed');
	await expect(scene).toContainText('90.0 MiB');
	await permit.click();
	await expect(scene).toContainText('Write denied');
	await page.goto('./agent-harnesses/#retry');
	await expect(scene).toContainText('returned 92.16');
	const again = page.getByRole('switch', { name: 'Ask for one retry' });
	await again.click();
	await expect(scene).toContainText('Same edit · stop before writing');
	await choose(page, '8,192');
	await expect(again).toBeDisabled();
	await expect(scene).toContainText('All tests passed · stop');
});

test('the learner can repair the conversion and catch compensating errors', async ({ page }) => {
	await page.goto('./agent-harnesses/#tests');
	const scene = stage(page);
	await expect(scene).toContainText('92.16');
	await choose(page, 'Original');
	await expect(scene).toContainText('102.4');
	await choose(page, 'Your edit');
	const unit = page.getByRole('slider', { name: 'KiB per MiB' });
	const rate = page.getByRole('slider', { name: 'KiB per slot' });
	for (let i = 0; i < 3; i++) await unit.press('ArrowRight');
	await expect(unit).toHaveAttribute('aria-valuetext', '1,024');
	await expect(scene).toContainText('3 of 3 pass');
	await expect(scene).toContainText('Both correct');
	await rate.press('End');
	await expect(scene).toContainText('0 of 3 pass');
	await unit.press('End');
	await expect(scene).toContainText('3 of 3 pass');
	await expect(scene).toContainText('Check units');
	await choose(page, 'Qwen’s edit');
	await expect(scene).toContainText('0 of 3 pass');
	await choose(page, '8,192');
	await expect(scene).toContainText('Both correct');
	await expect(unit).toBeDisabled();
	await expect(unit).toHaveAttribute('aria-valuetext', '1,024');
});

test('on a phone a shorter handoff changes the verdict and the transcript preserves the tool result', async ({
	page
}) => {
	await page.setViewportSize({ width: 320, height: 740 });
	await page.goto('./agent-harnesses/#handoff');
	const panel = page.getByRole('group', { name: 'Readouts' });
	await expect(panel).toContainText(/Reviewer’s reply\s*PASS/);
	await choose(page, 'Both');
	await expect(panel).toContainText('FAIL: cacheMiB(4096)');
	await expect(panel).toContainText('Disagrees');
	await choose(page, 'Log only');
	await expect(panel).toContainText(/Reviewer’s reply\s*FAIL/);
	await expect(panel).toContainText('Agrees');
	await next(page);
	await expect(panel).toContainText('"kib_per_mib": 1000');
	const step = page.getByRole('slider', { name: 'Message in the run' });
	await step.press('ArrowRight');
	await expect(panel).toContainText('returned 92.16, expected 90.0 MiB');
	await step.press('End');
	await expect(panel).toContainText('needs 90.0 MiB');
	await choose(page, 'Chat');
	await expect(panel).toContainText('59.33MiB');
	await expect(stage(page)).toContainText('Message 2 of 2');
	await choose(page, 'Calculator');
	await expect(stage(page)).toContainText('Message 4 of 4');
	await expect(panel).toContainText('the cache needs 90 MiB.');
	const link = page.getByRole('link', { name: /Save all three experiments/ });
	await expect(link).toHaveAttribute('href', './runs.json');
	const download = page.waitForEvent('download');
	await link.click();
	const saved = await download;
	expect(saved.suggestedFilename()).toBe('agent-harnesses.json');
	const bytes = (await (await saved.createReadStream()).toArray()) as Uint8Array[];
	expect(JSON.parse(Buffer.concat(bytes).toString())).toEqual(recordings);
});
