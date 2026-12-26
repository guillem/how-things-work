import { expect, test, type Page } from '@playwright/test';
import { installPausedClock } from './play';

// Reduced motion: every scene shows its finished, frozen frame.
test.use({ reducedMotion: 'reduce' });

const stage = (page: Page) => page.locator('.stage svg > g:not([data-leaving])');
const range = (page: Page, id: string) => page.locator(`input[type=range][data-control=${id}]`);
/** Picks an option of a select control (a row of radio buttons). */
const choose = (page: Page, id: string, value: string) =>
	page.locator(`button[data-control=${id}][data-value=${value}]`).click();

async function open(page: Page, url: string) {
	await page.goto(url);
	await expect(stage(page).locator('text').first()).toBeAttached();
}

test(
	'a transit dims the star by (Rp/R★)²: an Earth across the Sun is an 84 ppm dip',
	{ tag: '@smoke' },
	async ({ page }) => {
		await open(page, './exoplanets/#transit');
		await expect(stage(page)).toContainText(/Dip\s*1\.0%/);
		await range(page, 'size').fill('1');
		await expect(stage(page)).toContainText('84 ppm');
	}
);

test('the same planet makes a far deeper dip in front of a small red dwarf', async ({ page }) => {
	await open(page, './exoplanets/#transit');
	await range(page, 'size').fill('1');
	await choose(page, 'star', 'proxima');
	await expect(stage(page)).toContainText(/Dip\s*0\.42%/);
});

test('the period follows Kepler’s third law: 1 AU round the Sun is a year', async ({ page }) => {
	await open(page, './exoplanets/#period');
	await expect(stage(page)).toContainText(/Gap between dips\s*4\.08 days/);
	await range(page, 'dist').fill('0');
	await expect(stage(page)).toContainText(/Gap between dips\s*365 days/);
	await range(page, 'dist').press('End');
	await expect(range(page, 'dist')).toHaveAttribute('aria-valuetext', '5.20 AU from the star');
});

test('at 1 AU, tilting the orbit by 0.3° makes the transit disappear', async ({ page }) => {
	await open(page, './exoplanets/#tilt');
	await range(page, 'dist').fill('0');
	await expect(stage(page)).toContainText('a full transit');
	await expect(stage(page)).toContainText('1 in 195');
	await range(page, 'tilt').fill('15'); // 0.30° from edge-on
	await expect(stage(page)).toContainText('no transit: it misses the star');
});

test('the Earth moves the Sun at 9 cm/s; a hot Jupiter swings it at over 100 m/s', async ({
	page
}) => {
	await open(page, './exoplanets/#wobble');
	await expect(stage(page)).toContainText(/± 127 m\/s/);
	await range(page, 'mass').fill('0');
	await range(page, 'dist').fill('0');
	await expect(stage(page)).toContainText(/± 8\.9 cm\/s/);
});

test('seen face-on the star still moves, but none of it is towards us', async ({ page }) => {
	await open(page, './exoplanets/#tilt-wobble');
	await range(page, 'tilt').fill('100');
	await expect(stage(page)).toContainText(/± 0 cm\/s/);
	await expect(stage(page)).toContainText(/Star’s real speed\s*127 m\/s/);
	await expect(stage(page)).toContainText('no shift: seen face-on');
	await expect(stage(page)).not.toContainText('redder by');
});

test('tilting the orbit flattens the velocity curve', async ({ page }) => {
	await open(page, './exoplanets/#tilt-wobble');
	const curve = stage(page).locator('path[stroke="var(--ex-rv)"]').last();
	const height = async () => (await curve.boundingBox())?.height ?? 0;
	await range(page, 'tilt').fill('0');
	const edgeOn = await height();
	await range(page, 'tilt').fill('90'); // 66° from edge-on: sin i = 0.41
	await expect.poll(height).toBeLessThan(edgeOn * 0.5);
	expect(await height()).toBeGreaterThan(edgeOn * 0.3);
});

test('both curves give size, mass and density; tilting loses the dip and the density', async ({
	page
}) => {
	await open(page, './exoplanets/#both');
	await expect(stage(page)).toContainText(/11\.0 × Earth/);
	await expect(stage(page)).toContainText(/318 Earths/);
	await expect(stage(page)).toContainText('1.3 g/cm³');
	await range(page, 'tilt').fill('50'); // 11° from edge-on
	await expect(stage(page)).toContainText('no dip: unknown');
	await expect(stage(page)).toContainText('needs both curves');
});

test('reading a mystery planet back from its curves, then revealing it', async ({ page }) => {
	await open(page, './exoplanets/#mystery');
	await range(page, 'measDepth').fill('1.44');
	await range(page, 'measK').fill('85');
	await expect(stage(page)).toContainText(/15\.\d × Earth/);
	await expect(stage(page)).toContainText(/2[23]\d Earths/);
	const reveal = page.locator('input[type=checkbox][data-control=reveal]');
	await reveal.focus();
	await page.keyboard.press('Space');
	await expect(reveal).toBeChecked();
	await expect(stage(page)).toContainText('HD 209458 b');
	// The dip handle is keyboard accessible too.
	const handle = page.getByRole('slider', { name: 'Depth of the dip' });
	await handle.focus();
	await page.keyboard.press('Home');
	await expect(range(page, 'measDepth')).toHaveValue('0');
});

test('the measuring handles stay inside the plots and match the slider precision', async ({
	page
}) => {
	await open(page, './exoplanets/#mystery');
	const chart = stage(page);
	const dip = chart.getByRole('slider', { name: 'Depth of the dip' });
	const speed = chart.getByRole('slider', { name: 'Height of the velocity wave' });
	const title = chart.getByText('The star’s speed towards and away from us', { exact: true });
	const hours = chart.getByText('hours from mid-transit', { exact: true });
	for (const planet of ['hd209458', 'peg51', 'hd189733']) {
		await choose(page, 'mystery', planet);
		await speed.press('End');
		const heading = await title.boundingBox();
		expect((await speed.boundingBox())!.y).toBeGreaterThan(heading!.y + heading!.height);
		if (planet === 'peg51') {
			await expect(dip).toHaveCount(0);
			await expect(range(page, 'measDepth')).toBeDisabled();
			await expect(range(page, 'measDepth')).toHaveValue('0');
			continue;
		}
		await expect(range(page, 'measDepth')).toBeEnabled();
		await dip.press('End');
		const bottom = await dip.boundingBox();
		expect(bottom!.y + bottom!.height).toBeLessThan((await hours.boundingBox())!.y);
		await dip.press('Home');
		await dip.press('ArrowUp');
		await expect(dip).toHaveAttribute('aria-valuenow', '0.01');
		await expect(range(page, 'measDepth')).toHaveValue('0.01');
	}
});

test('a phone distinguishes an unread dip from no transit and shows the published readings', async ({
	page
}) => {
	await page.setViewportSize({ width: 320, height: 780 });
	await open(page, './exoplanets/#mystery');
	const values = page.getByRole('group', { name: 'Readouts' });
	await expect(values).toContainText(/Dip → size\s*Drag to measure/);
	await range(page, 'measDepth').fill('1.44');
	await expect(stage(page)).toContainText('Dip 1.44%');
	await expect(values).toContainText(/1\.44% → 15\.\d × Earth/);
	await page.locator('input[data-control=reveal]').press('Space');
	await expect(values).toContainText('HD 209458 b');
	await expect(values).toContainText('Dip 1.5%');
	await expect(values).toContainText('Wobble ±84.7 m/s');
	await choose(page, 'mystery', 'peg51');
	await expect(values).toContainText('No dip, size unknown');
	await expect(values).toContainText('tilt measured later');
});

test('a planet that never transits gives only its minimum mass', async ({ page }) => {
	await open(page, './exoplanets/#mystery');
	await choose(page, 'mystery', 'peg51');
	await range(page, 'measK').fill('56');
	await expect(stage(page)).toContainText('no dip: unknown');
	await expect(stage(page)).toContainText(/Wobble → at least\s*14\d Earths/);
});

test('the habitable zone: the Earth and Mars are in it, Venus is not; a red dwarf’s is close in', async ({
	page
}) => {
	await open(page, './exoplanets/#zone');
	await expect(stage(page)).toContainText('too close: too hot');
	await range(page, 'dist').fill('0');
	await expect(stage(page)).toContainText('in the habitable zone');
	await range(page, 'dist').fill('0.18'); // 1.51 AU, Mars
	await expect(stage(page)).toContainText('in the habitable zone');
	await range(page, 'dist').fill('-0.14'); // 0.72 AU, Venus
	await expect(stage(page)).toContainText('too close: too hot');
	await choose(page, 'star', 'proxima');
	await range(page, 'dist').fill('-1.3'); // 0.05 AU
	await expect(stage(page)).toContainText('in the habitable zone');
	// Dragging the planet's handle from the keyboard moves it.
	await page.getByRole('slider', { name: 'Planet’s distance from its star' }).focus();
	await page.keyboard.press('End');
	await expect(stage(page)).toContainText('too far: too cold');
	await expect(stage(page)).toContainText('Planet at 5.20 AU');
	await expect(range(page, 'dist')).toHaveAttribute('aria-valuetext', '5.20 AU from the star');
	await page.keyboard.press('ArrowLeft');
	await expect(stage(page)).toContainText('Planet at 5.13 AU');
	await range(page, 'dist').press('ArrowRight');
	await expect(stage(page)).toContainText('Planet at 5.20 AU');
});

test('the census: fewer than 2 in 100 known planets have been photographed', async ({ page }) => {
	await open(page, './exoplanets/#census');
	await expect(stage(page)).toContainText(/Known exoplanets\s*\d,\d{3}/);
	await expect(stage(page)).toContainText(/Photographed \(imaging\)\s*\d+ planets · 1\.\d%/);
});

test('the archive total agrees with the discovery counts while the chart fills', async ({
	page
}) => {
	await page.emulateMedia({ reducedMotion: 'no-preference' });
	await installPausedClock(page);
	await open(page, './exoplanets/#census');
	await page.clock.runFor(1500);
	await expect(stage(page)).toContainText(/Transit \(a dip\)\s*4,781 planets/);
	await expect(stage(page)).toContainText(/Known exoplanets\s*6,445/);
});
