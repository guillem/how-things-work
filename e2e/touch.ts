import type { Page } from '@playwright/test';

/** Send a finger stroke through scene coordinates, including native pan recognition. */
export async function swipe(page: Page, points: { x: number; y: number }[]) {
	const box = (await page.locator('.stage svg').boundingBox())!;
	const k = Math.min(box.width / 960, box.height / 600);
	const ox = box.x + (box.width - 960 * k) / 2;
	const oy = box.y + (box.height - 600 * k) / 2;
	const at = (p: { x: number; y: number }) => [{ x: ox + p.x * k, y: oy + p.y * k }];
	const cdp = await page.context().newCDPSession(page);
	const touch = (
		type: 'touchStart' | 'touchMove' | 'touchEnd',
		touchPoints: { x: number; y: number }[]
	) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
	try {
		await touch('touchStart', at(points[0]));
		for (const p of points.slice(1)) await touch('touchMove', at(p));
		await touch('touchEnd', []);
	} finally {
		await cdp.detach();
	}
}
