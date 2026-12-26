import { expect, test, type Page } from '@playwright/test';
import { installPausedClock } from './play';

const stepTitle = (page: Page) => page.locator('aside h2');

/** Navigate and wait until the page is hydrated (the scene is rendered client-side only). */
async function open(page: Page, url: string) {
	await page.goto(url);
	await expect(page.locator('.stage svg > g:not([data-leaving])')).toBeAttached();
}

test('a failed diagram download leaves the text readable and reloads the same step', async ({
	page
}) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	const errors: string[] = [];
	page.on('pageerror', (error) => errors.push(error.message));
	await open(page, './photosynthesis/#leaf');
	// Jump beyond the next, possibly prefetched, diagram.
	await page.route('**/*.js', (route) => route.abort());
	await page.keyboard.press('End');
	await expect(stepTitle(page)).toHaveText('Why it matters');
	await expect(page.getByRole('alert')).toContainText('diagram');
	await expect(page.locator('.stage')).not.toContainText('upper epidermis');
	await page.unroute('**/*.js');
	await page.getByRole('button', { name: 'Reload this step' }).click();
	await expect(page).toHaveURL(/#bigpicture$/);
	await expect(stepTitle(page)).toHaveText('Why it matters');
	await expect(page.locator('.stage svg')).toContainText('sunlight');
	await expect(page.getByRole('alert')).toHaveCount(0);
	expect(errors).toEqual([]);
});

test(
	'steps through the explainer with buttons and keyboard',
	{ tag: '@smoke' },
	async ({ page }) => {
		await open(page, './photosynthesis/');
		await expect(stepTitle(page)).toHaveText(/sunlight, water and air/i);

		await page.getByRole('button', { name: 'Next step' }).click();
		await expect(stepTitle(page)).toHaveText(/inside the leaf/i);
		await expect(page).toHaveURL(/#leaf$/);

		await page.keyboard.press('ArrowRight');
		await expect(stepTitle(page)).toHaveText(/chloroplast/i);
		await page.keyboard.press('ArrowLeft');
		await expect(stepTitle(page)).toHaveText(/inside the leaf/i);

		await page.keyboard.press('End');
		await expect(stepTitle(page)).toHaveText(/why it matters/i);
		await expect(page.getByRole('button', { name: 'Next step' })).toBeDisabled();
		await page.keyboard.press('Home');
		await expect(stepTitle(page)).toHaveText(/sunlight, water and air/i);
	}
);

test('after opening a deep link, the step buttons still move between steps', async ({ page }) => {
	await open(page, './photosynthesis/#pigments');
	await page.getByRole('button', { name: 'Next step' }).click();
	await expect(stepTitle(page)).toHaveText(/catching a photon/i);
	await expect(page).toHaveURL(/#antenna$/);
	await page.getByRole('button', { name: 'Previous step' }).click();
	await page.getByRole('button', { name: 'Previous step' }).click();
	await expect(stepTitle(page)).toHaveText(/chloroplast/i);
	await expect(page.locator('.counter .current')).toHaveText('3');
});

test('contents list jumps to a step', async ({ page }) => {
	await open(page, './photosynthesis/');
	await page.getByRole('navigation', { name: 'Steps' }).locator('summary').click();
	await page.getByRole('button', { name: /ATP synthase/ }).click();
	await expect(stepTitle(page)).toHaveText(/ATP synthase/);
	await expect(stepTitle(page)).toBeFocused();
	await expect(page).toHaveURL(/#atp$/);
});

test('play / pause and interactive controls', async ({ page }) => {
	await open(page, './photosynthesis/#pigments');
	const toggle = page.getByRole('button', { name: /pause animation/i });
	await expect(toggle).toHaveAttribute('aria-pressed', 'true');
	await toggle.click();
	await expect(page.getByRole('button', { name: /play animation/i })).toHaveAttribute(
		'aria-pressed',
		'false'
	);

	const slider = page.getByRole('slider', { name: 'Wavelength of light', exact: true });
	await expect(slider).toBeVisible();
	await page.getByText('Wavelength of light', { exact: true }).click();
	await expect(slider).toBeFocused();
	await slider.fill('430');
	await expect(page.locator('output')).toHaveText(/430 nm/);
});

test('keyboard help overlay', async ({ page }) => {
	await open(page, './photosynthesis/');
	await page.keyboard.press('?');
	await expect(page.getByRole('dialog', { name: /keyboard shortcuts/i })).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(page.getByRole('dialog', { name: /keyboard shortcuts/i })).toHaveCount(0);
});

test('opening shortcuts stops the lesson until the reader closes help', async ({ page }) => {
	await installPausedClock(page);
	await open(page, './photosynthesis/');
	await page.keyboard.press('a');
	const help = page.getByRole('button', { name: 'Keyboard shortcuts' });
	await help.click();
	const dialog = page.getByRole('dialog');
	await expect(dialog).toBeVisible();
	await expect(dialog.getByRole('button', { name: 'Close shortcuts' })).toBeFocused();
	await page.keyboard.press('ArrowRight');
	await page.clock.runFor(17000);
	await expect(stepTitle(page)).toHaveText(/sunlight, water and air/i);
	await dialog.getByRole('button', { name: 'Close shortcuts' }).click();
	await expect(help).toBeFocused();
	await page.clock.runFor(17000);
	await expect(stepTitle(page)).toHaveText(/inside the leaf/i);
});

test('the reader can explicitly play and pause from a reduced-motion frame', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await installPausedClock(page);
	await open(page, './turing-patterns/#onset');
	const stage = page.locator('.stage');
	await expect(stage).toContainText('t = 150 activator lifetimes');
	await page.getByRole('button', { name: 'Play animation' }).click();
	await page.clock.runFor(1000);
	await expect(stage).toContainText('t = 6 activator lifetimes');
	await page.getByRole('button', { name: 'Pause animation' }).click();
	await page.clock.runFor(1000);
	await expect(stage).toContainText('t = 6 activator lifetimes');
});

test('a live change to reduced motion pauses playback and auto-advance', async ({ page }) => {
	await open(page, './photosynthesis/');
	await page.keyboard.press('a');
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await expect(page.getByRole('button', { name: 'Play animation' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Auto-advance steps' })).toHaveAttribute(
		'aria-pressed',
		'false'
	);
	await page.keyboard.press('r');
	await expect(page.getByRole('button', { name: 'Play animation' })).toBeVisible();
});

test('arrows change a focused choice without leaving the lesson step', async ({ page }) => {
	await open(page, './photosynthesis/#limits');
	const colours = page.getByRole('radiogroup', { name: 'Colour of the light' });
	await colours.getByRole('radio', { name: 'White' }).press('ArrowRight');
	const blue = colours.getByRole('radio', { name: 'Blue' });
	await expect(blue).toBeChecked();
	await expect(blue).toBeFocused();
	const speed = page.getByRole('radiogroup', { name: 'Playback speed' });
	await speed.getByRole('radio', { name: '1×', exact: true }).press('ArrowLeft');
	await expect(speed.getByRole('radio', { name: '0.5×' })).toBeChecked();
	await expect(page).toHaveURL(/#limits$/);
});

test.describe('keyboard shortcuts', () => {
	test('J / K and PageDown / PageUp move between steps', async ({ page }) => {
		await open(page, './photosynthesis/');
		await page.keyboard.press('j');
		await expect(stepTitle(page)).toHaveText(/inside the leaf/i);
		await page.keyboard.press('PageDown');
		await expect(stepTitle(page)).toHaveText(/chloroplast/i);
		await page.keyboard.press('k');
		await expect(stepTitle(page)).toHaveText(/inside the leaf/i);
		await page.keyboard.press('PageUp');
		await expect(stepTitle(page)).toHaveText(/sunlight, water and air/i);
	});

	test('Space pauses and resumes the animation', async ({ page }) => {
		await open(page, './photosynthesis/');
		const play = page.locator('.controls .play');
		await expect(play).toHaveAttribute('aria-pressed', 'true');
		await page.keyboard.press(' ');
		await expect(play).toHaveAttribute('aria-pressed', 'false');
		await page.keyboard.press(' ');
		await expect(play).toHaveAttribute('aria-pressed', 'true');
	});

	test('R goes back to the first step and plays', async ({ page }) => {
		await open(page, './photosynthesis/#chloroplast');
		await page.keyboard.press(' ');
		await expect(page.locator('.controls .play')).toHaveAttribute('aria-pressed', 'false');
		await page.keyboard.press('r');
		await expect(stepTitle(page)).toHaveText(/sunlight, water and air/i);
		await expect(page).toHaveURL(/#equation$/);
		await expect(page.locator('.controls .play')).toHaveAttribute('aria-pressed', 'true');
	});

	test('A toggles auto-advance and F toggles full screen', async ({ page }) => {
		await open(page, './photosynthesis/');
		const auto = page.getByRole('button', { name: 'Auto-advance steps' });
		await expect(auto).toHaveAttribute('aria-pressed', 'false');
		await page.keyboard.press('a');
		await expect(auto).toHaveAttribute('aria-pressed', 'true');
		await page.keyboard.press('a');
		await expect(auto).toHaveAttribute('aria-pressed', 'false');
		await page.keyboard.press('f');
		await expect(page.getByRole('button', { name: 'Exit full screen' })).toBeVisible();
		expect(await page.evaluate(() => document.fullscreenElement?.className)).toContain('explainer');
		await page.keyboard.press('f');
		await expect(page.getByRole('button', { name: 'Full screen', exact: true })).toBeVisible();
	});

	test('the help overlay closes on a click outside it', async ({ page }) => {
		await open(page, './photosynthesis/');
		await page.getByRole('button', { name: 'Keyboard shortcuts' }).click();
		await expect(page.getByRole('dialog', { name: /keyboard shortcuts/i })).toBeVisible();
		await page.locator('.help-backdrop').click({ position: { x: 5, y: 5 } });
		await expect(page.getByRole('dialog', { name: /keyboard shortcuts/i })).toHaveCount(0);
	});
});

// The animation clock runs on requestAnimationFrame; Playwright's fake clock
// drives it deterministically. The first photosynthesis step lasts 16 s.
test.describe('auto-advance and speed', () => {
	test('auto-advance moves on when the step has played for its duration', async ({ page }) => {
		await page.clock.install();
		await open(page, './photosynthesis/');
		await page.keyboard.press('a');
		await page.clock.runFor(15_000);
		await expect(stepTitle(page)).toHaveText(/sunlight, water and air/i);
		await page.clock.runFor(2_000);
		await expect(stepTitle(page)).toHaveText(/inside the leaf/i);
		await expect(page).toHaveURL(/#leaf$/);
	});

	test('at 2× a step plays out in half the time; the speed choice is a radio group', async ({
		page
	}) => {
		await page.clock.install();
		await open(page, './photosynthesis/');
		const speed = page.getByRole('radiogroup', { name: 'Playback speed' });
		await expect(speed.getByRole('radio', { name: '1×' })).toHaveAttribute('aria-checked', 'true');
		await speed.getByRole('radio', { name: '2×' }).click();
		await expect(speed.getByRole('radio', { name: '2×' })).toHaveAttribute('aria-checked', 'true');
		await expect(speed.getByRole('radio', { name: '1×' })).toHaveAttribute('aria-checked', 'false');
		await page.getByRole('button', { name: 'Auto-advance steps' }).click();
		await page.clock.runFor(7_000);
		await expect(stepTitle(page)).toHaveText(/sunlight, water and air/i);
		await page.clock.runFor(2_000);
		await expect(stepTitle(page)).toHaveText(/inside the leaf/i);
	});

	test('auto-advance waits while paused', async ({ page }) => {
		await page.clock.install();
		await open(page, './photosynthesis/');
		await page.keyboard.press('a');
		await page.keyboard.press(' ');
		await page.clock.runFor(30_000);
		await expect(stepTitle(page)).toHaveText(/sunlight, water and air/i);
	});
});

test('glossary terms are focusable and show their definition on hover', async ({ page }) => {
	await open(page, './photosynthesis/#leaf');
	const term = page.locator('aside .body dfn[data-def]').first();
	await expect(term).toHaveText('epidermis');
	await expect(term).toHaveAttribute('tabindex', '0');
	await expect(term).toHaveAttribute('role', 'note');
	await expect(term).toHaveAttribute('aria-description', /outermost layer of cells of a leaf/);
	const tooltip = page.getByRole('tooltip');
	await expect(tooltip).toBeHidden();
	await term.hover();
	await expect(tooltip).toBeVisible();
	await expect(tooltip).toContainText('outermost layer of cells of a leaf');
	await tooltip.hover();
	await expect(tooltip).toBeVisible();
	await page.mouse.move(0, 0);
	await expect(tooltip).toBeHidden();
	await term.hover();
	await expect(tooltip).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(tooltip).toBeHidden();
});

test('Space opens the notes and their definitions work from the keyboard', async ({ page }) => {
	await open(page, './epidemics/');
	await page.locator('details.notes summary').press('Space');
	await page.keyboard.press('Tab');
	await expect(page.getByRole('note').filter({ hasText: 'stochastic, agent-based' })).toBeFocused();
	await expect(page.getByRole('tooltip')).toContainText('A model that simulates individual people');
	await expect(page.getByRole('tooltip')).toBeInViewport({ ratio: 1 });
	await expect(page.getByRole('button', { name: 'Pause animation' })).toBeVisible();
});

test.describe('narrow layouts', () => {
	test.use({ viewport: { width: 320, height: 640 }, reducedMotion: 'reduce', hasTouch: true });

	test('a tapped definition fits on screen and dismisses on the next tap', async ({ page }) => {
		await open(page, './photosynthesis/#leaf');
		const term = page.locator('dfn', { hasText: 'stomata' });
		await term.tap();
		await expect(page.getByRole('tooltip')).toBeInViewport({ ratio: 1 });
		await page.locator('aside h2').tap();
		await expect(page.getByRole('tooltip')).toBeHidden();
	});

	test('advancing below the text reveals the next heading beneath the diagram', async ({
		page
	}) => {
		await open(page, './photosynthesis/#leaf');
		await page.locator('aside').getByRole('button', { name: 'Next', exact: true }).click();
		const heading = stepTitle(page);
		await expect(heading).toHaveText(/chloroplast/i);
		await expect(heading).toBeInViewport({ ratio: 1 });
		const card = (await page.locator('.stage-card').boundingBox())!;
		expect((await heading.boundingBox())!.y).toBeGreaterThanOrEqual(card.y + card.height);
	});

	test('Tab reveals the focused definition below the pinned diagram', async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 });
		await open(page, './epidemics/');
		await page.locator('details.notes summary').press('Space');
		await page.keyboard.press('Tab');
		const term = page.getByRole('note').filter({ hasText: 'stochastic, agent-based' });
		await expect(term).toBeFocused();
		await expect(term).toBeInViewport({ ratio: 1 });
		const card = (await page.locator('.stage-card').boundingBox())!;
		expect((await term.boundingBox())!.y).toBeGreaterThanOrEqual(card.y + card.height);
	});

	test('the toolbar and all parts fit at phone width, including full screen', async ({ page }) => {
		await open(page, './electric-circuits/#build');
		const enter = page.getByRole('button', { name: 'Full screen', exact: true });
		await enter.scrollIntoViewIfNeeded();
		await expect(enter).toBeInViewport({ ratio: 1 });
		const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
		expect(await fits()).toBe(true);
		await enter.click();
		const exit = page.getByRole('button', { name: 'Exit full screen' });
		await expect(exit).toBeInViewport({ ratio: 1 });
		const stage = (await page.locator('.stage').boundingBox())!;
		const panel = (await page.locator('aside').boundingBox())!;
		const card = (await page.locator('.stage-card').boundingBox())!;
		expect(stage.height).toBeGreaterThan(150);
		expect(panel.y).toBeGreaterThanOrEqual(card.y + card.height);
		await exit.click();
		await open(page, './bayes-theorem/#formula');
		expect(await fits()).toBe(true);
	});
});

test('"Go deeper" notes open on demand', async ({ page }) => {
	await open(page, './photosynthesis/');
	const notes = page.locator('aside details.notes');
	await expect(notes.getByText(/dozens of enzymes/)).toBeHidden();
	await notes.locator('summary').click();
	await expect(notes.getByText(/dozens of enzymes/)).toBeVisible();
});
