import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const route = '/articles/why-sirens-change-pitch/';

test('speed, inspection, playback and pitch on the same timeline', async ({ page }) => {
	await page.goto(route);
	const lab = page.locator('#siren-pass');
	const click = (name: string) => lab.getByRole('button', { name, exact: true }).click();
	await click('소리 끄기');
	await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
	await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
	await expect(lab.getByRole('button', { name: '시속 60km' })).toHaveAttribute(
		'aria-pressed',
		'true'
	);
	await click('시속 120km');
	await click('지나가 보기');
	await page.clock.runFor(3300);
	await click('멈추기');
	await expect(lab.locator('.heard')).toHaveText('기준보다 낮아요');
	const progress = lab.getByRole('slider', { name: '지나가는 장면' });
	expect(Number(await progress.inputValue())).toBeCloseTo(3.3, 1);
	await lab.getByLabel('물결 천천히 보기').check();
	await click('이어 보기');
	await page.clock.runFor(1000);
	await click('멈추기');
	expect(Number(await progress.inputValue())).toBeCloseTo(3.5, 1);
	await progress.focus();
	await progress.press('End');
	await expect(lab.getByRole('button', { name: '다시 보기' })).toBeVisible();
	await progress.press('Home');
	await expect(lab.locator('.heard')).toHaveText('기준보다 높아요');
	await click('정지');
	await expect(lab.locator('.heard')).toHaveText('기준과 같아요');
	await click('멈춘 차 보기');
	await click('처음으로');
	await expect(progress).toHaveValue('0');
	await page.clock.resume();
	const quiz = page.getByRole('complementary', { name: '사이렌 이야기 확인 문제' });
	await quiz.getByRole('button', { name: '멈춘 차보다 높게 들려요.' }).click();
	await quiz.getByRole('button', { name: '다음 떨림이 내게 더 가까운 곳에서 출발해요.' }).click();
	await quiz.getByRole('button', { name: '소리의 크기', exact: true }).click();
	for (const answer of await quiz.getByRole('status').all())
		await expect(answer).toContainText('맞아요.');
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
	expect((await new AxeBuilder({ page }).include('#siren-pass').analyze()).violations).toEqual([]);
});

test('reference tone and passing pitch use separate, cancellable oscillator schedules', async ({
	page
}) => {
	await page.addInitScript(() => {
		const curves: number[][] = [];
		const oscillators: OscillatorNode[] = [];
		const active = new Set<OscillatorNode>();
		Object.assign(window, { sirenProbe: { curves, oscillators, active } });
		const create = AudioContext.prototype.createOscillator;
		AudioContext.prototype.createOscillator = function () {
			const node = create.call(this);
			oscillators.push(node);
			active.add(node);
			node.addEventListener('ended', () => active.delete(node));
			const curve = node.frequency.setValueCurveAtTime.bind(node.frequency);
			node.frequency.setValueCurveAtTime = (values, time, seconds) => {
				curves.push(Array.from(values));
				return curve(values, time, seconds);
			};
			return node;
		};
	});
	await page.goto(route);
	const lab = page.locator('#siren-pass');
	const click = (name: string) => lab.getByRole('button', { name, exact: true }).click();
	const read = () =>
		page.evaluate(() => {
			const { curves, oscillators, active } = (
				window as unknown as {
					sirenProbe: {
						curves: number[][];
						oscillators: OscillatorNode[];
						active: Set<OscillatorNode>;
					};
				}
			).sirenProbe;
			return {
				active: [...active].filter((node) => node.context.state === 'running').length,
				starts: oscillators.length,
				curve: curves.at(-1),
				hz: oscillators.at(-1)?.frequency.value
			};
		});
	await expect(lab.getByRole('button', { name: '지나가 보기' })).toBeVisible();
	expect((await read()).starts).toBe(0);
	await click('기준 소리 듣기');
	await expect.poll(async () => (await read()).hz).toBe(600);
	await click('지나가 보기');
	await expect.poll(async () => (await read()).curve?.length ?? 0).toBeGreaterThan(1000);
	const curve = (await read()).curve!;
	expect(curve[0]).toBeCloseTo(630.5, 0);
	expect(curve.at(-1)).toBeCloseTo(572.34, 1);
	expect(new Set(curve).size).toBeGreaterThan(500);
	await click('시속 120km');
	await expect.poll(async () => (await read()).curve?.at(-1)).toBeCloseTo(547.15, 1);
	await click('멈추기');
	await expect.poll(async () => (await read()).active).toBe(0);
	await click('이어 보기');
	await click('기준 소리 듣기');
	await expect.poll(async () => (await read()).active).toBe(1);
	await expect(lab.getByRole('button', { name: '이어 보기' })).toBeVisible();
	await click('소리 끄기');
	await expect.poll(async () => (await read()).active).toBe(0);
	const starts = (await read()).starts;
	await click('이어 보기');
	await click('처음으로');
	expect((await read()).starts).toBe(starts);
	await click('소리 켜기');
	await click('지나가 보기');
	await expect.poll(async () => (await read()).active).toBe(1);
	await page.locator('.explorer-invitation a.primary').click();
	await expect.poll(async () => (await read()).active).toBe(0);
});

test('the previous story, static experiment, quiz answers and sources work without scripts', async ({
	browser,
	baseURL,
	request
}) => {
	const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
	try {
		const page = await context.newPage();
		await page.goto('/articles/can-you-hear-sound-in-space/');
		await page.locator('.explorer-invitation a[href="' + route + '"]').click();
		await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
			'href',
			'https://a2o.kr' + route
		);
		await expect(page.locator('#siren-pass')).toContainText('뒤쪽에서는 뜸하게');
		await expect(page.locator('#siren-pass button')).toHaveCount(0);
		const answer = page.locator('.quiz details').first();
		await answer.locator('summary').click();
		await expect(answer.locator('p')).toContainText('더 자주 닿아요');
		await page.locator('#siren-pass summary').click();
		await page.locator('#siren-pass .model-notes a').click();
		await expect(page.locator('#source-siren-doppler')).toBeInViewport();
		expect(await (await request.get('/sitemap.xml')).text()).toContain('https://a2o.kr' + route);
		expect((await request.get('/og-siren.png')).ok()).toBe(true);
	} finally {
		await context.close();
	}
});
