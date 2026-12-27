import { test, expect } from '@playwright/test';
import { articles } from '../src/lib/content/articles';
import { readingGuides } from '../src/lib/content/reading-guides';
import { objects } from '../src/lib/data/science';

test('a reader can search, switch topics and return to the same filtered results', async ({
	page
}) => {
	await page.goto('/articles/');
	const search = page.getByRole('searchbox', { name: '이야기 찾기' });
	const cards = page.locator('.article-card');
	const topics = page.getByRole('navigation', { name: '이야기 주제 필터' });
	const views = page.getByRole('group', { name: '이야기 보기 방식' });
	const compact = views.getByRole('button', { name: '목록', exact: true });
	await compact.click();
	await expect(compact).toHaveAttribute('aria-pressed', 'true');
	await expect(page.locator('.article-art')).toHaveCount(0);
	await search.fill('달 점프');
	await expect(cards).toHaveCount(1);
	await expect(cards).toContainText('달에서는');
	await topics.getByRole('link', { name: '미시 세계' }).click();
	await expect(page.getByRole('heading', { name: '다른 주제에 이야기가 있어요.' })).toBeVisible();
	await page.getByRole('link', { name: /전체에서 1편 보기/ }).click();
	await expect(cards).toHaveCount(1);
	await cards.getByRole('link').click();
	await expect(page.locator('h1')).toHaveText(
		articles.find((a) => a.diagram === 'gravity-jump')!.title
	);
	await page.goBack();
	await expect(search).toHaveValue('달 점프');
	await expect(compact).toHaveAttribute('aria-pressed', 'true');
	await expect(cards).toHaveCount(1);
	await views.getByRole('button', { name: '그림' }).click();
	await expect(cards.locator('.article-art')).toHaveCount(1);
	await search.fill('구름빵을먹고싶다');
	await expect(cards).toHaveCount(0);
	await page.getByRole('button', { name: '다시 찾기' }).click();
	await expect(search).toBeFocused();
	await expect(cards).toHaveCount(articles.length);
	await expect(page).toHaveURL(/\/articles\/$/);
});

test('a comparison keeps its scale and can continue from the home scene', async ({ page }) => {
	await page.goto('/');
	const panel = page.getByRole('region', { name: '로그 스케일 탐험기' });
	await expect(panel.getByRole('button', { name: '일시 정지' })).toBeEnabled();
	const slider = panel.getByRole('slider');
	const selectOnRuler = (id: string) =>
		slider.evaluate(
			(input, v) => {
				(input as HTMLInputElement).value = String(v);
				input.dispatchEvent(new Event('input', { bubbles: true }));
			},
			Math.log10(objects.find((o) => o.id === id)!.meters)
		);
	await selectOnRuler('earth');
	await expect(panel.getByRole('button', { name: '자동 재생' })).toBeEnabled();
	const discs = panel.locator('.diameter');
	await expect(discs).toHaveCount(2);
	await expect(panel.locator('.difference')).toContainText('638 km');
	await selectOnRuler('neptune');
	await expect(discs.first()).toContainText('해왕성');
	await expect(discs.last()).toContainText('천왕성');
	await page.locator('.hero-actions .primary').click();
	await expect(page).toHaveURL(/\/scale\/\?object=neptune/);
	await expect(panel.getByRole('heading', { name: '해왕성', exact: true })).toBeVisible();
	await expect(panel.locator('.comparison > p')).toContainText('3.9배');
	await panel.locator('.comparison summary').click();
	await expect(panel.locator('.object-context')).toContainText('49,244 km');
	await panel.getByRole('link', { name: '표에서 해왕성 보기' }).click();
	await expect(page).toHaveURL(/\/scale\/\?object=neptune#measure-neptune$/);
	await expect(page.locator('tr:target')).toBeInViewport();
	await expect(page.locator('tr:target')).toContainText('49,244 km');
});

test('chapter links and the shortcut point to the part the reader is seeing', async ({
	page,
	isMobile
}) => {
	await page.goto('/articles/earth-moon/');
	const nav = page.getByRole('navigation', { name: '이 글의 순서' });
	const active = nav.locator('[aria-current=location]');
	await page.locator('.try-link').click();
	await expect(page.locator('#try-it')).toBeInViewport();
	await expect(active).toHaveAttribute('href', '#question-2');
	if (!isMobile) await expect(nav).toBeInViewport();
	await nav.locator('[href="#question-1"]').click();
	await expect(active).toHaveAttribute('href', '#question-1');
	await expect(page.locator('#question-1')).toBeInViewport();
	const ruler = page.locator('.distance-figure .earth-ruler circle');
	await expect(ruler).toHaveCount(30);
	const width =
		Number(await page.locator('.distance-figure svg > circle').first().getAttribute('r')) * 2;
	const x = await ruler.evaluateAll((nodes) => nodes.map((n) => Number(n.getAttribute('cx'))));
	expect(x[0]).toBeCloseTo(50 + width / 2, 6);
	expect(x[29]).toBeCloseTo(50 + 29.5 * width, 6);
});

test('orbit names and data fit with enlarged text on a narrow screen', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 844 });
	await page.goto('/orbit/');
	await expect(page.getByTestId('orbit-explorer')).toHaveAttribute('data-status', 'ready');
	await page.getByRole('button', { name: '설정', exact: true }).click();
	await page.getByRole('checkbox', { name: '이름', exact: true }).check();
	await page.getByRole('button', { name: '설정 닫기' }).click();
	await expect(page.locator('.orbit-labels')).toBeVisible();
	await page.addStyleTag({
		content: `
		.orbit-labels button, .stage-heading .eyebrow, .model-notes .data-scroll,
		.model-notes table td, .model-notes table th {font-size:24px !important}
	`
	});
	await expect
		.poll(() =>
			page.evaluate(() => {
				const boxes = [...document.querySelectorAll('.orbit-labels button:not([hidden])')].map(
					(el) => el.getBoundingClientRect()
				);
				if (boxes.length < 2) return false;
				return boxes.every(
					(rect, i) =>
						rect.left >= 0 &&
						rect.right <= window.innerWidth + 0.1 &&
						boxes
							.slice(i + 1)
							.every(
								(other) =>
									rect.right <= other.left ||
									other.right <= rect.left ||
									rect.bottom <= other.top ||
									other.bottom <= rect.top
							)
				);
			})
		)
		.toBe(true);
	const heading = (await page.locator('.stage-heading').boundingBox())!;
	const settings = (await page.locator('.stage-actions').boundingBox())!;
	expect(heading.x + heading.width).toBeLessThan(settings.x);
	await page.locator('.model-notes summary').click();
	await expect(page.locator('.data-scroll tr:visible')).toHaveCount(9);
	expect(
		await page.locator('.data-scroll').evaluate((el) => el.scrollWidth <= el.clientWidth)
	).toBe(true);
});

test('pre-rendered activity links lead to just one non-empty target without any client script', async ({
	request
}, info) => {
	test.skip(info.project.name !== 'desktop', 'Static HTML is identical for both projects.');
	for (const article of articles) {
		const res = await request.get('/articles/' + article.slug + '/');
		const html = await res.text();
		const count = readingGuides[article.diagram].activity ? 1 : 0;
		expect((html.match(/href="#try-it"/g) ?? []).length, article.slug).toBe(count);
		expect((html.match(/id="try-it"/g) ?? []).length, article.slug).toBe(count);
		if (count) expect(html).toMatch(/id="try-it"[^>]*>\s*(?:<!--[^>]*-->\s*)*<[a-z]/);
	}
});

test('featured, scrolling and list cards share the same link feedback', async ({
	page,
	isMobile
}) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	for (const path of ['/', '/articles/']) {
		await page.goto(path);
		for (const selector of path === '/'
			? ['.article-grid a', '.story-index a']
			: ['.articles .article-card a']) {
			const link = page.locator(selector).first();
			await expect(link).toHaveCSS('text-decoration-line', 'none');
			const initial = await link.evaluate((a) => getComputedStyle(a).color);
			if (!isMobile) {
				await link.hover();
				await expect(link).not.toHaveCSS('color', initial);
				await expect(link).toHaveCSS('text-decoration-line', 'none');
			}
			await link.focus();
			await expect(link).toHaveCSS('text-decoration-line', 'none');
		}
	}
});

test('card titles name the links and their pictures and rows are clickable', async ({ page }) => {
	await page.goto('/');
	const topic = page.locator('.topic-main').first();
	const topicLink = topic.getByRole('link');
	await expect(topicLink).toHaveAccessibleName(await topic.locator('h3').innerText());
	await expect(topicLink).toHaveAccessibleDescription(/DNA에서 출발/);
	await topic.click({ position: { x: 12, y: 32 } });
	await expect(page).toHaveURL(/\/scale\/\?object=dna$/);

	await page.goto('/');
	const row = page.locator('.story-index article').first();
	const rowLink = row.getByRole('link');
	const href = await rowLink.getAttribute('href');
	await expect(rowLink).toHaveAccessibleName(await row.locator('h3').innerText());
	await row.click({ position: { x: 8, y: 10 } });
	await expect(page).toHaveURL(href!);

	await page.goto('/articles/');
	const card = page.locator('.articles .article-card').first();
	const link = card.getByRole('link');
	await expect(link).toHaveAccessibleName(articles[0].title);
	await expect(link).toHaveAccessibleDescription(readingGuides[articles[0].diagram].cue);
	await card.click({ position: { x: 30, y: 60 } });
	await expect(page).toHaveURL(`/articles/${articles[0].slug}/`);
});

test('tabbing through mobile headlines keeps the text clear of the floating top button', async ({
	page,
	isMobile
}) => {
	await page.setViewportSize({ width: isMobile ? 390 : 320, height: 844 });
	await page.goto('/');
	await page.evaluate(() => document.fonts.ready);
	const titles = page.locator('.story-index h3 a');
	await titles.first().focus();
	const top = page.getByRole('link', { name: '맨 위로 이동' });
	await expect(top).toBeVisible();
	for (const [i, link] of (await titles.all()).entries()) {
		if (i > 0) await page.keyboard.press('Tab');
		await expect(link).toBeFocused();
		const overlap = await link.evaluate(async (element) => {
			await new Promise<void>((resolve) =>
				requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
			);
			const button = document.querySelector('.back-to-top')!.getBoundingClientRect();
			const range = document.createRange();
			range.selectNodeContents(element);
			return Array.from(range.getClientRects()).some(
				(text) =>
					text.right > button.left &&
					text.left < button.right &&
					text.top < button.bottom &&
					text.bottom > button.top
			);
		});
		expect(overlap, await link.innerText()).toBe(false);
	}
});
