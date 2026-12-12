import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const route = '/articles/can-you-hear-sound-in-space/';
test('the same bell and lamp, with sound transmission only through air', async ({ page }) => {
	await page.goto(route);
	const lab = page.locator('#space-sound');
	await expect(lab.getByRole('button', { name: '비교 실험 시작' })).toBeVisible();
	await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
	await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
	await expect(lab.locator('[data-lamp="off"]')).toHaveCount(2);
	await expect(lab.locator('.chamber').last().locator('[data-air-column]')).toHaveCount(0);
	const strikes = () =>
		lab
			.locator('[data-bell]')
			.evaluateAll((nodes) => nodes.map((n) => n.getAttribute('transform')));
	await lab.getByRole('button', { name: '비교 실험 시작' }).press('Enter');
	await page.clock.runFor(416);
	const angles = await strikes();
	expect(angles[0]).toBe(angles[1]);
	expect(angles[0]).not.toBe('rotate(0 43 39)');
	await expect(lab.locator('[data-lamp="on"]')).toHaveCount(2);
	await expect(lab.locator('[data-receiver="on"]')).toHaveCount(0);
	const shifts = await lab
		.locator('[data-air-column]')
		.evaluateAll((nodes) => nodes.map((n) => n.getAttribute('transform')));
	expect(shifts[0]).not.toBe(shifts.at(-1));
	await lab.getByRole('button', { name: '멈추기' }).click();
	await page.clock.runFor(3000);
	expect(await strikes()).toEqual(angles);
	await lab.getByRole('button', { name: '이어 보기' }).click();
	await page.clock.runFor(2500);
	await expect(lab.locator('[data-receiver="on"]')).toHaveCount(1);
	await expect(lab.locator('.chamber').first()).toContainText('감지기에 소리 도착');
	await page.clock.runFor(2000);
	await expect(lab.getByRole('status')).toContainText('두 종 모두 떨렸어요');
	await lab.getByRole('button', { name: '처음으로' }).click();
	await expect(lab.locator('[data-lamp="on"]')).toHaveCount(0);
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await lab.getByRole('button', { name: '진공 쪽에서 듣기' }).click();
	await expect(lab.getByRole('status')).toContainText('진공 쪽 감지기');
	const still = await strikes();
	await page.clock.runFor(608);
	expect(await strikes()).toEqual(still);
	await expect(lab.locator('.chamber').last().locator('[data-receiver]')).toHaveAttribute(
		'data-receiver',
		'off'
	);
	await lab.getByRole('button', { name: '처음으로' }).click();
	await page.clock.resume();
	const quiz = page.getByRole('complementary', { name: '우주 소리 이야기 확인 문제' });
	await quiz.getByRole('button', { name: '종은 떨리고 소리 감지기는 조용해요.' }).click();
	await quiz.getByRole('button', { name: '네. 안에 있는 공기가 떨림을 전해요.' }).click();
	for (const answer of await quiz.getByRole('status').all())
		await expect(answer).toContainText('맞아요.');
	expect((await new AxeBuilder({ page }).include('#space-sound').analyze()).violations).toEqual([]);
});

test('the optional tone follows the air receiver and cancels on interruption', async ({ page }) => {
	await page.addInitScript(() => {
		const probe = { starts: 0, contexts: [] as AudioContext[] };
		Object.assign(window, { soundProbe: probe });
		const start = OscillatorNode.prototype.start;
		OscillatorNode.prototype.start = function (when) {
			probe.starts++;
			return start.call(this, when);
		};
		const resume = AudioContext.prototype.resume;
		AudioContext.prototype.resume = function () {
			probe.contexts.push(this);
			return resume.call(this);
		};
	});
	await page.goto(route);
	const lab = page.locator('#space-sound');
	const click = (name: string) => lab.getByRole('button', { name, exact: true }).click();
	const read = () =>
		page.evaluate(() => {
			const { starts, contexts } = (
				window as unknown as { soundProbe: { starts: number; contexts: AudioContext[] } }
			).soundProbe;
			return { starts, open: contexts.filter((c) => c.state === 'running').length };
		});
	await expect(lab.getByRole('button', { name: '비교 실험 시작' })).toBeVisible();
	await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
	await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
	await click('공기 있는 쪽에서 듣기');
	await expect.poll(read).toEqual({ starts: 0, open: 1 });
	await page.clock.runFor(2400);
	expect((await read()).starts).toBe(0);
	await page.clock.runFor(350);
	await expect(lab.locator('[data-receiver="on"]')).toHaveCount(1);
	expect((await read()).starts).toBe(1);
	await click('멈추기');
	await expect.poll(read).toEqual({ starts: 1, open: 0 });
	await click('공기 있는 쪽에서 듣기');
	await click('진공 쪽에서 듣기');
	await page.clock.runFor(4600);
	expect(await read()).toEqual({ starts: 1, open: 0 });
	await click('공기 있는 쪽에서 듣기');
	await click('소리 끄기');
	await page.clock.runFor(4600);
	expect(await read()).toEqual({ starts: 1, open: 0 });
	await click('공기 있는 쪽에서 듣기');
	await click('처음으로');
	await page.clock.runFor(4600);
	expect(await read()).toEqual({ starts: 1, open: 0 });
	await page.evaluate(() => {
		Object.defineProperty(window, 'AudioContext', { value: undefined, configurable: true });
	});
	await click('공기 있는 쪽에서 듣기');
	await expect(lab).toContainText('이 기기에서 종소리를 재생할 수 없어요');
	await click('진공 쪽에서 듣기');
	await expect(lab).not.toContainText('재생할 수 없어요');
});

test('story, model, radio diagram and references work without scripts', async ({
	browser,
	baseURL,
	request
}) => {
	const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
	try {
		const page = await context.newPage();
		await page.goto('/articles/?topic=light-and-sound');
		await page
			.getByRole('link', { name: '우주에서는 폭발이 일어나도 소리가 들리지 않을까?' })
			.click();
		await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
			'href',
			'https://a2o.kr' + route
		);
		await expect(page.locator('#space-sound')).toContainText('감지기에만 소리가 도착해요');
		await expect(page.locator('.radio-diagram img')).toHaveAccessibleName(/전파 신호/);
		await page.locator('#space-sound summary').click();
		await page.locator('#space-sound .model-notes a').click();
		await expect(page.locator('#source-sound-air')).toBeInViewport();
		await expect(page.locator('.sources-disclosure li')).toHaveCount(5);
		await expect(page.locator('.explorer-invitation a.primary')).toHaveAttribute(
			'href',
			'/articles/why-thunder-comes-after-lightning/'
		);
		expect((await request.get('/og-space-sound.png')).ok()).toBe(true);
		expect(await (await request.get('/sitemap.xml')).text()).toContain(
			'<loc>https://a2o.kr' + route + '</loc>'
		);
	} finally {
		await context.close();
	}
});
