import { test, expect, type Locator } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const route = '/articles/why-you-land-in-the-same-spot-on-a-train/';

function geometry(scene: Locator) {
	return scene.evaluate((svg) => {
		const trail = svg.querySelector<SVGPathElement>('[data-trail]')!;
		const rider = svg
			.querySelector<SVGGElement>('[data-rider]')!
			.transform.baseVal.getItem(0).matrix;
		const end = trail.getPointAtLength(trail.getTotalLength());
		return {
			x: rider.e,
			y: rider.f,
			endX: end.x,
			endY: end.y,
			width: trail.getBBox().width,
			height: trail.getBBox().height,
			arrows: Array.from(
				svg.querySelectorAll<SVGPathElement>('[data-speed-arrows] path'),
				(p) => p.getBBox().width
			),
			floor: Number(svg.querySelector('[data-floor]')!.getAttribute('cx')),
			flag: svg.querySelector('[data-flag]')?.getAttribute('transform')
		};
	});
}

test('both observers follow the same waist point, including when time is rewound', async ({
	page
}) => {
	await page.goto(route);
	const lab = page.locator('#train-jump'),
		slider = lab.getByRole('slider');
	const cabin = lab.locator('[data-view=cabin]'),
		platform = lab.locator('[data-view=platform]');
	const start = await geometry(platform);
	for (const speed of [18, 36, 0]) {
		await lab
			.getByRole('button', { name: speed ? '시속 ' + speed + 'km' : '정지', exact: true })
			.click();
		await expect(slider).toHaveValue('0');
		for (const pct of [25, 50, 100, 25]) {
			await slider.fill(String(pct));
			const [a, b] = await Promise.all([geometry(cabin), geometry(platform)]);
			expect(a.y).toBeCloseTo(b.y, 4);
			expect(a.width).toBe(0);
			expect(a.arrows).toEqual([]);
			expect(b.arrows).toEqual(speed ? [(speed / 3.6) * 4.5, (speed / 3.6) * 4.5] : []);
			expect(a.x).toBe(a.floor);
			expect(b.x).toBeCloseTo(b.floor, 4);
			expect(b.flag).toBe(start.flag);
			const fraction = pct / 100;
			expect(a.y).toBeCloseTo(start.y - 138 * 1.2 * fraction * (1 - fraction), 3);
			expect(b.width).toBeCloseTo(39 * (speed / 3.6) * 0.494872 * fraction, 2);
			expect(b.height).toBeCloseTo(138 * (pct >= 50 ? 0.3 : 0.225), 2);
			for (const g of [a, b]) {
				expect(g.endX).toBeCloseTo(g.x, 3);
				expect(g.endY).toBeCloseTo(g.y, 3);
			}
		}
	}
	await slider.focus();
	await slider.press('End');
	await expect(slider).toHaveValue('100');
	await slider.press('Home');
	await expect(slider).toHaveValue('0');
});

test('scene buttons pause at the exact shared takeoff, peak and landing', async ({ page }) => {
	await page.goto(route);
	const lab = page.locator('#train-jump');
	const platform = lab.locator('[data-view=platform]');
	const select = (name: string) => lab.getByRole('button', { name, exact: true });
	const start = await geometry(platform);
	expect(start.arrows).toHaveLength(2);
	await select('점프 보기').click();
	await select('가장 높은 순간').click();
	await expect(lab.getByRole('slider')).toHaveValue('50');
	await expect(lab.locator('label strong')).toHaveText('0.247초');
	await expect(lab.getByRole('status')).toContainText('위아래 빠르기 0m/s');
	await expect(lab.locator('.reading strong')).toHaveText('30 cm');
	await expect(lab.locator('.scene strong')).toHaveText(['0.00 m', '1.24 m']);
	await expect(select('가장 높은 순간')).toHaveAttribute('aria-pressed', 'true');
	await expect(select('계속 보기')).toBeVisible();
	expect((await geometry(platform)).arrows).toEqual(start.arrows);
	await select('착지').click();
	await expect(lab.locator('label strong')).toHaveText('0.495초');
	await expect(lab.getByRole('slider')).toHaveValue('100');
	await expect(lab.locator('.scene strong')).toHaveText(['0.00 m', '2.47 m']);
	await select('출발').click();
	await expect(lab.getByRole('slider')).toHaveValue('0');
	expect(await geometry(platform)).toEqual(start);
});

test('play, pause, resume, change speed and hold the landing frame', async ({ page }) => {
	await page.goto(route);
	const lab = page.locator('#train-jump');
	await expect(lab.getByRole('button', { name: '점프 보기' })).toBeVisible();
	await page.clock.install();
	await lab.getByRole('button', { name: '점프 보기' }).click();
	await page.clock.runFor(700);
	await lab.getByRole('button', { name: '잠깐 멈춤' }).click();
	const stopped = Number(await lab.getByRole('slider').inputValue());
	expect(stopped).toBeGreaterThan(20);
	expect(stopped).toBeLessThan(65);
	await page.clock.runFor(500);
	await expect(lab.getByRole('slider')).toHaveValue(String(stopped));
	await lab.getByRole('button', { name: '계속 보기' }).click();
	await page.clock.runFor(1800);
	await expect(lab.getByRole('status')).toContainText('착지 순간');
	await expect(lab.locator('.scene strong')).toHaveText(['0.00 m', '2.47 m']);
	await page.clock.runFor(1000);
	await expect(lab.getByRole('slider')).toHaveValue('100');
	await lab.getByRole('button', { name: '다시 보기' }).click();
	await lab.getByRole('button', { name: '시속 36km' }).click();
	await page.clock.runFor(500);
	await expect(lab.getByRole('slider')).toHaveValue('0');
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await lab.getByRole('button', { name: '점프 보기' }).click();
	await page.clock.runFor(2200);
	await expect(lab.locator('.scene strong')).toHaveText(['0.00 m', '4.95 m']);
	expect(
		(
			await new AxeBuilder({ page })
				.include('#train-jump')
				.withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
				.analyze()
		).violations
	).toEqual([]);
});

test('both scales fit small and wide screens', async ({ page }, info) => {
	await page.goto(route);
	const lab = page.locator('#train-jump');
	await lab.getByRole('button', { name: '시속 36km' }).click();
	await lab.getByRole('slider').fill('100');
	await page.evaluate(() => document.fonts.ready);
	for (const width of info.project.name === 'mobile' ? [320, 390] : [768, 1440]) {
		await page.setViewportSize({ width, height: 900 });
		const [a, b] = await lab
			.locator('.scenes svg')
			.evaluateAll((items) => items.map((el) => el.getBoundingClientRect().width));
		expect(a).toBeCloseTo(b, 0);
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
			width
		);
		await lab.screenshot({ path: 'artifacts/train-jump/' + width + '-landing.png' });
	}
});

test('the article, diagram explanation, share image and sources work without JavaScript', async ({
	browser,
	baseURL,
	request
}) => {
	const ctx = await browser.newContext({ baseURL, javaScriptEnabled: false });
	try {
		const page = await ctx.newPage();
		await page.goto('/articles/?topic=force-and-motion');
		await page
			.getByRole('link', { name: '달리는 차 안에서 점프하면 왜 뒤로 날아가지 않을까?' })
			.click();
		await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
			'href',
			'https://a2o.kr' + route
		);
		await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
			'content',
			'https://a2o.kr/og-train-jump.png'
		);
		expect((await request.get('/og-train-jump.png')).ok()).toBeTruthy();
		expect(await (await request.get('/sitemap.xml')).text()).toContain(
			'<loc>https://a2o.kr' + route + '</loc>'
		);
		await expect(page.locator('#train-jump')).toContainText('약 2.5m');
		await page.locator('#train-jump summary').click();
		await expect(page.locator('#train-jump details')).toContainText('약 0.495초');
		await page.locator('.sources-disclosure summary').click();
		await expect(page.locator('.sources-disclosure li')).toHaveCount(5);
	} finally {
		await ctx.close();
	}
});
