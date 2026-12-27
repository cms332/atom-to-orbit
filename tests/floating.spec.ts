import { test, expect } from '@playwright/test';
const route = '/articles/why-astronauts-float/';
test('room geometry, play/pause/resume and manual stages explain shared free fall', async ({
	page
}) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto(route);
	const lab = page.locator('#falling-rooms'),
		slider = lab.getByRole('slider');
	await expect(slider).toHaveValue('0');
	await page.clock.install();
	await lab.getByRole('button', { name: '공 놓기', exact: true }).click();
	await page.clock.runFor(2000);
	await lab.getByRole('button', { name: '일시정지', exact: true }).click();
	const paused = await slider.inputValue();
	expect(Number(paused)).toBeCloseTo(0.5, 1);
	await page.clock.runFor(1000);
	await expect(slider).toHaveValue(paused);
	await lab.getByRole('button', { name: '중간', exact: true }).click();
	const geometry = await lab.locator('[data-room]').evaluateAll((rooms) =>
		rooms.map((room) => {
			const ball = room.querySelector('[data-ball]') as SVGCircleElement;
			const floor = room.querySelector('[data-floor]') as SVGPathElement;
			const svg = room.querySelector('svg')!;
			const transform = room.querySelector('[data-room-body]') as SVGGElement;
			const offset = transform.transform.baseVal.consolidate()!.matrix.f;
			return {
				bottom: ball.cy.baseVal.value + ball.r.baseVal.value,
				floor: floor.getPointAtLength(0).y + offset,
				height: svg.viewBox.baseVal.height
			};
		})
	);
	expect(geometry[0].floor - geometry[0].bottom).toBeCloseTo(0.559 * 70, 4);
	expect(geometry[1].floor - geometry[1].bottom).toBeCloseTo(70, 4);
	await lab.getByRole('button', { name: '계속 보기' }).click();
	await page.clock.runFor(2100);
	await expect(slider).toHaveValue('1');
	await expect(lab).toContainText('바닥이 공을 받쳐 줘요.');
	await lab.getByRole('button', { name: '처음으로', exact: true }).click();
	await expect(slider).toHaveValue('0');
	await slider.focus();
	await page.keyboard.press('ArrowRight');
	expect(Number(await slider.inputValue())).toBeGreaterThan(0);
	await lab.getByRole('button', { name: '마지막', exact: true }).click();
	await page.goto('/articles/');
	await page.goto(route);
	await expect(page.locator('#falling-rooms input')).toHaveValue('0');
});
test('article, orbit positions and sources remain readable at narrow widths', async ({
	page
}, info) => {
	await page.goto(route);
	await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
		'href',
		'https://a2o.kr' + route
	);
	await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
		'content',
		'https://a2o.kr/og-floating.png'
	);
	const figure = page.locator('#station-orbit');
	for (const [i, label] of ['위쪽', '오른쪽', '아래쪽', '왼쪽'].entries()) {
		await figure.getByRole('button', { name: label, exact: true }).click();
		await expect(figure.locator('[data-directions]')).toHaveAttribute('data-position', String(i));
	}
	for (const width of info.project.name === 'mobile' ? [320, 390] : [768, 1440]) {
		await page.setViewportSize({ width, height: 1000 });
		expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
			true
		);
		await page
			.locator('#falling-rooms')
			.getByRole('button', { name: '마지막', exact: true })
			.click();
		await page
			.locator('#falling-rooms')
			.screenshot({ path: `artifacts/floating/${width}-rooms.png` });
		await figure.screenshot({ path: `artifacts/floating/${width}-orbit.png` });
	}
	await page.goto('/articles/?topic=cosmos');
	await expect(
		page.getByRole('link', { name: /우주정거장에서는 왜 몸이 둥둥 뜰까/ })
	).toBeVisible();
});
test('static comparison and explanations survive without JavaScript', async ({
	browser,
	baseURL
}) => {
	const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
	await page.goto(route);
	await expect(page.locator('#falling-rooms')).toContainText('바닥이 공을 받쳐 줘요.');
	await expect(page.locator('#falling-rooms .gap').nth(1)).toContainText('1.00m');
	await page.getByText('몸의 질량도 사라질까요?', { exact: true }).click();
	await expect(page.getByText(/몸을 이루는 물질의 양이 사라지지는/)).toBeVisible();
	await page.getByText('자료 및 출처', { exact: true }).click();
	await expect(
		page.getByRole('link', { name: 'NASA · What Is Microgravity?', exact: true })
	).toBeVisible();
	await page.close();
});
