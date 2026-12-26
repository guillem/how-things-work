import { expect, test, type Page } from '@playwright/test';
import fs from 'node:fs';
import { runsTopic } from './topic-filter';

// Site-level behaviour, checked on the production build served under the
// /how-things-work/ sub-path the way GitHub Pages serves it. Tests tagged
// @smoke make up `make e2e`: the critical paths, in a few seconds.

const BASE = '/how-things-work/';
const slugs = [
	...fs.readFileSync('src/lib/topics.ts', 'utf8').matchAll(/slug: '([a-z0-9-]+)'/g)
].map((m) => m[1]);
/** Topics in the catalogue (one `#### <slug>` entry each); it grows as proposals are promoted. */
const planned = [...fs.readFileSync('docs/TOPICS.md', 'utf8').matchAll(/^#### [a-z0-9-]+$/gm)]
	.length;

/** Same-origin requests that failed or answered with an error status. */
function watchRequests(page: Page) {
	const failed: string[] = [];
	page.on('requestfailed', (r) => failed.push(`failed: ${r.url()}`));
	page.on('response', (r) => {
		if (
			r.url().startsWith('http://localhost') &&
			r.status() >= 400 &&
			r.request().resourceType() !== 'document'
		)
			failed.push(`${r.status()}: ${r.url()}`);
	});
	return failed;
}

test.describe('prerendered pages', () => {
	// This is also the page a reader has while the application scripts are in flight.
	test.use({ javaScriptEnabled: false });

	test('links and step text work before controls can accept input', async ({ page }) => {
		await page.goto('./');
		await expect(page.getByText(/Enable JavaScript to search/)).toBeVisible();
		await expect(page.getByRole('searchbox')).toBeDisabled();
		await expect(page.getByRole('button', { name: 'Toggle dark mode' })).toBeDisabled();
		await page.locator('main a[href$="/random-graphs/"]').click();
		await expect(page.getByRole('heading', { name: 'Links by coin toss' })).toBeVisible();
		await expect(page.getByRole('button', { name: 'Next step' })).toBeDisabled();
		await expect(page.getByRole('slider', { name: 'Average degree c' })).toBeDisabled();
		await expect(page.getByRole('radio', { name: '500' })).toBeDisabled();
	});
});

test(
	'the index has one card per built topic and counts them against the catalogue',
	{ tag: '@smoke' },
	async ({ page }) => {
		await page.goto('./');
		for (const slug of slugs) {
			await expect(page.locator(`main a[href$="/${slug}/"]`)).toHaveCount(1);
		}
		await expect(page.locator('main .grid > *')).toHaveCount(slugs.length);
		const areas = await page.locator('section.topics').count();
		await expect(page.locator('.progress')).toHaveText(
			slugs.length === planned
				? `All ${planned} explainers are available across ${areas} subject areas.`
				: `${slugs.length} of the ${planned} planned topics are written so far.`
		);
	}
);

for (const slug of slugs.filter((slug) => runsTopic(import.meta.url, slug))) {
	test(
		`${slug}: title, assets and links to other topics all resolve`,
		{ tag: '@smoke' },
		async ({ page }) => {
			const failed = watchRequests(page);
			const errors: string[] = [];
			page.on('pageerror', (e) => errors.push(e.message));
			page.on('console', (m) => {
				if (m.type() === 'error') errors.push(m.text());
			});
			await page.goto(`./${slug}/`);
			await expect(page.locator('.stage svg > g:not([data-leaving])')).toBeAttached();
			const h1 = await page.getByRole('heading', { level: 1 }).textContent();
			await expect(page).toHaveTitle(`${h1?.trim()} — How Things Work`);
			const links = page.getByRole('navigation', { name: 'Related topics' }).getByRole('link');
			for (const href of await links.evaluateAll((as) =>
				as.map((a) => (a as HTMLAnchorElement).href)
			)) {
				expect(new URL(href).pathname.startsWith(BASE), href).toBe(true);
				const res = await page.request.get(href);
				expect(res.status(), href).toBe(200);
			}
			await page.waitForLoadState('networkidle');
			expect(failed).toEqual([]);
			expect(errors).toEqual([]);
		}
	);
}

test(
	'an unknown URL one level down gets the 404 page, and its home link works',
	{ tag: '@smoke' },
	async ({ page }) => {
		const failed = watchRequests(page);
		const res = await page.goto('./no-such-topic');
		expect(res?.status()).toBe(404);
		await expect(page.getByRole('heading', { level: 1 })).toHaveText(/nothing here/i);
		await page.getByRole('link', { name: /back to all explainers/i }).click();
		await expect(page).toHaveURL(new RegExp(`${BASE}$`));
		await expect(page.getByRole('heading', { level: 1 })).toHaveText(/how things work/i);
		expect(failed).toEqual([]);
	}
);

test('the Pages test server returns 404 for a broken link with malformed escaping', async ({
	request
}) => {
	const response = await request.get('./bad%zz-link/');
	expect(response.status()).toBe(404);
	expect(await response.text()).toMatch(/nothing here/i);
	expect((await request.get('./')).status()).toBe(200);
});

test('an unknown nested URL loads the 404 assets and its home link works', async ({ page }) => {
	const failed = watchRequests(page);
	const res = await page.goto('./no/such/page/');
	expect(res?.status()).toBe(404);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText(/nothing here/i);
	await page.waitForLoadState('networkidle');
	expect(failed).toEqual([]);
	await page.getByRole('link', { name: /back to all explainers/i }).click();
	await expect(page).toHaveURL(new RegExp(`${BASE}$`));
	await expect(page.getByRole('heading', { level: 1 })).toHaveText(/how things work/i);
	expect(failed).toEqual([]);
});

test('the footer links to the code, content and bundled font licences', async ({ page }) => {
	await page.goto('./');
	const footer = page.getByRole('contentinfo');
	await expect(footer).toContainText('Code under the MIT licence');
	await expect(footer).toContainText('text and illustrations CC BY 4.0');
	await expect(footer).toContainText('by Guillem Cantallops Ramis');
	await expect(footer.getByRole('link', { name: 'MIT licence' })).toHaveAttribute(
		'href',
		/\/LICENSE$/
	);
	await expect(footer.getByRole('link', { name: 'CC BY 4.0' })).toHaveAttribute(
		'href',
		/\/LICENSE-CONTENT\.md$/
	);
	await footer.getByRole('link', { name: 'Inter font licence' }).click();
	await expect(page.locator('body')).toHaveText(
		fs.readFileSync('node_modules/@fontsource-variable/inter/LICENSE', 'utf8')
	);
});

test('sitemap.xml lists the index and every built topic under the live URL', async ({ page }) => {
	const res = await page.request.get('./sitemap.xml');
	expect(res.status()).toBe(200);
	const xml = await res.text();
	expect(xml).toContain('<loc>https://guillem.github.io/how-things-work/</loc>');
	expect(xml).toContain('<loc>https://guillem.github.io/how-things-work/sorting/</loc>');
	expect(xml.match(/<loc>/g)).toHaveLength(slugs.length + 1);
});

test('a topic page carries sharing metadata for its live URL, and the image exists', async ({
	page
}) => {
	await page.goto('./sorting/');
	await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
		'content',
		'https://guillem.github.io/how-things-work/sorting/'
	);
	await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary');
	const image = await page.locator('meta[property="og:image"]').getAttribute('content');
	expect(image).toBe('https://guillem.github.io/how-things-work/og-image.png');
	expect((await page.request.get('./og-image.png')).status()).toBe(200);
});

test.describe('theme', () => {
	test('follows the system and still allows a toggle when storage is denied', async ({ page }) => {
		await page.emulateMedia({ colorScheme: 'dark' });
		await page.addInitScript(() => {
			Object.defineProperty(window, 'localStorage', {
				get() {
					throw new DOMException('Storage disabled', 'SecurityError');
				}
			});
		});
		await page.goto('./');
		await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
		await page.getByRole('button', { name: /toggle dark mode/i }).click();
		await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
	});

	test('another tab can set a theme and return to the system preference', async ({
		page,
		context
	}) => {
		await page.emulateMedia({ colorScheme: 'light' });
		await page.goto('./');
		const other = await context.newPage();
		await other.emulateMedia({ colorScheme: 'light' });
		await other.goto('./photosynthesis/');
		await other.getByRole('button', { name: /toggle dark mode/i }).click();
		await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
		await other.evaluate(() => localStorage.removeItem('theme'));
		await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
	});

	test('follows a live change of the OS preference while no theme is saved', async ({ page }) => {
		await page.emulateMedia({ colorScheme: 'light' });
		await page.goto('./');
		await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
		await page.emulateMedia({ colorScheme: 'dark' });
		await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
	});

	test('a saved theme wins over a live change of the OS preference', async ({ page }) => {
		await page.emulateMedia({ colorScheme: 'light' });
		await page.goto('./');
		await page.getByRole('button', { name: /toggle dark mode/i }).click();
		await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
		await page.emulateMedia({ colorScheme: 'light' });
		await page.emulateMedia({ colorScheme: 'dark' });
		await page.emulateMedia({ colorScheme: 'light' });
		await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
	});

	test('a saved theme is applied before the page body is parsed (no flash)', async ({ page }) => {
		await page.emulateMedia({ colorScheme: 'light' });
		await page.addInitScript(() => {
			localStorage.setItem('theme', 'dark');
			const seen = window as unknown as { themeAtBody?: string };
			new MutationObserver((_, observer) => {
				if (document.body) {
					seen.themeAtBody = document.documentElement.dataset.theme ?? 'unset';
					observer.disconnect();
				}
			}).observe(document, { childList: true, subtree: true });
		});
		await page.goto('./');
		expect(
			await page.evaluate(() => (window as unknown as { themeAtBody?: string }).themeAtBody)
		).toBe('dark');
	});
});
