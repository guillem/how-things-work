import { expect, test, type Page } from '@playwright/test';

const stage = (page: Page) => page.locator('.stage svg > g:not([data-leaving])');

async function open(page: Page, url: string, text: string) {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto(url);
	// The scene is loaded lazily: wait for its readout.
	await expect(stage(page)).toContainText(text);
}

test('cop: R-134a between 0 and 40 °C gives a heating COP of 6.5 under the Carnot 7.8', async ({
	page
}) => {
	await open(page, './heat-pumps-refrigeration/#cop', 'heating COP 6.49');
	await expect(stage(page)).toContainText('Carnot reference 7.83');
	await page.locator('input[type=range][data-control=tcond]').fill('60');
	await expect(stage(page)).toContainText('heating COP 4.06');
});

test('losses: a worse compressor lowers the COP', async ({ page }) => {
	await open(page, './heat-pumps-refrigeration/#losses', 'heating COP 5.34');
	await page.locator('input[type=range][data-control=eta]').fill('0.5');
	await expect(stage(page)).not.toContainText('heating COP 5.34');
	await expect(stage(page)).toContainText('heating COP 3.');
});

test('propane: a different fluid, almost the same COP', async ({ page }) => {
	await open(page, './heat-pumps-refrigeration/#propane', 'R-134a');
	await page.locator('[data-control=fluid][data-value=propane]').click();
	await expect(stage(page)).toContainText('propane');
	await expect(stage(page)).toContainText('heating COP 6.40');
});

test('co2: transcritical, with a best gas cooler pressure near 9 MPa', async ({ page }) => {
	await open(page, './heat-pumps-refrigeration/#co2', 'CO₂, transcritical');
	await expect(stage(page)).toContainText('best pressure 9.0 MPa');
	await page.locator('input[type=range][data-control=pgc]').fill('7.5');
	await expect(stage(page)).toContainText('heating COP 1.84');
});

test('efficiency: the heat delivered is the work plus the heat moved in', async ({ page }) => {
	await open(page, './heat-pumps-refrigeration/#efficiency', 'heat delivered 5.3');
	await expect(stage(page)).toContainText('heat from outside 4.3');
});

test('on a phone the two heat inputs span the delivered heat bar as the lift changes', async ({
	page
}) => {
	await page.setViewportSize({ width: 320, height: 740 });
	await open(page, './heat-pumps-refrigeration/#efficiency', 'heat delivered 5.3');
	const chart = stage(page);
	const work = chart.getByRole('img', { name: /Compressor work/ });
	const outside = chart.getByRole('img', { name: /Heat from outside/ });
	const out = chart.getByRole('img', { name: /Heat delivered/ });
	await expect(out).toHaveAccessibleName('Heat delivered, 5.34 units');
	await page.locator('input[data-control=tevap]').fill('15');
	await page.locator('input[data-control=tcond]').fill('25');
	await expect(out).toHaveAccessibleName('Heat delivered, 22.04 units');
	await expect(work).toBeVisible();
	await expect(outside).toBeVisible();
	await expect(out).toBeVisible();
	const a = (await work.boundingBox())!;
	const b = (await outside.boundingBox())!;
	const delivered = (await out.boundingBox())!;
	expect(a.x).toBeCloseTo(delivered.x, 1);
	expect(a.x + a.width).toBeCloseTo(b.x, 1);
	expect(b.x + b.width).toBeCloseTo(delivered.x + delivered.width, 1);
});

test('the subcooling example crosses the reference and recovers from an invalid cycle', async ({
	page
}) => {
	await open(page, './heat-pumps-refrigeration/#losses', 'heating COP 5.34');
	const set = (id: string, value: string) => page.locator(`input[data-control=${id}]`).fill(value);
	await set('eta', '1');
	await set('superheat', '0');
	await set('subcool', '15');
	for (const step of ['propane', 'co2', 'efficiency']) {
		await page.getByRole('button', { name: 'Next step' }).click();
		await expect(page).toHaveURL(new RegExp(`#${step}$`));
	}
	await set('tevap', '9');
	await set('tcond', '25');
	await expect(stage(page)).toContainText('heat delivered 19.14');
	await expect(stage(page)).toContainText('Carnot reference 18.63');
	await set('tevap', '15');
	await expect(stage(page)).toContainText('These settings don’t make a working cycle.');
	await expect(stage(page)).not.toContainText('heat delivered');
	await set('tevap', '9');
	await expect(stage(page)).toContainText('heat delivered 19.14');
});

test('dragging on the diagram: the condenser line moves the condensing temperature', async ({
	page
}) => {
	await open(page, './heat-pumps-refrigeration/#cop', 'heating COP 6.49');
	const line = page.getByRole('slider', { name: 'Drag the condensing temperature' });
	await line.focus();
	for (let i = 0; i < 20; i++) await line.press('ArrowUp');
	await expect(page.locator('input[type=range][data-control=tcond]')).toHaveValue('60');
	await expect(stage(page)).toContainText('heating COP 4.06');
});
