import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const route = '/articles/what-shape-are-raindrops/';

test('sizes share a scale, overlays and keyboard controls, including on a narrow screen', async ({
	page
}) => {
	await page.goto('/articles/?topic=water-and-ice');
	await page
		.getByRole('link', { name: '빗방울은 정말 눈물방울처럼 생겼을까?', exact: true })
		.click();
	const lab = page.locator('#rain-shape');
	const slider = lab.getByRole('slider');
	// Measure the contour itself; Playwright's SVG hit box also includes stroke padding.
	const box = () =>
		lab.locator('.drop-outline').evaluate((el) => {
			const { x, width } = el.getBoundingClientRect();
			return { x, width };
		});
	await expect(slider).toHaveValue('2');
	await lab.getByRole('button', { name: '작은 방울 · 0.5mm' }).click();
	const small = await box();
	await lab.getByRole('button', { name: '큰 방울 · 4.0mm' }).press('Enter');
	expect((await box()).width / small.width).toBeCloseTo(4.3474 / 0.5, 1);
	await lab.getByLabel('동그란 모양과 비교').check();
	await lab.getByLabel('공기의 흐름 보기').check();
	await expect(lab.locator('.reference')).toHaveAttribute('r', '2');
	await expect(lab.locator('.airflow')).toBeVisible();
	await slider.press('End');
	await expect(slider).toHaveValue('5');
	await expect(lab.locator('.reference')).toHaveAttribute('r', '2.5');
	const breakup = page.locator('#rain-breakup');
	await expect(breakup.getByRole('button', { name: '큰 방울이 나뉘는 모습 보기' })).toBeVisible();
	await slider.press('ArrowLeft');
	await expect(slider).toHaveValue('4.9');
	await page.setViewportSize({ width: 320, height: 780 });
	const contour = await box(),
		plot = (await lab.locator('svg[role=img]').boundingBox())!;
	expect(contour.x).toBeGreaterThan(plot.x);
	expect(contour.x + contour.width).toBeLessThan(plot.x + plot.width);
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
	await lab.getByRole('button', { name: '처음으로' }).click();
	await expect(slider).toHaveValue('2');
	await expect(lab.locator('.airflow,.reference')).toHaveCount(0);
	const quiz = page.getByRole('complementary', { name: '빗방울 이야기 확인 문제' });
	await quiz.getByRole('button', { name: '크기와 주변 상황에 따라 달라져요.' }).click();
	await quiz.getByRole('button', { name: '수도꼭지의 물과 아직 이어져 있어요.' }).click();
	for (const result of await quiz.getByRole('status').all())
		await expect(result).toContainText('맞아요.');
	expect(
		(await new AxeBuilder({ page }).include('#rain-shape').include('#rain-breakup').analyze())
			.violations
	).toEqual([]);
});

test('wobble can freeze, size changes restore equilibrium and breakup plays once', async ({
	page
}) => {
	await page.goto(route);
	const lab = page.locator('#rain-shape'),
		breakup = page.locator('#rain-breakup');
	await expect(lab.getByRole('button', { name: '흔들리는 모습 보기' })).toBeVisible();
	await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
	await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
	const stretch = () =>
		lab.locator('.drop-outline').evaluate((el) => el.parentElement!.getAttribute('transform'));
	const rest = await stretch();
	await lab.getByRole('button', { name: '흔들리는 모습 보기' }).click();
	await page.clock.runFor(464);
	expect(await stretch()).not.toEqual(rest);
	await lab.getByRole('button', { name: '멈추기' }).click();
	const still = await stretch();
	await page.clock.runFor(200);
	expect(await stretch()).toBe(still);
	await lab.getByRole('button', { name: '이어 보기' }).click();
	await lab.getByRole('button', { name: '큰 방울 · 4.0mm' }).click();
	expect(await stretch()).toBe(rest);
	await breakup.getByRole('button', { name: '큰 방울이 나뉘는 모습 보기' }).click();
	await page.clock.runFor(4700);
	await expect(breakup.getByRole('button', { name: '다시 보기' })).toBeVisible();
	expect((await breakup.locator('svg path').getAttribute('d'))!.match(/M/g)).toHaveLength(3);
	await breakup.getByRole('button', { name: '다시 보기' }).click();
	await page.clock.runFor(32);
	expect((await breakup.locator('svg path').getAttribute('d'))!.match(/M/g)).toHaveLength(1);
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await expect(breakup.locator('.stages svg')).toHaveCount(3);
	await expect(lab.getByRole('button', { name: '흔들리는 모습 보기' })).toHaveCount(0);
});

test('static diagrams, disclosures, references and answers survive without scripts', async ({
	browser,
	baseURL,
	request
}) => {
	const ctx = await browser.newContext({ baseURL, javaScriptEnabled: false });
	try {
		const page = await ctx.newPage();
		await page.goto(route);
		await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
			'href',
			'https://a2o.kr' + route
		);
		await expect(page.locator('#rain-shape')).toContainText('0.5mm 방울은 거의 둥글고');
		await expect(page.locator('.faucet svg')).toHaveCount(3);
		await expect(page.locator('#rain-breakup svg')).toHaveCount(3);
		await page.locator('#rain-shape summary').click();
		await page.locator('#rain-shape .model-notes a').click();
		await expect(page.locator('#source-rain-outline')).toBeInViewport();
		await expect(page.locator('.sources-disclosure li')).toHaveCount(6);
		await page.locator('.quiz summary').first().click();
		await expect(page.locator('.quiz details p').first()).toContainText('납작해질 수 있어요.');
		expect((await request.get('/og-raindrop.png')).headers()['content-type']).toContain(
			'image/png'
		);
		expect(await (await request.get('/sitemap.xml')).text()).toContain(
			'<loc>https://a2o.kr' + route + '</loc>'
		);
	} finally {
		await ctx.close();
	}
});
