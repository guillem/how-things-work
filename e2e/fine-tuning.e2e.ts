import { expect, test } from '@playwright/test';
test('hide the tuned reply and build a labelled chat example', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('./fine-tuning/');
	const stage = page.locator('.stage');
	await expect(stage).toContainText('Right lesson');
	const reveal = page.getByRole('switch', { name: 'Show the tuned answer' });
	await reveal.click();
	await expect(stage).toContainText('Which label do you expect?');
	await expect(stage).not.toContainText('Want Memory');
	await expect(stage).not.toContainText('Allow space for weights');
	await reveal.click();
	await expect(stage).toContainText('Memory | Allow space');
	await page.getByRole('button', { name: 'Next step', exact: true }).click();
	const turn = page.getByRole('slider', { name: 'Build the conversation' });
	await turn.press('Home');
	await expect(stage).toContainText('Answer to learn goes here');
	await turn.press('End');
	await expect(stage).toContainText('Memory | Allow space');
	await page.getByRole('button', { name: 'Next step', exact: true }).click();
	await expect(stage).toContainText('94.57%');
	await page.getByRole('slider', { name: 'Next answer token' }).press('End');
	await expect(stage).toContainText('0.00274');
});
test('replay the first two checkpoints and catch rising validation loss', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('./fine-tuning/#train');
	const panel = page.getByRole('group', { name: 'Readouts' });
	const pass = page.getByRole('slider', { name: 'Passes through the data' });
	await pass.press('ArrowLeft');
	await expect(panel).toContainText('Files | Check the repository');
	await pass.press('ArrowRight');
	await expect(panel).toContainText('Memory | Allow space');
	await page.getByRole('button', { name: 'Next step', exact: true }).click();
	await page.getByRole('switch', { name: 'Close view of trained checkpoints' }).click();
	await expect(panel).toContainText('0.09664');
	await pass.press('ArrowRight');
	await expect(panel).toContainText('0.10920');
	await expect(panel).toContainText('0.01221');
});
test('inspect a correct rejection and a mistaken recommendation before grading the set', async ({
	page
}) => {
	await page.setViewportSize({ width: 320, height: 740 });
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('./fine-tuning/#test');
	const panel = page.getByRole('group', { name: 'Readouts' });
	await expect(panel).toContainText('Other | None of these four lessons');
	await expect(panel).toContainText('No label · Cut off at 32');
	await page.getByRole('radio', { name: 'Five examples', exact: true }).click();
	await expect(panel).toContainText('244 vs 87 input tokens');
	await expect(panel).toContainText("Bits | Compare the train's speed");
	await expect(panel).toContainText('Wrong lesson · 15 tokens');
	await expect(panel).toContainText('Other | None of these four lessons');
	await expect(panel).toContainText('Right lesson · 12 tokens');
	await page.getByRole('radio', { name: 'Short prompt', exact: true }).click();
	await expect(panel).toContainText('No label · Cut off at 32');
	await page.getByRole('slider', { name: 'Test question' }).press('End');
	await expect(panel).toContainText('Want Files');
	await expect(panel).toContainText('Memory | Allow space');
	await expect(panel).toContainText('Wrong lesson');
	await page.getByRole('button', { name: 'Next step', exact: true }).click();
	await expect(panel).toContainText('9 of 15');
	await page.getByRole('radio', { name: 'Format', exact: true }).click();
	await expect(panel).toContainText('15 of 15');
});

test('the practice download gives a learner all 80 chats without the held-out answers', async ({
	page
}) => {
	await page.goto('./fine-tuning/#pair');
	const download = page.waitForEvent('download');
	await page.getByRole('link', { name: /Save the 80 training chats/ }).click();
	const saved = await download;
	expect(saved.suggestedFilename()).toBe('routing-practice.jsonl');
	const bytes = (await (await saved.createReadStream()).toArray()) as Uint8Array[];
	const lines = Buffer.concat(bytes).toString().trimEnd().split('\n');
	const actual = lines.map(
		(line) => (JSON.parse(line) as { messages: { role: string; content: string }[] }).messages
	);
	expect(actual).toHaveLength(80);
	expect(new Set(actual.map((row) => row[1].content)).size).toBe(80);
	expect(actual[0].map((m) => m.role)).toEqual(['system', 'user', 'assistant']);
	expect(actual[0][2].content).toBe('Memory | Allow space for weights and the KV cache.');
	expect(actual.flat().map((m) => m.content)).not.toContain(
		'Which train should I take to the coast?'
	);
});
