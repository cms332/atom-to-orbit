import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const route = '/articles/how-submarines-dive-and-surface/';

test('tank, forces and motion follow keyboard controls, pause and reset', async ({
	page
}, info) => {
	await page.goto(route);
	const lab = page.locator('#submarine-lab');
	const water = lab.locator('[data-water]');
	const craft = lab.locator('[data-craft]');
	const start = await craft.getAttribute('transform');
	await expect(water).toHaveAttribute('height', '34');
	const tank = lab.locator('.instrument p').first();
	await expect(tank).toContainText('현재 10.0 L · 목표 10 L');
	const fill = lab.getByRole('button', { name: '물 채우기' });
	await fill.focus();
	await page.keyboard.press('Enter');
	await expect(lab.locator('.readings')).toContainText('내려가는 중');
	await lab.getByRole('button', { name: '잠깐 멈춤' }).click();
	await expect(tank).toContainText('목표 20 L');
	const paused = await craft.getAttribute('transform');
	expect(paused).not.toBe(start);
	expect(Number(await water.getAttribute('height'))).toBeGreaterThan(34);
	await page.waitForTimeout(180);
	expect(await craft.getAttribute('transform')).toBe(paused);
	await lab.getByRole('button', { name: '계속 보기' }).click();
	await expect.poll(() => craft.getAttribute('transform')).not.toBe(paused);
	await lab.getByRole('button', { name: '공기로 물 밀어내기' }).click();
	await expect(tank).toContainText('목표 0 L');
	await expect(lab.locator('.flow')).toContainText('공기 통');
	await expect(lab.locator('.readings')).toContainText('올라가는 중');
	await lab.getByRole('button', { name: '균형 맞추기' }).click();
	await expect(tank).toContainText('목표 10 L');
	await expect(lab.getByRole('button', { name: '균형 맞추기' })).toHaveAttribute(
		'aria-pressed',
		'true'
	);
	await lab.getByRole('button', { name: '처음으로' }).click();
	await expect(craft).toHaveAttribute('transform', start!);
	await expect(water).toHaveAttribute('height', '34');
	await expect(tank).toContainText('현재 10.0 L · 목표 10 L');
	await expect(lab.getByRole('button', { name: '계속 보기' })).toBeDisabled();
	for (const width of info.project.name === 'mobile' ? [320, 390] : [768, 1440]) {
		await page.setViewportSize({ width, height: width < 500 ? 740 : 900 });
		expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
			true
		);
		const ocean = await lab.locator('.ocean').boundingBox();
		const buttons = await lab.locator('.actions').boundingBox();
		expect(buttons!.y + buttons!.height - ocean!.y).toBeLessThan(570);
		await lab.screenshot({ path: `artifacts/submarine/${width}-lab.png` });
	}
});

test('the craft can leave the floor and float partly above the surface', async ({ page }) => {
	test.setTimeout(100_000);
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto(route);
	const lab = page.locator('#submarine-lab');
	const fill = lab.getByRole('button', { name: '물 채우기' });
	await expect(fill).toBeVisible();
	const arrows = lab.locator('.instrument g[transform] > path');
	const arrowLengths = () =>
		arrows.evaluateAll((paths) =>
			paths.map((path) => Math.abs(Number(path.getAttribute('d')?.match(/V(-?[\d.]+)/)?.[1])))
		);
	const [initialUp, initialDown] = await arrowLengths();
	expect(initialUp).toBeGreaterThan(0);
	expect(initialDown).toBe(initialUp);
	await page.clock.install();
	await fill.click();
	await page.clock.runFor(14_000);
	await expect(lab.locator('.ocean p')).toContainText('바닥에 닿았어요');
	await expect(lab.locator('.ocean p')).toContainText('바닥이 몸체를 받쳐 줘요');
	await expect(lab.locator('.readings')).toContainText('무게가 더 커요');
	await expect(lab.locator('.readings')).toContainText('거의 멈췄어요');
	await expect(lab.locator('.instrument p').first()).toContainText('현재 20.0 L · 목표 20 L');
	await expect(lab.locator('[data-water]')).toHaveAttribute('height', '68');
	const [bottomUp, bottomDown] = await arrowLengths();
	expect(bottomUp).toBe(initialUp);
	expect(bottomDown / bottomUp).toBeCloseTo(1078 / 980, 6);
	await lab.getByRole('button', { name: '공기로 물 밀어내기' }).click();
	await page.clock.runFor(48_000);
	await expect(lab.locator('.ocean p')).toContainText('0.15 m');
	await expect(lab.locator('.ocean p')).toContainText('몸체 일부가 물 위에 있어요');
	await expect(lab.locator('[data-water]')).toHaveAttribute('height', '0');
	await expect(lab.locator('.instrument p').first()).toContainText('현재 0.0 L · 목표 0 L');
	await expect(lab.locator('.readings')).toContainText('두 힘이 같아요');
	const [surfaceUp, surfaceDown] = await arrowLengths();
	expect(surfaceUp / initialUp).toBeCloseTo(882 / 980, 4);
	expect(surfaceUp).toBeCloseTo(surfaceDown, 3);
	await lab.locator('summary').click();
	await expect(lab.locator('details')).toContainText('90.0L');
	await expect(lab.locator('details')).toContainText('부력은 882.0N, 무게는 882.0N');
	expect(
		(
			await new AxeBuilder({ page })
				.include('#submarine-lab')
				.withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
				.analyze()
		).violations
	).toEqual([]);
});

test('the article and a worked example are readable without JavaScript', async ({
	browser,
	baseURL,
	request
}) => {
	const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
	const page = await context.newPage();
	await page.goto('/articles/?topic=water-and-ice');
	await page.getByRole('link', { name: /잠수함은 어떻게/ }).click();
	await expect(page).toHaveURL(new RegExp(route + '$'));
	await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
		'href',
		'https://a2o.kr' + route
	);
	await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
		'content',
		'https://a2o.kr/og-submarine.png'
	);
	expect((await request.get('/og-submarine.png')).ok()).toBe(true);
	expect(await (await request.get('/sitemap.xml')).text()).toContain(
		'<loc>https://a2o.kr' + route + '</loc>'
	);
	const lab = page.locator('#submarine-lab');
	await expect(lab.locator('.fallback')).toContainText('10L');
	await lab.getByText('계산과 모형 설명', { exact: true }).click();
	await expect(lab.locator('details')).toContainText('980.0N');
	await expect(page.locator('.explorer-invitation .primary')).toHaveAttribute(
		'href',
		'/articles/will-melting-ice-overflow/'
	);
	await page.locator('.sources-disclosure summary').click();
	await expect(page.locator('.sources-disclosure li')).toHaveCount(4);
	await context.close();
});
