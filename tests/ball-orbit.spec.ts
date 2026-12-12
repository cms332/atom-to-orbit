import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const route = '/articles/how-fast-to-throw-a-ball-around-earth/';
test('custom speeds, the circular preset, history, and both views', async ({ page }, info) => {
	await page.goto(route);
	const lab = page.locator('#ball-orbit'),
		input = lab.getByRole('spinbutton'),
		bar = lab.getByRole('slider');
	await expect(input).toHaveValue('3');
	for (const [speed, ending] of [
		['0', '땅에 닿았어요'],
		['7.5', '땅에 닿았어요'],
		['7.6', '한 바퀴'],
		['9', '한 바퀴'],
		['10.85', '다시 돌아올 타원'],
		['11', '계속 멀어져요']
	]) {
		if (speed === '7.5' || speed === '7.6') {
			await lab.getByRole('button', { name: speed + ' km/초', exact: true }).click();
			await expect(input).toHaveValue(speed);
		} else await input.fill(speed);
		await expect(bar).toHaveValue('0');
		if (speed === '7.6' || speed === '9') {
			await bar.fill('500');
			await expect(lab.locator('.readings')).toContainText(speed === '7.6' ? '150 km' : '8,558 km');
			if (speed === '9') await expect(lab.locator('.readings')).toContainText('4.08 km/초');
		}
		await bar.focus();
		await bar.press('End');
		await expect(lab.getByRole('status')).toContainText(ending);
	}
	await expect(lab.locator('[data-previous]')).toHaveCount(3);
	await expect(lab.locator('.history .line')).toHaveText(['10.85 km/초', '9 km/초', '7.6 km/초']);
	await lab.getByRole('button', { name: /원형 궤도에 맞추기/ }).click();
	expect(Number(await input.inputValue())).toBeCloseTo(7.672598588, 8);
	await bar.fill('500');
	const path = await lab.locator('[data-track]').getAttribute('d');
	await expect(lab.locator('.readings')).toContainText('400 km');
	await expect(lab.locator('.readings')).toContainText('7.67 km/초');
	expect(
		parseFloat((await lab.locator('[data-gravity]').getAttribute('transform'))!.slice(7))
	).toBeCloseTo(-90, 4);
	const scale = () =>
		lab.locator('[data-earth]').evaluate((el: SVGCircleElement) => el.getCTM()!.a);
	const withHistory = await scale();
	await lab.getByRole('button', { name: '공 가까이' }).click();
	expect(await scale()).toBeGreaterThan(withHistory);
	expect(await lab.locator('[data-track]').getAttribute('d')).toBe(path);
	await lab.getByRole('button', { name: '경로 전체' }).click();
	await bar.fill('800');
	await bar.fill('500');
	expect(await lab.locator('[data-track]').getAttribute('d')).toBe(path);
	await lab.getByRole('button', { name: '이전 길 지우기' }).click();
	await expect(lab.locator('[data-previous]')).toHaveCount(0);
	expect(await scale()).toBeGreaterThan(withHistory);
	await lab.getByRole('button', { name: '9 km/초', exact: true }).click();
	await bar.fill('920');
	for (const width of info.project.name === 'mobile' ? [320, 390] : [768, 1440]) {
		await page.setViewportSize({ width, height: 900 });
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
			width
		);
		await lab.screenshot({ path: 'artifacts/ball-orbit/' + width + '-flight.png' });
	}
	await input.fill('13');
	await expect(lab.getByRole('button', { name: '공 보내기' })).toBeDisabled();
	await input.fill('');
	await expect(bar).toBeDisabled();
});
test('the speed reading follows the flight and gravity points towards Earth in both views', async ({
	page
}) => {
	await page.goto(route);
	const lab = page.locator('#ball-orbit');
	const bar = lab.getByRole('slider');
	await lab.getByRole('button', { name: '9 km/초', exact: true }).click();
	const readings = lab.locator('.readings');
	await expect(readings).toContainText('9.00 km/초');
	for (const view of ['경로 전체', '공 가까이']) {
		await lab.getByRole('button', { name: view }).click();
		for (const time of [0, 250, 500, 750, 1000]) {
			await bar.fill(String(time));
			const alignment = await lab.locator('[data-plot]').evaluate((svg) => {
				const earth = svg.querySelector<SVGCircleElement>('[data-earth]')!.getCTM()!;
				const arrow = svg.querySelector<SVGGElement>('[data-gravity]')!.getCTM()!;
				const dx = earth.e - arrow.e,
					dy = earth.f - arrow.f;
				return (dx * arrow.a + dy * arrow.b) / (Math.hypot(dx, dy) * Math.hypot(arrow.a, arrow.b));
			});
			expect(alignment).toBeCloseTo(1, 6);
			if (time === 500) await expect(readings).toContainText('4.08 km/초');
		}
		await expect(readings).toContainText('9.00 km/초');
	}
});
test('playback shares the physical clock with scrubbing, stops and resets', async ({ page }) => {
	await page.goto(route);
	const lab = page.locator('#ball-orbit');
	await expect(lab.getByRole('button', { name: '공 보내기' })).toBeVisible();
	await page.clock.install();
	await lab.getByRole('button', { name: '공 보내기' }).click();
	await page.clock.runFor(3200);
	await lab.getByRole('button', { name: '잠깐 멈춤' }).click();
	const bar = lab.getByRole('slider'),
		at = await bar.inputValue();
	expect(Number(at)).toBeGreaterThan(230);
	expect(Number(at)).toBeLessThan(360);
	await page.clock.runFor(800);
	await expect(bar).toHaveValue(at);
	await lab.getByRole('button', { name: '계속 보기' }).click();
	await page.clock.fastForward(9500);
	await expect(lab.getByRole('status')).toContainText('공이 땅에 닿았어요');
	await expect(lab.locator('.readings')).toContainText('5분 27초');
	await lab.getByRole('button', { name: '다시 보기' }).click();
	await lab.getByRole('button', { name: /원형 궤도에/ }).click();
	await page.clock.fastForward(800);
	await expect(bar).toHaveValue('0');
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await lab.getByRole('button', { name: '공 보내기' }).click();
	await page.clock.fastForward(12500);
	await expect(lab.getByRole('status')).toContainText('같은 높이로 한 바퀴');
	await expect(lab.locator('.readings')).toContainText('92분 25초');
	await lab.getByRole('button', { name: '처음으로' }).click();
	await expect(bar).toHaveValue('0');
	expect(
		(
			await new AxeBuilder({ page })
				.include('#ball-orbit')
				.withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
				.analyze()
		).violations
	).toEqual([]);
});
test('prerendered explanations and sources are readable without scripts', async ({
	browser,
	baseURL,
	request
}) => {
	const ctx = await browser.newContext({ baseURL, javaScriptEnabled: false });
	try {
		const page = await ctx.newPage();
		await page.goto('/articles/?topic=gravity-and-space');
		await page.getByRole('link', { name: /얼마나 빠르게 공을 던져야/ }).click();
		await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
			'href',
			'https://a2o.kr' + route
		);
		await expect(page.locator('#ball-orbit')).toContainText('9km/초에서는 길쭉한 타원');
		const guide = page.locator('#ball-orbit .speed-guide');
		await expect(guide.locator('dl')).toBeHidden();
		await guide.locator('summary').click();
		for (const speed of ['7.554932', '7.672599', '10.850693']) {
			await expect(guide.locator('dl')).toContainText(speed);
		}
		await page.locator('#ball-orbit .model-notes summary').click();
		await expect(page.locator('#ball-orbit .model-notes')).toContainText('6,771km');
		await page.locator('.sources-disclosure summary').click();
		await expect(page.locator('.sources-disclosure li')).toHaveCount(7);
		expect((await request.get('/og-ball-orbit.png')).ok()).toBeTruthy();
		expect((await request.get('/ball-orbit.svg')).ok()).toBeTruthy();
		expect(await (await request.get('/sitemap.xml')).text()).toContain(
			'<loc>https://a2o.kr' + route + '</loc>'
		);
	} finally {
		await ctx.close();
	}
});
