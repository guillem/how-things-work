import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 844, height: 390 }, hasTouch: true, reducedMotion: 'reduce' });

for (const [url, name] of [
	['./graphics-3d/#shading', 'Rasterised picture'],
	['./compression/#pixels', 'Block of the picture']
]) {
	test(`tapping a partially visible picture selects the same spot on ${url}`, async ({ page }) => {
		await page.goto(url);
		const picker = page.getByRole('slider', { name });
		await expect(picker).toBeVisible();
		const tap = async () => {
			const box = (await picker.boundingBox())!;
			await page.touchscreen.tap(box.x + box.width * 0.57, box.y + box.height * 0.65);
			await expect(picker).toBeFocused();
		};

		// Record a point with the whole picture in view.
		await picker.evaluate((el) => el.scrollIntoView({ block: 'center' }));
		await tap();
		const selected = (await picker.getAttribute('aria-valuetext'))!;
		await picker.press('ArrowDown');
		await expect(picker).not.toHaveAttribute('aria-valuetext', selected);

		// Now the picture starts above the viewport. Focusing must not move it under the finger.
		const before = await picker.evaluate((el) => {
			el.blur();
			window.scrollBy(0, el.getBoundingClientRect().top + 36);
			return window.scrollY;
		});
		expect((await picker.boundingBox())!.y).toBeLessThan(0);
		await tap();
		await expect(picker).toHaveAttribute('aria-valuetext', selected);
		expect(await page.evaluate(() => window.scrollY)).toBe(before);
	});
}
