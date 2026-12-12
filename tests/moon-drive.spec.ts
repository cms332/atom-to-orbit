import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const route = '/articles/how-long-to-drive-to-the-moon/';

test('a day, a month and arrival share a linear ruler and fixed trip total', async ({ page }) => {
	await page.goto('/articles/?topic=cosmos');
	await page
		.getByRole('link', { name: '지구에서 달까지 자동차로 간다면 얼마나 걸릴까?', exact: true })
		.click();
	const lab = page.locator('#moon-drive');
	const click = (name: string) => lab.getByRole('button', { name, exact: true }).click();
	const readings = lab.locator('dd');
	const marker = lab.locator('svg line');
	await expect(readings.nth(0)).toContainText('160일 4시간');
	await expect(readings.nth(2)).toHaveText('0km');
	await click('하루 뒤 보기');
	await expect(lab.getByRole('status')).toContainText('하루 동안 2,400km');
	expect(Number(await marker.getAttribute('x2'))).toBeCloseTo(36 + (528 * 2400) / 384400, 6);
	await click('30일 뒤 보기');
	await expect(readings.nth(1)).toHaveText('30일');
	await expect(readings.nth(2)).toHaveText('72,000km');
	await expect(readings.nth(0)).toContainText('160일 4시간');
	await click('도착했을 때 보기');
	await expect(readings.nth(2)).toHaveText('384,400km');
	await expect(marker).toHaveAttribute('x2', '564');
	await click('시속 200km');
	await expect(readings.nth(0)).toContainText('80일 2시간');
	await expect(readings.nth(2)).toHaveText('0km');
	const speed = lab.getByRole('slider', { name: '자동차의 빠르기' });
	await speed.fill('160');
	await speed.press('ArrowLeft');
	await expect(readings.nth(0)).toContainText('106일 18시간 40분');
	await click('시속 50km');
	await expect(readings.nth(0)).toContainText('320일 8시간');
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await lab.getByRole('button', { name: '하루 뒤 보기' }).press('Enter');
	await expect(readings.nth(2)).toHaveText('1,200km');
	const quiz = page.getByRole('complementary', { name: '달까지 자동차 여행 확인 문제' });
	await quiz.getByRole('button', { name: '반으로 줄어요.' }).click();
	await quiz.getByRole('button', { name: '아니요. 길은 같고 걸리는 시간이 달라져요.' }).click();
	for (const result of await quiz.getByRole('status').all())
		await expect(result).toContainText('맞아요.');
	await page.setViewportSize({ width: 320, height: 790 });
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
	expect((await new AxeBuilder({ page }).include('#moon-drive').analyze()).violations).toEqual([]);
});

test('play, pause, speed changes, hiding the tab and the final 400 km', async ({ page }) => {
	await page.goto(route);
	const lab = page.locator('#moon-drive');
	const click = (name: string) => lab.getByRole('button', { name, exact: true }).click();
	const distance = lab.locator('dd').nth(2);
	await expect(lab.getByRole('button', { name: '출발하기' })).toBeVisible();
	await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
	await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
	await click('출발하기');
	await page.clock.runFor(1000);
	await click('멈추기');
	await expect(distance).toHaveText('24,000km');
	await page.clock.runFor(1000);
	await expect(distance).toHaveText('24,000km');
	await click('이어 보기');
	await page.clock.runFor(500);
	await click('30일 뒤 보기');
	await page.clock.runFor(1000);
	await expect(distance).toHaveText('72,000km');
	await click('이어 보기');
	await click('시속 200km');
	await expect(distance).toHaveText('0km');
	await click('출발하기');
	await page.clock.runFor(1000);
	await page.evaluate(() => {
		Object.defineProperty(document, 'hidden', { configurable: true, value: true });
		document.dispatchEvent(new Event('visibilitychange'));
	});
	await page.clock.runFor(1000);
	await expect(distance).toHaveText('48,000km');
	await click('시속 100km');
	await click('출발하기');
	await page.clock.runFor(16000);
	await click('멈추기');
	await expect(distance).toHaveText('384,000km');
	await click('이어 보기');
	await page.clock.runFor(48);
	await expect(distance).toHaveText('384,400km');
	await expect(lab.getByRole('status')).toContainText('160일 4시간 만에 도착했어요.');
	await click('다시 출발하기');
	await page.clock.runFor(200);
	await click('처음으로');
	await expect(distance).toHaveText('0km');
});

test('static story, quiz, sources and related articles can be read without scripts', async ({
	browser,
	baseURL,
	request
}) => {
	const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
	try {
		const page = await context.newPage();
		await page.goto(route);
		await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
			'href',
			'https://a2o.kr' + route
		);
		await expect(page.locator('#moon-drive')).toContainText('160일 4시간');
		await expect(page.locator('#moon-drive button')).toHaveCount(0);
		await expect(page.locator('.drive-times td')).toHaveText(['약 320일', '약 160일', '약 80일']);
		await page.locator('#moon-drive summary').click();
		await page.locator('#moon-drive .model-notes a').click();
		await expect(page.locator('#source-moon-ld')).toBeInViewport();
		await expect(page.locator('.sources-disclosure li')).toHaveCount(3);
		await page.locator('.quiz summary').first().click();
		await expect(page.locator('.quiz details p').first()).toBeVisible();
		await expect(page.locator('.explorer-invitation a')).toHaveCount(2);
		expect((await request.get('/og-moon-drive.png')).headers()['content-type']).toContain(
			'image/png'
		);
		expect(await (await request.get('/sitemap.xml')).text()).toContain(
			'<loc>https://a2o.kr' + route + '</loc>'
		);
	} finally {
		await context.close();
	}
});
