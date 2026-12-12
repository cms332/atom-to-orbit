import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const route = '/articles/how-high-can-a-roller-coaster-go/';

function lab(page: Page) {
	const figure = page.locator('#coaster');
	const button = (name: string) => figure.getByRole('button', { name, exact: true });
	return {
		figure,
		button,
		select: (name: string) => button(name).click(),
		play: figure.locator('.play'),
		car: figure.locator('[data-car]'),
		height: figure.locator('[data-height]'),
		speed: figure.locator('[data-speed]'),
		message: figure.getByRole('status'),
		energy: figure.locator('.bar'),
		legend: figure.locator('.legend'),
		numbers: figure.getByLabel('숫자로 보기')
	};
}

async function freezeClock(page: Page) {
	await expect(lab(page).play).toBeVisible();
	await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
	await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
}

test('the first ride starts on request, pauses with speed intact, and rolls past the crest', async ({
	page
}) => {
	await page.goto('/articles/?topic=force-and-motion');
	await page
		.getByRole('link', { name: '롤러코스터는 어디까지 올라갈 수 있을까?', exact: true })
		.click();
	await expect(page).toHaveURL(new RegExp(route + '$'));
	const { figure, select, play, car, height, speed, message, energy } = lab(page);
	await freezeClock(page);
	await expect(energy).toHaveCount(0);
	await expect(height).toContainText('4.00');
	await expect(speed).toContainText('0.00');
	await select('차를 놓아보기');
	await page.clock.runFor(704);
	await select('일시정지');
	const position = await car.getAttribute('transform');
	const movement = await speed.innerText();
	expect(parseFloat(movement)).toBeGreaterThan(0);
	await page.clock.runFor(3000);
	expect(await car.getAttribute('transform')).toBe(position);
	expect(await speed.innerText()).toBe(movement);
	await select('이어보기');
	await page.clock.runFor(2000);
	await expect(message).toContainText('언덕을 넘었어요');
	await expect(car).toHaveAttribute('transform', /translate\(544 /);
	await expect(speed).toContainText('5.17');
	await select('처음으로');
	await figure.getByLabel('천천히 보기').check();
	await play.click();
	await page.clock.runFor(2600);
	await expect(play).toHaveText('일시정지');
	await page.clock.runFor(2500);
	await expect(message).toContainText('언덕을 넘었어요');
	await page.clock.resume();
});

test('drag and keyboard adjustment share the same ruler and respect equal and taller summits', async ({
	page
}) => {
	await page.goto(route);
	const { figure, select, play, car, height, speed, message } = lab(page);
	await freezeClock(page);
	await select('언덕 바꾸기');
	const handle = figure.getByRole('slider', { name: '언덕 꼭대기' });
	const slider = figure.getByRole('slider', { name: '다음 언덕 높이' });
	await handle.scrollIntoViewIfNeeded();
	const rect = (await handle.boundingBox())!;
	const width = (await figure.locator('.track').boundingBox())!.width;
	const p = { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
	await page.mouse.move(p.x, p.y);
	await page.mouse.down();
	await page.mouse.move(p.x, p.y - (1.5 * 43 * width) / 600, { steps: 8 });
	await page.mouse.up();
	await expect(slider).toHaveValue('4.5');
	await expect(height).toContainText('4.00');
	await handle.press('ArrowDown');
	await expect(slider).toHaveValue('4.4');
	await select('4.5m 언덕');
	await play.click();
	await page.clock.runFor(3000);
	await expect(height).toContainText('4.00');
	await expect(speed).toContainText('0.00');
	await expect(message).toContainText('여기까지');
	await expect(car).toHaveAttribute('transform', /translate\(456/);
	await select('에너지 보기');
	await select('다음 언덕');
	await expect(height).toContainText('4.00');
	await expect(message).toContainText('여기까지');
	await select('언덕 바꾸기');
	await select('4m 언덕');
	await play.click();
	await page.clock.runFor(4300);
	await expect(message).toContainText('한없이 가까워져요');
	await expect(car).toHaveAttribute('transform', /translate\(501 /);
	await select('3m 언덕');
	await play.click();
	await page.clock.runFor(700);
	await slider.fill('5.5');
	await expect(play).toHaveText('차를 놓아보기');
	await expect(height).toContainText('4.00');
	await expect(speed).toContainText('0.00');
	await expect(handle).toHaveAttribute('aria-valuenow', '5.5');
	await page.clock.resume();
	expect((await new AxeBuilder({ page }).include('#coaster').analyze()).violations).toEqual([]);
});

test('one energy scale, exact snapshots, two friction records and adjustable starting heights', async ({
	page
}) => {
	await page.goto(route);
	const { figure, select, play, car, height, speed, message, energy, legend, numbers } = lab(page);
	await freezeClock(page);
	await select('에너지 보기');
	await expect(legend).not.toContainText('J');
	await numbers.check();
	await expect(legend).toContainText('39.24J');
	const total = () =>
		energy.evaluate(
			(el) =>
				Array.from(el.children).reduce((sum, part) => sum + part.getBoundingClientRect().width, 0) /
				el.getBoundingClientRect().width
		);
	const first = await total();
	expect(first).toBeCloseTo(39.24 / 60, 3);
	await select('바닥');
	await expect(speed).toContainText('8.86');
	await expect(height).toContainText('0.00');
	await expect(legend).toContainText('운동 에너지39.24J');
	await page.clock.runFor(500);
	await expect(speed).toContainText('8.86');
	await select('다음 언덕');
	await expect(speed).toContainText('4.43');
	await expect(legend).toContainText('9.81J');
	await expect(message).toContainText('꼭대기에 왔어요');
	await select('언덕 바꾸기');
	await select('4.5m 언덕');
	await select('마찰 비교');
	await expect(figure.locator('.conditions')).toContainText('출발 4m · 언덕 3m');
	await play.click();
	await page.clock.runFor(3000);
	await expect(figure.locator('.records')).toContainText('3m 정상 통과');
	await select('마찰 있음');
	await expect(legend).toContainText('에너지0.00J');
	await select('바닥');
	await expect(speed).toContainText('8.09');
	await expect(legend).toContainText('6.54J');
	await expect(message).not.toContainText('가장');
	await play.click();
	await page.clock.runFor(2000);
	await expect(height).toContainText('2.82');
	await expect(figure.locator('.records')).toContainText('약 2.82m 도달');
	await expect(legend).toContainText('11.61J');
	expect(await total()).toBeCloseTo(first, 3);
	await select('출발 높이');
	const slider = figure.getByRole('slider', { name: '출발 높이' });
	await slider.fill('5');
	expect(await total()).toBeCloseTo(49.05 / 60, 3);
	await select('다음 언덕');
	await expect(speed).toContainText('3.61');
	await expect(legend).toContainText('13.09J');
	await expect(car).toHaveAttribute('transform', /translate\(501 /);
	await play.click();
	await page.clock.runFor(700);
	await expect(message).toContainText('언덕을 넘었어요');
	await slider.fill('2');
	await select('다음 언덕');
	await expect(message).toContainText('열로 바뀐 만큼');
	await expect(message).not.toContainText(/도전|다시 해|더 높여/);
	await slider.fill('6');
	await expect(height).toContainText('6.00');
	await expect(legend).toContainText('열로 바뀐 에너지0.00J');
	await play.click();
	await page.clock.runFor(3000);
	await expect(message).toContainText('언덕을 넘었어요');
	await page.clock.resume();
});

test('narrow screens, reduced motion, accessible controls and source links', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 780 });
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto(route);
	const { figure, select, numbers } = lab(page);
	for (const name of ['달려보기', '언덕 바꾸기', '에너지 보기', '마찰 비교', '출발 높이']) {
		await select(name);
		if (name === '에너지 보기') await numbers.check();
		if (name === '마찰 비교') await select('마찰 있음');
		if (name === '출발 높이') await figure.getByRole('slider').fill('6');
		expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
			true
		);
		expect(await figure.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
	}
	await select('바닥');
	await expect(figure.locator('[data-height]')).toContainText('0.00');
	expect((await new AxeBuilder({ page }).include('#coaster').analyze()).violations).toEqual([]);
	await figure.locator('summary').click();
	await figure.getByRole('link', { name: '계산 근거 보기' }).click();
	await expect(page.locator('#source-coaster-energy')).toBeVisible();
});

test('without scripts the rail, central explanation and sources still work', async ({
	browser
}) => {
	const page = await browser.newPage({ javaScriptEnabled: false });
	await page.goto(route);
	await expect(page.locator('#coaster svg[role=img]')).toBeVisible();
	await expect(page.locator('#coaster button')).toHaveCount(0);
	await expect(page.locator('#coaster')).toContainText('2.82m');
	await expect(page.locator('article')).toContainText('출발한 높이보다 더 올라갈 수는 없어요');
	await page.locator('.sources-disclosure summary').click();
	await expect(page.locator('.sources-disclosure li')).toHaveCount(3);
	await page.close();
});
