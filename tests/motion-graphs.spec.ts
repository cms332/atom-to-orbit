import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const path = '/articles/how-to-read-motion-graphs/';
function lab(page: Page) {
	const root = page.locator('#motion-graphs');
	const button = (name: string) => root.getByRole('button', { name, exact: true });
	const click = (name: string) => button(name).click();
	const command = root.locator('input.vertical');
	const trace = root.locator('.record-line');
	const review = root.getByRole('slider', { name: '기록 다시보기' });
	const read = async (time: number, distance: number, speed: number) => {
		await expect(root.locator('.meters strong')).toHaveText([
			time + '초',
			distance + 'm',
			speed + 'm/s'
		]);
		const point = await root.locator('.car-position').evaluate((el) => {
			const x = Number(el.getAttribute('cx'));
			const width = el.closest('svg')!.viewBox.baseVal.width;
			const inset = width < 435 ? 21 : 34;
			return ((x - inset) * 48) / (width - 2 * inset);
		});
		expect(point).toBeCloseTo(distance, 1);
		for (const cursor of await root.locator('.cursor').all()) {
			const pct = await cursor.evaluate((el) => parseFloat(el.style.left));
			expect(Math.abs((pct * 12) / 100 - time)).toBeLessThan(0.051);
		}
	};
	const setPlan = async (plan: number[]) => {
		for (const [i, value] of plan.entries()) await command.nth(i).fill(String(value));
	};
	const step = async (count: number) => {
		for (let i = 0; i < count; i++) await click('1초씩 진행');
	};
	return {
		root,
		click,
		button,
		command,
		trace,
		review,
		read,
		setPlan,
		step,
		status: root.getByRole('status')
	};
}
async function freeze(page: Page) {
	await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
	await page.clock.pauseAt(new Date('2026-01-01T00:00:02Z'));
}
async function enter(page: Page) {
	await page.goto(path);
	await expect(page.locator('#motion-graphs .pending')).toHaveCount(0);
	await expect(lab(page).button('출발')).toBeEnabled();
}
async function accessible(page: Page) {
	const result = await new AxeBuilder({ page }).include('#motion-graphs').analyze();
	expect(result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
}

test('the car can stop while time and the horizontal trail keep going, separately from pausing', async ({
	page
}) => {
	await page.goto('/articles/?topic=force-and-motion');
	await page
		.getByRole('link', { name: '그래프만 보고 자동차의 움직임을 알아맞힐 수 있을까?', exact: true })
		.click();
	await expect(page).toHaveURL(new RegExp(path + '$'));
	await expect(page.locator('#motion-graphs .pending')).toHaveCount(0);
	const { root, click, button, read, trace, status, review } = lab(page);
	await expect(root.locator('.chart')).toHaveCount(1);
	await expect(trace).toHaveCount(0);
	await read(0, 0, 0);
	await freeze(page);
	await click('출발');
	await page.clock.fastForward(1250);
	await click('차 멈추기');
	await expect(status).toContainText('시간은 계속');
	await page.clock.fastForward(2500);
	await click('관찰 일시정지');
	await read(3.8, 2.5, 0);
	await expect(trace).toHaveCount(2);
	await expect(trace.last()).toHaveAttribute('x1', '1.25');
	await expect(trace.last()).toHaveAttribute('x2', '3.75');
	await expect(trace.last()).toHaveAttribute('y1', '45.5');
	await expect(trace.last()).toHaveAttribute('y2', '45.5');
	await expect(button('빠르게')).toBeDisabled();
	await page.clock.fastForward(9100);
	await read(3.8, 2.5, 0);
	await review.fill('0.5');
	await read(0.5, 1, 2);
	await expect(trace.last()).toHaveAttribute('x2', '3.75');
	await click('기록 끝으로');
	await click('이어서 운전하기');
	await click('빠르게');
	await page.clock.fastForward(1000);
	await click('관찰 일시정지');
	await read(4.8, 6.5, 4);
	await click('예시 기록 보기');
	await click('완성 기록 보기');
	await read(12, 24, 4);
	await click('내가 운전하기');
	await read(4.8, 6.5, 4);
	await click('이어서 운전하기');
	await page.clock.fastForward(8100);
	await read(12, 35.5, 4);
	await expect(button('차 멈추기')).toBeDisabled();
	await review.fill('2');
	await read(2, 2.5, 0);
	await expect(trace.last()).toHaveAttribute('x2', '12');
	await click('새로 운전하기');
	await read(0, 0, 0);
	await expect(trace).toHaveCount(0);
});

test('the example uses the new speed on each boundary and selecting a whole interval preserves the full record', async ({
	page
}) => {
	await enter(page);
	const { root, click, status, read, trace, review } = lab(page);
	await click('예시 기록 보기');
	await click('완성 기록 보기');
	await expect(root.locator('.track-dot')).toHaveCount(9);
	for (const [time, metres, speed] of [
		[0, 0, 2],
		[2, 4, 2],
		[4, 8, 0],
		[6, 8, 0],
		[8, 8, 4],
		[10, 16, 4],
		[12, 24, 4]
	]) {
		await review.fill(String(time));
		await read(time, metres, speed);
		await expect(trace).toHaveCount(3);
		await expect(trace.last()).toHaveAttribute('x2', '12');
	}
	await click('0~4초 구간 보기');
	await read(2, 4, 2);
	await expect(status).toContainText('처음 4초에 8m');
	await root
		.locator('.region')
		.nth(1)
		.click({ position: { x: 12, y: 22 } });
	await read(6, 8, 0);
	await expect(status).toContainText('8m에서 멈춰 있어요');
	await click('8~12초 구간 보기');
	await read(10, 16, 4);
	await expect(status).toContainText('마지막 4초에 16m');
	await accessible(page);
	await review.fill('6');
	await expect(root.locator('.region').nth(1)).toHaveAttribute('aria-pressed', 'true');
	await expect(status).toContainText('멈춰 있어요');
	await expect(root).not.toContainText(/맞아요|구간 찾기|정답/);
});

test('plan controls drag, step and reset live records without drawing future distance', async ({
	page
}, info) => {
	await enter(page);
	const { root, command, click, read, trace, status } = lab(page);
	await click('그래프로 운전하기');
	await expect(trace).toHaveCount(0);
	await expect(root.locator('.speed-line')).toHaveCount(3);
	// axe uses real browser timers for its asynchronous checks.
	await accessible(page);
	await freeze(page);
	await click('내 계획대로 출발');
	await page.clock.fastForward(6000);
	await read(6, 12, 2);
	await expect(trace.last()).toHaveAttribute('x2', '6');
	await command.nth(1).press('Home');
	await read(0, 0, 0);
	await expect(status).toContainText('처음부터');
	await expect(trace).toHaveCount(0);
	await page.clock.fastForward(8400);
	await read(0, 0, 0);

	await command.first().press('ArrowUp');
	await expect(command.first()).toHaveValue('2.5');
	await click('처음 4초 속력 줄이기');
	await expect(command.first()).toHaveValue('2');
	await command.last().scrollIntoViewIfNeeded();
	const box = (await root.locator('.chart.speed .plot').boundingBox())!;
	const x = box.x + (5 * box.width) / 6;
	if (info.project.name === 'mobile') {
		await page.touchscreen.tap(x, box.y + 1);
	} else {
		await page.mouse.move(x, box.y + box.height / 2);
		await page.mouse.down();
		await page.mouse.move(x, box.y + 1, { steps: 6 });
		await page.mouse.up();
	}
	await expect(command.last()).toHaveValue('4');
	await click('내 계획대로 출발');
	await page.clock.fastForward(6000);
	await read(6, 8, 0);
	await expect(root.locator('.cursor')).toHaveCount(2);
	await page.clock.fastForward(6550);
	await read(12, 24, 4);
	await expect(status).toContainText('8m, 0m, 16m');
	await expect(root.locator('.speed-line').last()).toHaveAttribute('y2', '0');
});

test('any plan produces an ungraded record, even when passing or ending at 24m', async ({
	page
}) => {
	await enter(page);
	const { root, click, setPlan, read, status, trace } = lab(page);
	await expect(root.locator('.stages button')).toHaveText([
		'내가 운전하기',
		'예시 기록 보기',
		'그래프로 운전하기'
	]);
	await click('그래프로 운전하기');
	await freeze(page);
	for (const plan of [
		[4, 1, 2],
		[4, 0, 4],
		[2, 0, 4],
		[2, 2, 2],
		[0, 0, 0],
		[4, 4, 4]
	]) {
		await setPlan(plan);
		await expect(trace).toHaveCount(0);
		await click('내 계획대로 출발');
		await page.clock.fastForward(10000);
		await read(10, plan[0] * 4 + plan[1] * 4 + plan[2] * 2, plan[2]);
		await page.clock.fastForward(2100);
		await read(12, (plan[0] + plan[1] + plan[2]) * 4, plan[2]);
		await expect(status).toContainText(plan.map((speed) => speed * 4 + 'm').join(', '));
		await expect(root).not.toContainText(/목표|힌트|해냈어요|성공|정답|다른 방법/);
	}
	await expect(trace.last()).toHaveAttribute('y2', '0');
});

test('stepping and graph editing work without continuous motion', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await enter(page);
	const { root, click, read, step, status, command } = lab(page);
	await step(1);
	await click('차 멈추기');
	await step(1);
	await read(2, 2, 0);
	await click('빠르게');
	await step(1);
	await read(3, 6, 4);
	await click('그래프로 운전하기');
	await command.nth(1).press('Home');
	await command.last().press('End');
	await step(12);
	await read(12, 24, 4);
	await expect(status).toContainText('8m, 0m, 16m');
	for (const stage of ['그래프로 운전하기', '예시 기록 보기', '내가 운전하기']) {
		await click(stage);
		await page.setViewportSize({ width: 320, height: 730 });
		expect(
			await root.evaluate(
				(el) =>
					el.scrollWidth <= el.clientWidth && document.documentElement.scrollWidth <= innerWidth
			)
		).toBe(true);
	}
});

test('half-speed viewing, hiding the tab and changing scenes preserve elapsed time', async ({
	page
}) => {
	await enter(page);
	const { root, click, read, button } = lab(page);
	await click('예시 기록 보기');
	await freeze(page);
	await click('예시 달려보기');
	await page.clock.fastForward(2000);
	await root.getByLabel('천천히 보기').check();
	await page.clock.fastForward(4000);
	await read(4, 8, 0);
	await page.evaluate(() => {
		Object.defineProperty(document, 'hidden', { value: true, configurable: true });
		document.dispatchEvent(new Event('visibilitychange'));
	});
	await page.clock.fastForward(15000);
	await page.evaluate(() => {
		Reflect.deleteProperty(document, 'hidden');
		document.dispatchEvent(new Event('visibilitychange'));
	});
	await read(4, 8, 0);
	await expect(button('이어서 보기')).toBeVisible();
	await click('이어서 보기');
	await page.clock.fastForward(8000);
	await click('내가 운전하기');
	await page.clock.fastForward(15000);
	await click('예시 기록 보기');
	await read(8, 8, 4);
	await click('이어서 보기');
	await page.clock.fastForward(8000);
	await read(12, 24, 4);
});

test('static example and sources remain readable without JavaScript', async ({
	browser,
	baseURL
}) => {
	const context = await browser.newContext({
		baseURL,
		javaScriptEnabled: false,
		viewport: { width: 320, height: 700 }
	});
	try {
		const page = await context.newPage();
		await page.goto(path);
		const { root } = lab(page);
		await expect(root.locator('.print')).toBeVisible();
		await expect(root.getByRole('button')).toHaveCount(0);
		await expect(root.locator('.print .record-line')).toHaveCount(3);
		await expect(root.locator('.print .speed-line')).toHaveCount(3);
		await root.locator('summary').click();
		await root.locator('a[href="#source-graph-speed"]').click();
		await expect(page.locator('#source-graph-speed')).toBeInViewport();
		expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
			true
		);
	} finally {
		await context.close();
	}
});
