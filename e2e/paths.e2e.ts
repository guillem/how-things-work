import { expect, test } from '@playwright/test';

const title = 'How a language model works';

test(
	'a reader can follow the language-model path and return to searching',
	{ tag: '@smoke' },
	async ({ page }) => {
		await page.goto('./');
		const button = page.getByRole('button', { name: title, exact: true });
		await button.click();
		await expect(page).toHaveURL(/\/\?path=language-models$/);
		await expect(button).toHaveAttribute('aria-pressed', 'true');
		const reading = page.getByRole('region', { name: title, exact: true });
		await expect(reading).toContainText(
			'Start with a short chat. Follow its words through a model, or jump to chapter 5 to run one locally. In chapter 7, compare real replies before and after fine-tuning.'
		);
		for (const chapter of [
			'First predictions',
			'The network',
			'The model',
			'Training and serving',
			'Files from Hugging Face',
			'Running locally',
			'Teaching a task',
			'Building an assistant'
		]) {
			await expect(reading.getByRole('heading', { name: chapter, exact: true })).toBeVisible();
		}
		await expect(page.getByRole('region', { name: 'Biology', exact: true })).toHaveCount(0);
		const start = reading.getByRole('link', {
			name: /Start here · 9 min What happens when you ask a chatbot/
		});
		await expect(start).toHaveAttribute('href', /\/how-chatbots-answer\/$/);
		const cards = reading.getByRole('region').getByRole('link');
		await expect(cards).toHaveCount(31);
		await expect(cards.first()).toContainText('What happens when you ask a chatbot?');
		await expect(cards.nth(1)).toContainText('How machines learn from examples');
		await expect(cards.nth(16)).toContainText('Speculative decoding');
		await expect(cards.nth(17)).toContainText('Downloading a model from Hugging Face');
		await expect(cards.nth(22)).toContainText('Running a language model locally');
		await expect(cards.nth(23)).toContainText('Prompting and evaluation');
		await expect(cards.nth(24)).toContainText('Supervised fine-tuning');
		await expect(cards.nth(29)).toContainText('Tool calling and AI agents');
		await expect(cards.last()).toContainText('Agent harnesses');
		const titles = await cards.allTextContents();
		expect(titles.findIndex((text) => text.includes('How language models write'))).toBeLessThan(
			titles.findIndex((text) => text.includes('Tokenization & byte-pair encoding'))
		);
		await expect(reading.getByText('0 of 31 done', { exact: true })).toBeVisible();
		await expect(page.getByText(/^Showing \d+/)).toHaveCount(0);
		await page.reload();
		await expect(cards).toHaveCount(31);
		await expect(button).toHaveAttribute('aria-pressed', 'true');
		await button.click();
		await expect(page).toHaveURL(/\/how-things-work\/$/);
		await expect(page.getByRole('region', { name: 'Biology', exact: true })).toBeVisible();
		await button.click();
		await page.getByRole('searchbox', { name: 'Search the explainers' }).fill('Photosynth');
		await expect(page).toHaveURL(/\/\?q=Photosynth$/);
		await expect(reading).toHaveCount(0);
		await expect(button).toHaveAttribute('aria-pressed', 'false');
		await expect(page.getByRole('link', { name: /how photosynthesis works/i })).toBeVisible();
	}
);

test('the wide sidebar puts Path above Area', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 1000 });
	await page.goto('./');
	const path = page.getByRole('group', { name: 'Path', exact: true });
	const area = page.getByRole('group', { name: 'Area', exact: true });
	await expect(path).toBeVisible();
	await expect(area).toBeVisible();
	const pathBox = (await path.boundingBox())!;
	const areaBox = (await area.boundingBox())!;
	expect(pathBox.y + pathBox.height).toBeLessThanOrEqual(areaBox.y);
});

test('explainer paths give chapter, position, neighbours and shared progress', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('./gradient-descent/');
	const nav = page.getByRole('navigation', { name: 'Path', exact: true });
	await expect(nav.getByRole('link', { name: title, exact: true })).toBeVisible();
	await expect(nav).toContainText('The network');
	await expect(nav).toContainText('Stop 4 of 31');
	await expect(
		nav.getByRole('link', { name: 'Next: Neural networks and backpropagation', exact: true })
	).toHaveAttribute('href', /\/neural-networks\/$/);
	await nav
		.getByRole('link', { name: 'Previous: Counting machines that write', exact: true })
		.click();
	await expect(page).toHaveURL(/\/ngram-text-models\/$/);
	await expect(nav).toContainText('Stop 3 of 31');
	await page.goto('./learning-from-data/');
	await expect(nav).toContainText('Stop 2 of 31');
	await expect(nav.getByRole('link', { name: /^Previous:/ })).toHaveAttribute(
		'href',
		/\/how-chatbots-answer\/$/
	);
	await expect(
		nav.getByRole('link', { name: 'Next: Counting machines that write', exact: true })
	).toBeVisible();
	await page.goto('./how-chatbots-answer/');
	await expect(nav).toContainText('Stop 1 of 31');
	await expect(nav).toContainText('How does a chatbot use earlier words to predict the next one?');
	await expect(nav.getByRole('link', { name: /^Previous:/ })).toHaveCount(0);
	await expect(
		nav.getByRole('link', { name: 'Next in order: How machines learn from examples', exact: true })
	).toHaveAttribute('href', /\/learning-from-data\/$/);
	await page.goto('./speculative-decoding/');
	await expect(nav).toContainText('Stop 17 of 31');
	await expect(nav.getByRole('link', { name: /^Next:/ })).toHaveAttribute(
		'href',
		/\/model-downloads\/$/
	);
	await expect(nav.getByRole('link', { name: /^Previous:/ })).toHaveAttribute(
		'href',
		/\/kv-cache-inference\/$/
	);
	await page.goto('./local-inference/');
	await expect(nav).toContainText('Stop 23 of 31');
	await expect(nav.getByRole('link', { name: /^Next:/ })).toHaveAttribute(
		'href',
		/\/prompting-and-evaluation\/$/
	);
	await expect(nav.getByRole('link', { name: /^Previous:/ })).toHaveAttribute(
		'href',
		/\/chat-templates\/$/
	);
	await page.goto('./tool-calling/');
	await expect(nav).toContainText('Stop 30 of 31');
	await expect(nav.getByRole('link', { name: /^Next:/ })).toHaveAttribute(
		'href',
		/\/agent-harnesses\/$/
	);
	await expect(nav.getByRole('link', { name: /^Previous:/ })).toHaveAttribute(
		'href',
		/\/structured-output\/$/
	);
	await nav.getByRole('link', { name: /^Next:/ }).click();
	await expect(nav).toContainText('Stop 31 of 31');
	await expect(nav.getByRole('link', { name: /^Previous:/ })).toHaveAttribute(
		'href',
		/\/tool-calling\/$/
	);
	await expect(nav.getByRole('link', { name: /^Next:/ })).toHaveCount(0);
	await nav.getByRole('link', { name: title, exact: true }).click();
	await expect(page).toHaveURL(/\/\?path=language-models$/);
	const reading = page.getByRole('region', { name: title, exact: true });
	const first = reading.getByRole('region').getByRole('link').first();
	await first.click();
	await expect(page).toHaveURL(/\/how-chatbots-answer\/(#.*)?$/);
	// Wait for the interactive explainer to mount before using its keyboard shortcut.
	await expect(page.getByRole('button', { name: 'Next step', exact: true })).toBeEnabled();
	await page.keyboard.press('End');
	await expect(page.getByRole('button', { name: 'Next step', exact: true })).toBeDisabled();
	await nav.getByRole('link', { name: title, exact: true }).click();
	await expect(reading.getByText('1 of 31 done', { exact: true })).toBeVisible();
	await expect(first).toContainText('Done');
	await page.goto('./photosynthesis/');
	await expect(page.getByRole('heading', { level: 1 })).toContainText('photosynthesis');
	await expect(nav).toHaveCount(0);
});

test('direct path queries override shelf filters and unknown paths are dropped', async ({
	page
}) => {
	await page.goto('./?path=language-models&q=Photosynth&area=biology&level=1');
	await expect(page).toHaveURL(/\/\?path=language-models$/);
	await expect(
		page.getByRole('region', { name: title, exact: true }).getByRole('region').getByRole('link')
	).toHaveCount(31);
	await page
		.getByRole('group', { name: 'Area', exact: true })
		.getByRole('button', { name: /^Biology/ })
		.click();
	await expect(page).toHaveURL(/\/\?area=biology$/);
	await expect(page.getByRole('region', { name: title, exact: true })).toHaveCount(0);
	await page.getByRole('button', { name: title, exact: true }).click();
	await expect(page).toHaveURL(/\/\?path=language-models$/);
	await page
		.getByRole('group', { name: 'Level', exact: true })
		.getByRole('button', { name: /^Level 3/ })
		.click();
	await expect(page).toHaveURL(/\/\?level=3$/);
	await expect(page.getByRole('region', { name: title, exact: true })).toHaveCount(0);
	await page.goto('./?path=unknown-path');
	await expect(page).toHaveURL(/\/how-things-work\/$/);
	await expect(page.getByRole('region', { name: 'Biology', exact: true })).toBeVisible();
});

test('the path stays available on a phone while shelf filters are folded', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('./?path=language-models');
	const button = page.getByRole('button', { name: title, exact: true });
	await expect(button).toBeVisible();
	await expect(button).toHaveAttribute('aria-pressed', 'true');
	await expect(
		page.getByRole('group', { name: 'Area', exact: true }).getByRole('button').first()
	).toBeHidden();
	await expect(
		page.getByRole('group', { name: 'Level', exact: true }).getByRole('button').first()
	).toBeHidden();
});

test('jump straight to the practical chapters by keyboard on a narrow phone', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 740 });
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('./?path=language-models');
	const reading = page.getByRole('region', { name: title, exact: true });
	const jumps = reading.getByRole('navigation', { name: 'Jump to a chapter' });
	await expect(jumps.getByRole('button')).toHaveCount(8);
	await expect(reading).toContainText('31 stops · 8 h 5 min');
	const download = jumps.getByRole('button', { name: /Files from Hugging Face/ });
	await expect(download).toContainText('34 min');
	await expect(jumps.getByRole('button', { name: /Running locally/ })).toContainText('34 min');
	await expect(jumps.getByRole('button', { name: /Teaching a task/ })).toContainText('54 min');
	await expect(jumps.getByRole('button', { name: /Building an assistant/ })).toContainText(
		'57 min'
	);
	await download.press('Enter');
	const heading = reading.getByRole('heading', { name: 'Files from Hugging Face', exact: true });
	await expect(heading).toBeFocused();
	await expect(heading).toBeInViewport({ ratio: 1 });
	expect((await heading.boundingBox())!.y).toBeGreaterThanOrEqual(
		(await page.locator('.site-header').boundingBox())!.height
	);
	await page.keyboard.press('Tab');
	const first = reading.getByRole('link', { name: /Downloading a model from Hugging Face/i });
	await expect(first).toBeFocused();
	await first.press('Enter');
	const nav = page.getByRole('navigation', { name: 'Path', exact: true });
	await expect(nav).toContainText('Stop 18 of 31');
	for (const slug of [
		'model-files',
		'weight-quantization',
		'local-model-memory',
		'chat-templates',
		'local-inference',
		'prompting-and-evaluation',
		'fine-tuning',
		'lora-adapters',
		'qlora',
		'retrieval-augmented-generation',
		'structured-output',
		'tool-calling',
		'agent-harnesses'
	]) {
		await nav.getByRole('link', { name: /^Next:/ }).click();
		await expect(page).toHaveURL(new RegExp('/' + slug + '/$'));
		await expect(page.getByRole('button', { name: 'Next step', exact: true })).toBeEnabled();
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
			320
		);
		if (slug === 'local-inference') await expect(nav).toContainText('Stop 23 of 31');
	}
	await expect(nav).toContainText('Stop 31 of 31');
});

test('download, cache and generation terms find their lessons in the catalogue', async ({
	page
}) => {
	await page.goto('./');
	const search = page.getByRole('searchbox', { name: 'Search the explainers' });
	for (const [term, title] of [
		['HuggingFace', 'Downloading a model from Hugging Face'],
		['GGUF', 'Inside a model file'],
		['Safetensors', 'Inside a model file'],
		['Q4_0', 'Weight quantization'],
		['quantization', 'Weight quantization'],
		['VRAM', 'Will the model fit?'],
		['context window', 'Will the model fit?'],
		['k-v caches', 'Serving a language model: the KV cache'],
		['KV caches', 'Serving a language model: the KV cache'],
		['key-value cache', 'Serving a language model: the KV cache'],
		['looping', 'How language models write'],
		['repetition', 'How language models write'],
		['prefill', 'Running a language model locally'],
		['generation loop', 'Running a language model locally'],
		['decode loop', 'Running a language model locally'],
		['chat template', 'From chat messages to tokens'],
		['local AI', 'Running a language model locally'],
		['chatbot', 'What happens when you ask a chatbot?'],
		['prompting', 'Prompting and evaluation'],
		['SFT', 'Supervised fine-tuning'],
		['finetuning', 'Supervised fine-tuning'],
		['fine tune', 'Supervised fine-tuning'],
		['LoRA', 'LoRA adapters'],
		['QLoRA', 'QLoRA and training memory'],
		['RAG', 'Retrieval-augmented generation (RAG)'],
		['JSON', 'Structured output and JSON'],
		['tool calling', 'Tool calling and AI agents'],
		['agent harness', 'Agent harnesses'],
		['coding agent', 'Agent harnesses']
	]) {
		await search.fill(term);
		await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
	}
});

test('a reader can follow a four-bit weight to cache memory and compare the results', async ({
	page
}) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('./weight-quantization/#cost');
	await page.getByRole('link', { name: 'keys and values', exact: true }).click();
	await expect(page).toHaveURL(/\/local-model-memory\/#pair$/);
	await expect(page.locator('.stage')).toContainText('22.5 KiB');
	await page.getByRole('link', { name: /Compare the same reply/ }).click();
	await expect(page).toHaveURL(/\/kv-cache-inference\/#same$/);
	await expect(page.locator('.stage')).toContainText('the same 58 characters');
});

test('a phone reader can distinguish the decode loop from repeating a phrase', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('./local-inference/#decode');
	const slider = page.getByRole('slider');
	const readouts = page.getByRole('group', { name: 'Readouts' });
	await slider.press('Home');
	await expect(readouts).toContainText(/Cached positions\s*37\b/);
	await slider.press('ArrowRight');
	await expect(readouts).toContainText(/Cached positions\s*38\b/);
	await expect(readouts).toContainText('The capital');
	await page.getByRole('link', { name: /stuck repeating itself/ }).click();
	await expect(page).toHaveURL(/\/language-models\/#greedy$/);
	await expect(readouts).toContainText(/a place of chaos.*a place of chaos/s);
	await page.getByRole('link', { name: 'compare several runs' }).click();
	await expect(page).toHaveURL(/\/language-models\/#compare$/);
	await expect(readouts).toContainText('elf');
});

test('resume an earlier local run and offer the first practical task on completion', async ({
	page
}) => {
	await page.setViewportSize({ width: 320, height: 740 });
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('./local-inference/#decode');
	const path = page
		.getByRole('navigation', { name: 'Path', exact: true })
		.getByRole('link', { name: title, exact: true });
	await path.click();
	const resume = page.getByRole('link', { name: /Resume.*Running a language model locally/ });
	await expect(resume).toHaveAttribute('href', /\/local-inference\/#decode$/);
	await resume.click();
	await expect(page).toHaveURL(/\/local-inference\/#decode$/);
	await expect(page.getByRole('button', { name: 'Next step', exact: true })).toBeEnabled();
	await page.keyboard.press('End');
	await expect(page.getByRole('button', { name: 'Next step', exact: true })).toBeDisabled();
	await path.click();
	await expect(
		page.getByRole('link', { name: /Up next.*Prompting and evaluation/ })
	).toHaveAttribute('href', /\/prompting-and-evaluation\/$/);
	const jump = page.getByRole('button', { name: /Teaching a task/ });
	await jump.press('Enter');
	const heading = page.getByRole('heading', { name: 'Teaching a task', exact: true });
	await expect(heading).toBeFocused();
	await expect(heading).toHaveAccessibleDescription(
		'Can a small model learn to recommend the right lesson for a new question?'
	);
	await page.keyboard.press('Tab');
	await expect(page.getByRole('link', { name: /Level 1.*Prompting and evaluation/ })).toBeFocused();
});
