import { test, expect } from '@playwright/test';

const route = '/articles/will-melting-ice-overflow/';
test('prediction, measured ice geometry and linked bar at five stages', async ({ page }, info) => {
	await page.goto('/articles/?topic=water-and-ice');
	await page.getByRole('link', { name: '컵에 떠 있는 얼음이 다 녹으면 물이 넘칠까?' }).click();
	const cup = page.locator('#ice-cup'),
		bar = page.locator('#ice-volume');
	const slider = cup.getByRole('slider');
	const outline = cup.locator('[data-initial-ice]');
	const bounds = (rect: Element) =>
		['x', 'y', 'width', 'height'].map((attr) => rect.getAttribute(attr));
	await expect(slider).toHaveValue('0');
	const startingBounds = await cup.locator('[data-ice] rect').first().evaluate(bounds);
	await cup.getByRole('button', { name: '넘칠 것 같아요' }).click();
	await expect(cup).toContainText('이제 얼음을 녹여서 확인해 보세요.');
	await expect(cup.getByRole('status')).toHaveText('처음 물높이를 기억해 두세요.');
	for (const stage of [0, 25, 50, 75, 100]) {
		await bar.getByRole('button', { name: stage + '%', exact: true }).click();
		await expect(slider).toHaveValue(String(stage));
		await expect(bar.locator('.quantities strong')).toHaveText([
			100 - stage + ' mL',
			stage + ' mL'
		]);
		const widths = await bar
			.locator('.bar > div')
			.evaluateAll((nodes) => nodes.map((n) => n.getBoundingClientRect().width));
		expect(widths[0] / (widths[0] + widths[1])).toBeCloseTo(1 - stage / 100, 2);
		const surface = Number(await cup.locator('[data-water]').getAttribute('y1'));
		expect(surface).toBe(Number(await cup.locator('[data-initial]').getAttribute('y1')));
		const cube = cup.locator('[data-ice] rect').first();
		if (stage < 100) {
			await expect(outline).toHaveCount(0);
			const box = await cube.evaluate((el) => {
				const { x, y, width, height } = (el as SVGRectElement).getBBox();
				return { x, y, width, height };
			});
			const edge = 22 * Math.cbrt((100 - stage) / 0.917);
			expect(box.width).toBeCloseTo(edge, 4);
			expect((surface - box.y) / box.height).toBeCloseTo(0.083, 4);
			expect(box.y + box.height).toBeLessThan(204);
			expect(box.x).toBeGreaterThan(47);
		} else {
			await expect(cube).toHaveCount(0);
			expect(await outline.evaluate(bounds)).toEqual(startingBounds);
			await expect(cup.getByRole('status')).toContainText('물높이는 처음과 같아요');
			const follow = cup.getByRole('link', { name: '물속에서 얼음이 차지하던 자리 살펴보기' });
			await expect(follow).toHaveAttribute('href', '#ice-volume');
			expect((await follow.boundingBox())!.height).toBeGreaterThanOrEqual(44);
			await follow.click();
			await expect(bar).toBeInViewport();
		}
	}
	await cup.getByRole('button', { name: '처음으로' }).click();
	await expect(cup.getByRole('button', { name: '넘칠 것 같아요' })).toHaveAttribute(
		'aria-pressed',
		'false'
	);
	await expect(slider).toHaveValue('0');
	await expect(outline).toBeVisible();
	await slider.press('ArrowRight');
	await expect(slider).toHaveValue('1');
	await slider.press('Home');
	await cup.screenshot({ path: 'artifacts/melting-ice/' + info.project.name + '-cup.png' });
	await bar.getByRole('button', { name: '50%', exact: true }).click();
	await bar.screenshot({ path: 'artifacts/melting-ice/' + info.project.name + '-volume.png' });
	await cup
		.locator('.drawing')
		.screenshot({ path: 'artifacts/melting-ice/' + info.project.name + '-outline.png' });
	await slider.fill('37');
	await expect(bar.locator('.quantities strong')).toHaveText(['63 mL', '37 mL']);
	expect(await outline.evaluate(bounds)).toEqual(startingBounds);
	if (info.project.name === 'mobile') {
		await page.setViewportSize({ width: 320, height: 800 });
		expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
			true
		);
	}
});

test('six-second playback, pause and resume, manual interruption and reduced motion', async ({
	page
}) => {
	await page.goto(route);
	const cup = page.locator('#ice-cup'),
		slider = cup.getByRole('slider');
	const play = cup.getByRole('button', { name: '녹여 보기' }),
		pause = cup.getByRole('button', { name: '잠깐 멈춤' });
	await expect(play).toBeVisible();
	await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
	await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
	await play.click();
	await page.clock.runFor(2070);
	await pause.click();
	const paused = Number(await slider.inputValue());
	expect(paused).toBeGreaterThan(30);
	expect(paused).toBeLessThan(40);
	await page.clock.runFor(500);
	await expect(slider).toHaveValue(String(paused));
	await play.click();
	await page.clock.runFor(360);
	await slider.press('End');
	await expect(play).toBeVisible();
	await expect(slider).toHaveValue('100');
	await play.click();
	await expect(slider).toHaveValue('0');
	await page.clock.runFor(600);
	await cup.getByRole('button', { name: '처음으로' }).click();
	await page.clock.runFor(1500);
	await expect(slider).toHaveValue('0');
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await play.click();
	await page.clock.runFor(2000);
	await expect(slider).toHaveValue('25');
	await page.clock.runFor(4100);
	await expect(cup.getByRole('status')).toContainText('물높이는 처음과 같아요');
	await expect(play).toBeVisible();
	await page.reload();
	await expect(play).toBeVisible();
	await expect(cup.locator('[data-initial-ice]')).toHaveCount(0);
	await play.click();
	await page.clock.runFor(6200);
	await expect(cup.locator('[data-initial-ice]')).toBeVisible();
});
