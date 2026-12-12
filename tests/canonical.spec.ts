import { test, expect } from '@playwright/test';
import { articles, nextStories } from '../src/lib/content/articles';
import { articleImage } from '../src/lib/content/article-images';

test('the raw catalogue, sitemap and article metadata describe the same stories', async ({
	page,
	request
}) => {
	const xml = await (await request.get('/sitemap.xml')).text();
	const index = await (await request.get('/articles/')).text();
	const { entries, links } = await page.evaluate(
		({ xml, index }) => {
			const parser = new DOMParser();
			const map = parser.parseFromString(xml, 'application/xml');
			const list = parser.parseFromString(index, 'text/html');
			return {
				entries: Array.from(
					map.querySelectorAll('url'),
					(item) =>
						[
							item.querySelector('loc')!.textContent!,
							item.querySelector('lastmod')?.textContent
						] as const
				),
				links: Array.from(list.querySelectorAll('.article-card a'), (a) => a.getAttribute('href'))
			};
		},
		{ xml, index }
	);
	const paths = articles.map((a) => `/articles/${a.slug}/`);
	expect(links).toEqual(paths);
	const dates = new Map(entries);
	expect([...dates.keys()]).toEqual(
		['/', '/scale/', '/orbit/', '/articles/', ...paths].map((path) => 'https://a2o.kr' + path)
	);
	for (const article of articles) {
		const path = `/articles/${article.slug}/`;
		const url = 'https://a2o.kr' + path;
		expect(dates.get(url)).toBe(article.updated ?? article.date);
		const raw = await (await request.get(path)).text();
		const result = await page.evaluate((text) => {
			const doc = new DOMParser().parseFromString(text, 'text/html');
			return {
				schema: JSON.parse(doc.querySelector('script[type="application/ld+json"]')!.textContent!),
				links: Array.from(doc.querySelectorAll('.next a'), (a) => a.getAttribute('href')),
				title: doc.querySelector('h1')?.textContent
			};
		}, raw);
		expect(result.title).toBe(article.title);
		expect(result.schema).toMatchObject({
			'@type': 'Article',
			headline: article.title,
			url,
			mainEntityOfPage: url
		});
		expect(result.schema.datePublished).toBe(article.date);
		expect(result.schema.dateModified).toBe(article.updated);
		expect(result.schema.image).toBe(articleImage(article.slug));
		if (result.schema.image) {
			const image = await request.head(new URL(result.schema.image).pathname);
			expect(image.status()).toBe(200);
			expect(image.headers()['content-type']).toContain('image/');
		}
		expect(result.links).toEqual([
			...nextStories[article.diagram].map((a) => `/articles/${a.slug}/`),
			'/articles/'
		]);
	}
});

test('sitemap pages have exactly one stable canonical in source and hydrated head', async ({
	page,
	request
}) => {
	test.setTimeout(90_000);
	const xml = await (await request.get('/sitemap.xml')).text();
	const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
	expect(new Set(urls).size).toBe(urls.length);
	for (const url of urls) {
		expect(url).toMatch(/^https:\/\/a2o\.kr\/(?:[a-z0-9-]+\/)*$/);
		const path = new URL(url).pathname;
		const response = await request.get(path + '?utm_source=canonical-test');
		expect(response.status()).toBe(200);
		const html = await response.text();
		await page.goto(path + '?utm_source=canonical-test');
		const source = await page.evaluate((markup) => {
			const doc = new DOMParser().parseFromString(markup, 'text/html');
			return [...doc.querySelectorAll('link[rel="canonical"]')].map((e) => ({
				href: e.getAttribute('href'),
				head: !!e.closest('head')
			}));
		}, html);
		expect(source).toEqual([{ href: url, head: true }]);
		await expect(page.locator('head link[rel="canonical"]')).toHaveCount(1);
		await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute('href', url);
		expect(response.headers()['x-robots-tag'] ?? '').not.toMatch(/noindex/i);
		await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
	}
});

test('client navigation, article filters and scale state retain page canonicals', async ({
	page,
	isMobile
}) => {
	await page.goto('/articles/?topic=micro');
	await expect(page.locator('.article-card')).toHaveCount(2);
	await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
		'href',
		'https://a2o.kr/articles/'
	);
	await page.locator('.article-card a').first().click();
	await expect(page).toHaveURL(/\/articles\/[a-z-]+\/$/);
	await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
	await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
		'href',
		'https://a2o.kr' + new URL(page.url()).pathname
	);
	if (isMobile) await page.getByRole('button', { name: '메뉴', exact: true }).click();
	await page
		.getByRole('navigation', { name: isMobile ? '모바일 탐색' : '주요 탐색', exact: true })
		.getByRole('link', { name: '크기 탐험하기', exact: false })
		.click();
	await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
		'href',
		'https://a2o.kr/scale/'
	);
	await page.goto('/scale/?object=earth&at=7.1&utm_source=canonical-test&unknown=keep');
	await expect(page.getByRole('slider', { name: '로그 눈금 탐색' })).toHaveValue('7.1');
	await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
	await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
		'href',
		'https://a2o.kr/scale/'
	);
	expect(new URL(page.url()).searchParams.get('unknown')).toBe('keep');
});
