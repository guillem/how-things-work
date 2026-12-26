import { expect, test } from '@playwright/test';
import { swipe } from './touch';

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce' });

test('a finger can draw a bridge pier all the way to the ground', async ({ page }) => {
	await page.goto('./bridges-structures/#build');
	await expect(
		page.getByRole('button', { name: 'Joint at 20 m, 0 m', exact: true })
	).toBeAttached();
	// Straight down from the middle of the road to the bottom of the gap.
	await swipe(
		page,
		Array.from({ length: 9 }, (_, i) => ({ x: 480, y: 248 + 20 * i }))
	);
	await expect(
		page.getByRole('button', { name: 'Joint at 20 m, −12.5 m', exact: true })
	).toBeAttached();
});

test('a finger can slide down to the last row of picture blocks', async ({ page }) => {
	await page.goto('./compression/#pixels');
	const picker = page.getByRole('slider', { name: /Block of the picture/ });
	await expect(picker).toHaveAttribute('aria-valuetext', 'column 8, row 2');
	// Follow the middle of the eighth column, one block per move.
	await swipe(
		page,
		Array.from({ length: 11 }, (_, i) => ({ x: 220, y: 164 + 24 * i }))
	);
	await expect(picker).toHaveAttribute('aria-valuetext', 'column 8, row 12');
});

test('a finger moves the angle through a whole stroke and can scroll beside the circle', async ({
	page
}) => {
	await page.goto('./unit-circle/#circle');
	const angle = page.locator('input[data-control=angle]');
	await expect(page.getByRole('slider', { name: 'Point on the circle' })).toBeAttached();
	const scroll = () => page.evaluate(() => window.scrollY);
	const start = await scroll();
	// Trace the arc from the initial 30° to the top of the circle.
	await swipe(
		page,
		Array.from({ length: 11 }, (_, i) => {
			const a = ((30 + 6 * i) * Math.PI) / 180;
			return { x: 312 + 210 * Math.cos(a), y: 300 - 210 * Math.sin(a) };
		})
	);
	await expect(angle).toHaveValue('90');
	expect(await scroll()).toBe(start);
	await swipe(
		page,
		Array.from({ length: 11 }, (_, i) => ({ x: 800, y: 510 - i * 22 }))
	);
	await expect.poll(scroll).toBeGreaterThan(start);
	await expect(angle).toHaveValue('90');
});
