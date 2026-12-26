import { expect, test, type Page } from '@playwright/test';

const stage = (page: Page) => page.locator('.stage svg > g:not([data-leaving])');

async function open(page: Page, url: string, text: string) {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto(url);
	// The scene is loaded lazily: wait for its readout.
	await expect(stage(page)).toContainText(text);
}

test('brayton: the gas turbine makes 41% and sends its exhaust out at 657 °C', async ({ page }) => {
	await open(page, './gas-turbines-combined-cycle/#brayton', 'gas turbine: 41.2%');
	await expect(stage(page)).toContainText('exhaust 657 °C');
	// A higher pressure ratio: more efficient, cooler exhaust.
	await page.locator('input[type=range][data-control=ratio]').fill('30');
	await expect(stage(page)).toContainText('gas turbine: 44.9%');
	await expect(stage(page)).toContainText('exhaust 565 °C');
});

test('exhaust: the caption and heat bar agree at a low firing temperature', async ({ page }) => {
	await open(page, './gas-turbines-combined-cycle/#exhaust', 'exhaust 657 °C');
	await page.getByRole('slider', { name: 'Turbine inlet temperature' }).press('Home');
	await expect(stage(page)).toContainText('exhaust carries 62.5% of the fuel’s heat');
	await page.setViewportSize({ width: 390, height: 844 });
	await expect(stage(page).getByRole('img', { name: /hot exhaust, 62\.5%/ })).toBeVisible();
	await expect(stage(page)).toContainText('exhaust 373 °C');
});

test('levels: each added level lowers the stack and raises the plant’s efficiency', async ({
	page
}) => {
	await open(page, './gas-turbines-combined-cycle/#levels', 'stack 117 °C');
	await expect(stage(page)).toContainText('plant 60.5%');
	await page.locator('[data-control=levels][data-value="3"]').click();
	await expect(stage(page)).toContainText('stack 68 °C');
	await expect(stage(page)).toContainText('plant 61.6%');
	await expect(stage(page)).toContainText('0.4 MPa: boils at 144 °C');
});

test('pinch: a wider pinch sends hotter gas up the stack', async ({ page }) => {
	await open(page, './gas-turbines-combined-cycle/#pinch', 'pinch 10 K');
	await page.locator('input[type=range][data-control=pinch]').fill('40');
	await expect(stage(page)).toContainText('stack 169 °C');
});

test('plant: the gas turbine and the steam turbine share the work', async ({ page }) => {
	await open(page, './gas-turbines-combined-cycle/#plant', 'plant: 60.5%');
	await expect(stage(page)).toContainText('steam turbine work');
	await expect(stage(page)).toContainText('gas turbine alone: 41.2%');
	await page.locator('[data-control=levels][data-value="3"]').click();
	await expect(stage(page)).toContainText('plant: 61.6%');
});

test('a cool exhaust cannot run the high-pressure steam turbine on its own', async ({ page }) => {
	await open(page, './gas-turbines-combined-cycle/#plant', 'plant: 60.5%');
	await page.getByRole('slider', { name: 'Turbine inlet temperature' }).press('Home');
	await page.getByRole('slider', { name: 'Pressure ratio' }).press('End');
	await expect(stage(page)).toContainText('No steam at these settings');
	await expect(stage(page).getByRole('img', { name: /up the stack, 65.0%/ })).toBeVisible();
	await page.getByRole('radio', { name: 'Three' }).click();
	await expect(stage(page)).not.toContainText('No steam at these settings');
	await expect(stage(page).getByRole('img', { name: /steam turbine work, 8.9%/ })).toBeVisible();
});

test('the cooler plant crosses 60% with two levels, including in the phone readout', async ({
	page
}) => {
	await open(page, './gas-turbines-combined-cycle/#plant', 'plant: 60.5%');
	await page.getByRole('slider', { name: 'Turbine inlet temperature' }).fill('1600');
	await expect(stage(page)).toContainText('plant: 59.4%');
	await page.setViewportSize({ width: 390, height: 844 });
	const readouts = page.getByRole('group', { name: 'Readouts' });
	// The labels move below the drawing, but all four shares stay on the bar.
	await expect(stage(page).getByRole('img', { name: /of the fuel’s heat/ })).toHaveCount(4);
	await expect(stage(page).getByRole('img', { name: /steam turbine work/ })).toBeVisible();
	await expect(readouts).toContainText('plant 59.4%');
	await page.getByRole('radio', { name: 'Two' }).click();
	await expect(readouts).toContainText('plant 60.5%');
	await page.getByRole('radio', { name: 'Three' }).click();
	await expect(readouts).toContainText('plant 61.1%');
});

test('the reader’s gas turbine carries through to the boiler diagram', async ({ page }) => {
	await open(page, './gas-turbines-combined-cycle/#brayton', 'exhaust 657 °C');
	await page.locator('input[type=range][data-control=ratio]').fill('30');
	await expect(stage(page)).toContainText('exhaust 565 °C');
	await page.getByRole('button', { name: 'Next step' }).click();
	await page.getByRole('button', { name: 'Next step' }).click();
	await expect(page).toHaveURL(/#tq$/);
	await expect(stage(page)).toContainText('exhaust 565 °C');
	await expect(stage(page)).toContainText('stack 170 °C');
});

test('optimum: the plant’s best pressure ratio is below the gas turbine’s', async ({ page }) => {
	await open(page, './gas-turbines-combined-cycle/#optimum', 'combined plant: best at 18');
	await expect(stage(page)).toContainText('gas turbine alone: best at 66');
	await page.locator('input[type=range][data-control=tit]').fill('1400');
	await expect(stage(page)).toContainText('combined plant: best at 10');
	await expect(stage(page)).toContainText('gas turbine alone: best at 38');
});
