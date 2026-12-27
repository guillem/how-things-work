import { expect, test } from '@playwright/test';

const path = './?path=language-models';
const essentials = path + '&route=essentials';
test.beforeEach(async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
});

test('the map follows a recorded token, then Essentials can start from the same shelf', async ({
	page
}) => {
	await page.goto(path);
	const map = page.getByRole('group', { name: 'How a reply forms' });
	await expect(map).toContainText('Japan');
	await map.getByRole('button', { name: 'Look up' }).click();
	await expect(map).toContainText('Row 3085 → 576 numbers');
	await map.getByRole('button', { name: 'Chances' }).click();
	await expect(map).toContainText('Tokyo 72%');
	await expect(map).toContainText('Kyoto 6%');
	await map.getByRole('button', { name: 'Choose' }).click();
	await expect(map).toContainText('The capital of Japan is Tokyo.');
	const picker = page.getByRole('navigation', { name: 'Choose a reading route' });
	await picker.getByRole('link', { name: /Essentials/ }).click();
	await expect(page).toHaveURL(/path=language-models&route=essentials$/);
	await expect(page.getByText(/Reading path · 22 stops/)).toContainText('100 steps');
	await expect(page.getByRole('link', { name: /Speculative decoding/ })).toHaveCount(0);
	await page.getByRole('link', { name: /Start here.*ask a chatbot/ }).click();
	await expect(page).toHaveURL(/how-chatbots-answer\/\?route=essentials$/);
	await page.getByRole('button', { name: 'Next step', exact: true }).press('End');
	await page.getByRole('link', { name: /Essentials.*How machines learn/ }).click();
	await expect(page).toHaveURL(/learning-from-data\/\?route=essentials$/);
	await expect(page.getByRole('navigation', { name: 'Path' })).toContainText('Stop 2 of 22');
});

test('the phone goal control leads to the chosen route and the short chat skips the file details', async ({
	page
}) => {
	await page.setViewportSize({ width: 320, height: 740 });
	await page.goto('./how-chatbots-answer/#map');
	await expect(page.getByRole('link', { name: /Next lesson.*How machines/ })).toHaveAttribute(
		'href',
		/learning-from-data\/$/
	);
	await page.getByRole('radio', { name: 'Change replies' }).click();
	await expect(page.getByRole('link', { name: /Or try Build an assistant/ })).toHaveAttribute(
		'href',
		/prompting-and-evaluation\/\?route=assistant$/
	);
	await expect(
		page.getByRole('link', { name: /Change replies.*Prompting and evaluation/ })
	).toHaveAttribute('href', /prompting-and-evaluation\/\?route=change$/);
	await page.getByRole('radio', { name: 'Run it' }).click();
	await expect(page.getByRole('link', { name: /Or try Understand a chat/ })).toContainText(
		'20 min left'
	);
	await page.getByRole('link', { name: /Run it locally.*Downloading a model/ }).click();
	const nav = page.getByRole('navigation', { name: 'Path', exact: true });
	await expect(nav).toContainText('Stop 2 of 7');
	await expect(nav.getByRole('link', { name: /^Next:/ })).toHaveAttribute(
		'href',
		/model-files\/\?route=run$/
	);
	await nav.getByRole('link', { name: 'How a language model works' }).click();
	const picker = page.getByRole('navigation', { name: 'Choose a reading route' });
	await picker.getByRole('link', { name: /Understand a chat.*29 min/ }).click();
	await expect(page.getByText(/Reading path · 3 stops/)).toContainText('29 min');
	await page.getByRole('link', { name: /Resume.*Downloading a model/ }).click();
	await nav.getByRole('link', { name: /^Next:/ }).click();
	await expect(page).toHaveURL(/chat-templates\/\?route=chat$/);
	await expect(nav).toContainText('Stop 3 of 3');
	await expect(nav.getByRole('link', { name: /^Next:/ })).toHaveCount(0);
});

test('changing reading depth keeps the full and shortened bookmarks independent', async ({
	page
}) => {
	await page.goto('./gradient-descent/#momentum');
	await expect(
		page.getByRole('heading', { level: 2, name: /Momentum: carrying speed/ })
	).toBeVisible();
	await page.goto('./gradient-descent/?route=essentials');
	await expect(page.getByText('Essentials · 4 of 13 steps')).toBeVisible();
	const next = page.getByRole('button', { name: 'Next step', exact: true });
	await next.click();
	await expect(page).toHaveURL(/gradient-descent\/\?route=essentials#gradient$/);
	await expect(page.locator('.step > .body')).toContainText('Imagine standing');
	await page.getByText('Go deeper', { exact: true }).click();
	await expect(page.locator('.notes')).toContainText('partial derivatives');
	await page.reload();
	await expect(page.locator('.step > .body')).toContainText('Imagine standing');
	await page.getByRole('link', { name: 'All lessons', exact: true }).click();
	await expect(page).toHaveURL(/gradient-descent\/#momentum$/);
	await page.getByRole('link', { name: 'Try Essentials', exact: true }).click();
	await expect(page).toHaveURL(/route=essentials#gradient$/);
	const back = page
		.getByRole('navigation', { name: 'Path', exact: true })
		.getByRole('link', { name: 'How a language model works' });
	await back.click();
	await expect(page).toHaveURL(/path=language-models&route=essentials$/);
	await page.getByRole('link', { name: /Resume.*Gradient descent/ }).click();
	await expect(page).toHaveURL(/route=essentials#gradient$/);
	await next.press('End');
	await expect(page).toHaveURL(/route=essentials#train$/);
	await back.click();
	await expect(page.getByText('1 of 22 done')).toBeVisible();
	await page.getByRole('link', { name: 'All 31 lessons' }).click();
	await expect(page.getByText('0 of 31 done')).toBeVisible();
	await page.getByRole('link', { name: /Resume.*Gradient descent/ }).click();
	await expect(page).toHaveURL(/gradient-descent\/#momentum$/);
});

test('an advanced scene in a shared URL opens in full, even with an Essentials query', async ({
	page
}) => {
	await page.goto('./gradient-descent/?route=essentials#momentum');
	await expect(page.getByRole('heading', { name: /Momentum: carrying speed/ })).toBeVisible();
	await expect(page.getByRole('navigation', { name: 'Path', exact: true })).toContainText(
		'Stop 4 of 31'
	);
	await expect(page.getByRole('link', { name: 'Try Essentials' })).toHaveAttribute(
		'href',
		/gradient-descent\/\?route=essentials$/
	);
});

test('the same Shakespeare line shows when a counter wins and when practice helps', async ({
	page
}) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('./ngram-text-models/?route=essentials#limits');
	const lab = page.getByRole('group', { name: 'Shakespeare experiment' });
	await expect(lab.getByRole('slider')).toHaveCount(0);
	await lab.getByRole('button', { name: /Line break/ }).click();
	await expect(lab).toContainText('6 of 6 matches');
	await expect(lab).toContainText('1.3%');
	const slider = lab.getByRole('slider', { name: 'Training steps' });
	await slider.press('ArrowRight');
	await expect(lab).toContainText('85.8%');
	await slider.press('End');
	await expect(lab).toContainText('97.4%');
	await expect(page).toHaveURL(/#limits$/);
	await lab.getByRole('button', { name: 'First word' }).click();
	await lab.getByRole('button', { name: '“e”' }).click();
	await expect(lab).toContainText('0 of 3 matches');
	await lab.getByRole('button', { name: '3,000 steps' }).click();
	await expect(lab).toContainText('70.5%');
	await lab.getByRole('button', { name: 'Name', exact: true }).click();
	await lab.getByRole('button', { name: '“S”' }).click();
	await expect(lab).toContainText('1.7%');
	await slider.press('End');
	await expect(lab).toContainText('0.5%');
	await lab.getByRole('button', { name: 'Guess again' }).click();
	await expect(slider).toHaveCount(0);
	await page.getByRole('link', { name: /Next lesson.*Gradient descent/ }).click();
	await expect(page.locator('.step > .body')).toContainText('line break');
});

test('a saved Shakespeare guess opens at the same letter and training step in the larger experiment', async ({
	page
}) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('./ngram-text-models/?route=essentials#limits');
	const lab = page.getByRole('group', { name: 'Shakespeare experiment' });
	await lab.getByRole('button', { name: 'First word' }).click();
	await lab.getByRole('button', { name: '“o”' }).click();
	await lab.getByRole('slider').press('End');
	await lab.getByText('How we compared them').click();
	await lab.getByRole('link', { name: /Inspect character 11 at step 3,000/ }).click();
	await expect(page).toHaveURL(
		/training-a-tiny-language-model\/\?route=essentials&example=11-3000#predict$/
	);
	const values = page.getByRole('group', { name: 'Readouts', exact: true });
	await expect(values).toContainText('“o” · 70.5%');
	await expect(values).toContainText('penalty 0.35');
	await expect(page.getByRole('slider', { name: 'Character', exact: true })).toHaveValue('11');
	await page.reload();
	await expect(values).toContainText('penalty 0.35');
	await page.goto('./training-a-tiny-language-model/?example=39-123#predict');
	await expect(values).toContainText('BAPTISTA:');
	await expect(values).toContainText('1.3%');
});

test('a phone reader can reveal the formulas without resetting the diagram', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('./transformers/?route=essentials#weights');
	const values = page.getByRole('group', { name: 'Readouts', exact: true });
	await expect(values).toContainText('animal 92.2%');
	await expect(values).toContainText('All the shares add up to 100%');
	await page.getByRole('slider', { name: /Token asking/ }).press('ArrowRight');
	await expect(values).toContainText('“was”');
	const open = page.getByText('Go deeper', { exact: true });
	await open.click();
	await expect(values).toContainText('Σ weights = 1.000');
	await expect(values).toContainText('“was”');
	await open.click();
	await expect(values).toContainText(/animal 71\.\d%/);
	await expect(values).not.toContainText('Σ');
	await page.goto('./gradient-descent/?route=essentials#gradient');
	await expect(values).toContainText('Slope to the right');
	await open.click();
	await expect(values).toContainText('∂L/∂a');
	await page.getByRole('button', { name: 'Next step', exact: true }).click();
	await expect(values).toContainText('learning rate');
	await expect(values).not.toContainText('∂L');
});

test('a prediction offers feedback and the reader can return to the full maths at the same scene', async ({
	page
}) => {
	await page.goto('./transformers/?route=essentials#weights');
	const prediction = page.getByRole('group', { name: 'Make a prediction' });
	await prediction.getByRole('button', { name: /chance of writing/ }).click();
	await expect(prediction).toContainText('Try a different choice');
	await expect(prediction).toContainText('remaining layers');
	await prediction.getByRole('button', { name: 'Try again' }).click();
	await expect(prediction).not.toContainText('remaining layers');
	await prediction.getByRole('button', { name: /share of this head/ }).press('Enter');
	await expect(prediction).toContainText('Correct.');
	await page.getByRole('link', { name: 'Full lesson at this step' }).click();
	await expect(page).toHaveURL(/transformers\/#weights$/);
	await expect(page.locator('.step > .body')).toContainText('exponential');
	await page.getByRole('link', { name: 'Read this step in Essentials' }).click();
	await expect(page).toHaveURL(/transformers\/\?route=essentials#weights$/);
	await page.getByRole('button', { name: 'Next step', exact: true }).press('End');
	await page.getByText('Optional lessons · 3').click();
	await expect(page.getByRole('link', { name: /Tokenization.*byte-pair.*→/ })).toHaveAttribute(
		'href',
		/tokenization\/$/
	);
	await page.getByRole('link', { name: /Next lesson.*Training a tiny language model/ }).click();
	await expect(page.locator('.step > .body')).toContainText('BAPTISTA');
});

test('the final help desk asks for a decision and points back to the evidence', async ({
	page
}) => {
	await page.goto(essentials);
	await page.getByRole('link', { name: /Essentials.*Agent harnesses/ }).click();
	await page.getByRole('button', { name: 'Next step', exact: true }).press('End');
	const q = page.getByRole('group', { name: 'Make a prediction' });
	for (const choice of ['Look it up', 'Change the prompt', 'Fine-tune', 'Call a tool']) {
		if (choice !== 'Look it up') await page.getByRole('button', { name: /Next case/ }).click();
		await expect(q).not.toContainText('Correct.');
		await q.getByRole('button', { name: choice }).click();
		await expect(q).toContainText('Correct.');
	}
	await page.getByRole('link', { name: 'Follow the result back' }).click();
	await expect(page).toHaveURL(/tool-calling\/\?route=essentials#return$/);
	await expect(page.locator('.step > .body')).toContainText('90 MiB');
});
