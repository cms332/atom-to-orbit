import { test, expect } from '@playwright/test';

const route = '/articles/why-winter-days-are-shorter/';

test('both Earth axes stay parallel and each sun-facing half is illuminated', async ({ page }) => {
	await page.goto(route);
	const geometry = await page.locator('#season-tilt [data-earth]').evaluateAll((earths) =>
		earths
			.filter((earth) => earth.getBoundingClientRect().width > 0)
			.map((earth) => {
				const globe = earth as SVGGElement;
				const axis = globe.querySelector('[data-axis]') as SVGLineElement;
				const light = globe.querySelector('[data-lit-half]') as SVGPathElement;
				const sun = globe.closest('svg')!.querySelector('[data-sun]') as SVGCircleElement;
				const center = new DOMPoint(0, 0).matrixTransform(globe.getScreenCTM()!);
				const sunCenter = new DOMPoint(sun.cx.baseVal.value, sun.cy.baseVal.value).matrixTransform(
					sun.getScreenCTM()!
				);
				const south = new DOMPoint(axis.x1.baseVal.value, axis.y1.baseVal.value).matrixTransform(
					axis.getScreenCTM()!
				);
				const north = new DOMPoint(axis.x2.baseVal.value, axis.y2.baseVal.value).matrixTransform(
					axis.getScreenCTM()!
				);
				const isLit = (x: number) => {
					const point = new DOMPoint(x, 0)
						.matrixTransform(globe.getScreenCTM()!)
						.matrixTransform(light.getScreenCTM()!.inverse());
					// A page offset can leave y=-2e-13 after the two CTM transforms.
					// Chromium misclassifies that point on the arc's horizontal seam.
					if (Math.abs(point.y) < 1e-9) point.y = 0;
					return light.isPointInFill(point);
				};
				return {
					season: globe.dataset.season,
					tilt: (Math.atan2(north.x - south.x, south.y - north.y) * 180) / Math.PI,
					sunToRight: sunCenter.x > center.x,
					leftLit: isLit(-28),
					rightLit: isLit(28)
				};
			})
	);
	expect(geometry).toHaveLength(2);
	// Looking at the orbital plane from 30° above keeps the axes parallel but foreshortens vertical distances.
	const projectedTilt =
		(Math.atan(Math.tan((23.44 * Math.PI) / 180) / Math.cos(Math.PI / 6)) * 180) / Math.PI;
	for (const earth of geometry) {
		expect(earth.tilt).toBeCloseTo(projectedTilt, 3);
		expect(earth.leftLit).toBe(!earth.sunToRight);
		expect(earth.rightLit).toBe(earth.sunToRight);
		expect(earth.sunToRight).toBe(earth.season === 'summer');
	}
});

test('one solar-time selection compares all three unrounded daylight intervals', async ({
	page
}, info) => {
	await page.goto(route);
	const lab = page.locator('#daylight-comparison');
	const slider = lab.getByRole('slider');
	await expect(slider).toHaveValue('0');
	await expect(slider).toHaveAttribute('aria-valuetext', '한낮');
	await lab.screenshot({ path: `artifacts/winter-days/${info.project.name}-noon.png` });
	await lab.getByRole('button', { name: '한낮에서 5시간 뒤', exact: true }).click();
	await expect(slider).toHaveValue('5');
	await expect(slider).toHaveAttribute('aria-valuetext', '한낮에서 5시간 뒤');
	const tilt = page.locator('#season-tilt');
	await expect(tilt.getByRole('slider')).toHaveValue('5');
	await expect(tilt.locator('[data-globe-phase]')).toHaveText(['여름 · 낮', '겨울 · 밤']);
	const onLight = await tilt.locator('[data-earth]').evaluateAll((earths) =>
		earths.map((earth) => {
			const point = earth.querySelector('[data-location]') as SVGCircleElement;
			const light = earth.querySelector('[data-lit-half]') as SVGPathElement;
			return light.isPointInFill(new DOMPoint(point.cx.baseVal.value, point.cy.baseVal.value));
		})
	);
	expect(onLight).toEqual([true, false]);
	await expect(lab.locator('[data-daylight-status]')).toHaveText([
		'아직 낮이에요',
		'아직 낮이에요',
		'해가 진 뒤예요'
	]);
	const bars = await lab.locator('[data-daylight-bar]').evaluateAll((elements) =>
		elements.map((element) => {
			const bar = element.getBoundingClientRect();
			const daylight = element.querySelector('[data-daylight-span]')!.getBoundingClientRect();
			const marker = element.querySelector('[data-time-marker]')!.getBoundingClientRect();
			return {
				width: bar.width,
				dayHours: (daylight.width / bar.width) * 24,
				sunrise: (daylight.left - bar.left) / bar.width,
				sunset: (daylight.right - bar.left) / bar.width,
				marker: (marker.left + marker.width / 2 - bar.left) / bar.width
			};
		})
	);
	expect(bars).toHaveLength(3);
	for (const [i, bar] of bars.entries()) {
		expect(bar.width).toBeCloseTo(bars[0].width, 1);
		expect(bar.dayHours).toBeCloseTo([14.590936, 12, 9.409064][i], 2);
		expect(bar.sunrise + bar.sunset).toBeCloseTo(1, 3);
		expect(bar.marker).toBeCloseTo(17 / 24, 2);
	}
	await slider.focus();
	await page.keyboard.press('ArrowLeft');
	await expect(slider).toHaveValue('4.75');
	await expect(slider).toHaveAttribute('aria-valuetext', /4시간 45분 뒤/);
	await tilt.getByRole('button', { name: '한낮', exact: true }).click();
	await expect(slider).toHaveValue('0');
	await expect(tilt.locator('[data-globe-phase]')).toHaveText(['여름 · 낮', '겨울 · 낮']);
});

test('the article is discoverable and its figures keep the same scale at small widths', async ({
	page,
	request
}, info) => {
	const errors: string[] = [];
	page.on('pageerror', (error) => errors.push(error.message));
	await page.goto(route + '?utm_source=local-test');
	await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
	await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
		'href',
		'https://a2o.kr' + route
	);
	await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
		'content',
		'https://a2o.kr/og-winter-days.png'
	);
	expect((await request.get('/og-winter-days.png')).ok()).toBe(true);
	const sitemap = await request.get('/sitemap.xml');
	expect(sitemap.ok()).toBe(true);
	expect(await sitemap.text()).toContain(`<loc>https://a2o.kr${route}</loc>`);
	const lab = page.locator('#daylight-comparison');
	await lab.getByRole('button', { name: '한낮에서 5시간 뒤', exact: true }).click();
	for (const width of info.project.name === 'mobile' ? [320, 390] : [768, 1440]) {
		await page.setViewportSize({ width, height: 1000 });
		expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
			true
		);
		const widths = await lab
			.locator('[data-daylight-bar]')
			.evaluateAll((bars) => bars.map((bar) => bar.getBoundingClientRect().width));
		expect(widths).toHaveLength(3);
		for (const barWidth of widths) expect(barWidth).toBeCloseTo(widths[0], 1);
		await page
			.locator('#season-tilt')
			.screenshot({ path: `artifacts/winter-days/${width}-tilt.png` });
		await lab.screenshot({ path: `artifacts/winter-days/${width}-daylight.png` });
	}
	await page.goto('/articles/?topic=cosmos');
	await page.getByRole('link', { name: /겨울에는 왜 해가 일찍 질까/ }).click();
	await expect(page).toHaveURL(new RegExp(`${route}$`));
	await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
		'href',
		'https://a2o.kr' + route
	);
	expect(errors).toEqual([]);
});

test('the seasonal comparison, model assumptions and sources remain readable without JavaScript', async ({
	browser,
	baseURL
}) => {
	const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
	await page.goto(route);
	await expect(
		page.getByRole('heading', { name: '겨울에는 왜 해가 일찍 질까?', exact: true })
	).toBeVisible();
	const lab = page.locator('#daylight-comparison');
	await expect(lab.locator('[data-daylight-bar]')).toHaveCount(3);
	await expect(lab).toContainText('14시간 35분');
	await expect(lab).toContainText('9시간 25분');
	await expect(lab.getByRole('slider')).toHaveCount(0);
	await expect(lab.getByText(/겨울은 해가 진 뒤예요/)).toBeVisible();
	await lab.locator('.model-notes summary').click();
	await expect(lab.locator('.model-notes')).toHaveAttribute('open');
	await expect(lab.locator('.model-notes')).toContainText('37.5');
	const sources = page.locator('.sources-disclosure');
	await sources.locator('summary').click();
	await expect(sources.locator('a[href="https://spaceplace.nasa.gov/seasons/en/"]')).toBeVisible();
	await page.close();
});
