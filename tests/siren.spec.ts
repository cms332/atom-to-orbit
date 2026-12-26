import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const route = '/articles/why-sirens-change-pitch/';

test('right-hand speed control tunes a moving pass all the way to flight speed', async ({
	page
}) => {
	await page.goto(route);
	const lab = page.locator('#siren-pass');
	const speed = lab.getByRole('slider', { name: '시속 조절' });
	const progress = lab.getByRole('slider', { name: '지나가는 장면' });
	const vehicle = lab.locator('.vehicle');
	const drawing = (await lab.getByRole('img').boundingBox())!;
	const box = (await speed.boundingBox())!;
	expect(box.x).toBeGreaterThanOrEqual(drawing.x + drawing.width);
	expect(box.height).toBeGreaterThan(box.width);
	await expect(speed).toHaveAttribute('aria-orientation', 'vertical');
	await expect(speed).toHaveValue('60');
	await speed.press('ArrowUp');
	await expect(speed).toHaveValue('70');
	await speed.press('Home');
	await expect(speed).toHaveValue('0');
	await lab.getByRole('button', { name: '시속 60km' }).click();
	await progress.fill('3');
	await lab.getByRole('button', { name: '소리 끄기' }).click();
	await page.clock.install();
	await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 1000)));
	await lab.getByRole('button', { name: '이어 보기' }).click();
	const location = () =>
		vehicle.evaluate(
			(node) => (node.parentNode as SVGGElement).transform.baseVal.getItem(0).matrix.e
		);
	const before = await location();
	await speed.fill('300');
	await expect(vehicle).toHaveAttribute('data-vehicle', 'ambulance');
	await expect(lab.getByRole('button', { name: '시속 300km' })).toHaveAttribute(
		'aria-pressed',
		'true'
	);
	await expect(lab.locator('h3')).toHaveText('구급차 사이렌');
	await speed.fill('400');
	await expect(vehicle).toHaveAttribute('data-vehicle', 'ambulance');
	await expect(lab.locator('.frequency').first()).toHaveText('432 Hz');
	await speed.press('ArrowUp');
	await expect(speed).toHaveValue('410');
	await expect(vehicle).toHaveAttribute('data-vehicle', 'plane');
	await expect(lab.locator('.frequency').first()).toHaveText('120 Hz');
	await speed.press('End');
	await expect(speed).toHaveValue('1000');
	await expect(lab.locator('.speed-value')).toContainText('1,000');
	await expect(lab.locator('.ratio')).toHaveText('실제 간격 비율');
	await expect(lab.locator('.heard')).toHaveClass(/high/);
	expect(await location()).toBeCloseTo(before, 8);
	await expect(lab.getByRole('button', { name: '멈추기', exact: true })).toBeVisible();
	await page.clock.runFor(1400);
	await expect(lab.locator('.heard')).toHaveClass(/low/);
	await expect(lab.getByRole('button', { name: '멈추기', exact: true })).toBeVisible();
	await page.clock.runFor(1000);
	await expect(lab.getByRole('button', { name: '다시 보기' })).toBeVisible();
	await expect(progress).toHaveValue('0.72');
	await speed.fill('120');
	await expect(vehicle).toHaveAttribute('data-vehicle', 'ambulance');
	await expect(lab.getByRole('checkbox', { name: '간격 차이 6배 강조' })).toBeChecked();
	await page.clock.resume();
});

test('the drawing separates the wavefronts without changing the sound or the car position', async ({
	page
}) => {
	await page.goto(route);
	const lab = page.locator('#siren-pass');
	const progress = lab.getByRole('slider', { name: '지나가는 장면' });
	const emphasis = lab.getByRole('checkbox', { name: '간격 차이 6배 강조' });
	const car = lab.locator('.vehicle');
	const spacing = () =>
		lab.locator('.rings circle').evaluateAll((nodes) => {
			const [a, b] = nodes.slice(1, 3).map((node) => {
				const { left, right } = node.getBoundingClientRect();
				return { left, right };
			});
			return { front: b.right - a.right, rear: a.left - b.left };
		});
	await expect(emphasis).toBeChecked();
	await progress.fill('5');
	const place = (await car.boundingBox())!.x;
	const slow = await spacing();
	expect(slow.rear / slow.front).toBeGreaterThan(1.8);
	await expect(lab.locator('.heard')).toHaveClass(/high/);
	await lab.locator('summary').click();
	const frequency = lab.locator('.model-notes p').last();
	const actualSound = await frequency.innerText();
	await emphasis.uncheck();
	const real = await spacing();
	expect(real.rear / real.front).toBeCloseTo((343 + 60 / 3.6) / (343 - 60 / 3.6), 3);
	expect((slow.rear - slow.front) / (real.rear - real.front)).toBeCloseTo(6, 2);
	expect(await frequency.innerText()).toBe(actualSound);
	await expect(progress).toHaveValue('5');
	await emphasis.check();

	await lab.getByRole('button', { name: '시속 120km' }).click();
	await expect(progress).toHaveValue('2.5');
	expect((await car.boundingBox())!.x).toBeCloseTo(place, 2);
	const quick = await spacing();
	expect(quick.front).toBeLessThan(slow.front);
	expect(quick.rear).toBeGreaterThan(slow.rear);
	await progress.fill('3');
	const vehicle = (await car.boundingBox())!;
	const listener = (await lab.locator('.listener').boundingBox())!;
	expect(listener.y).toBeGreaterThan(vehicle.y + vehicle.height);
	await progress.fill('4');
	await expect(lab.locator('.heard')).toHaveClass(/low/);
	const past = await spacing();
	expect(past.front).toBeCloseTo(quick.front, 2);
	expect(past.rear).toBeCloseTo(quick.rear, 2);
	await lab.getByRole('button', { name: '정지', exact: true }).click();
	const still = await spacing();
	expect(still.front).toBeCloseTo(still.rear, 3);
	expect(still.front).toBeCloseTo((quick.front + quick.rear) / 2, 2);
});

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

test('the siren and engine use their own reference sounds and cancellable Doppler schedules', async ({
	page
}) => {
	await page.addInitScript(() => {
		const curves: number[][] = [];
		const sources: AudioBufferSourceNode[] = [];
		const active = new Set<AudioBufferSourceNode>();
		Object.assign(window, { sirenProbe: { curves, sources, active } });
		const create = AudioContext.prototype.createBufferSource;
		AudioContext.prototype.createBufferSource = function () {
			const node = create.call(this);
			sources.push(node);
			active.add(node);
			node.addEventListener('ended', () => active.delete(node));
			const curve = node.playbackRate.setValueCurveAtTime.bind(node.playbackRate);
			node.playbackRate.setValueCurveAtTime = (values, time, seconds) => {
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
			const { curves, sources, active } = (
				window as unknown as {
					sirenProbe: {
						curves: number[][];
						sources: AudioBufferSourceNode[];
						active: Set<AudioBufferSourceNode>;
					};
				}
			).sirenProbe;
			const last = sources.at(-1);
			return {
				active: [...active].filter((node) => node.context.state === 'running').length,
				starts: sources.length,
				curve: curves.at(-1),
				rate: last?.playbackRate.value,
				sameAsFirst: last?.buffer === sources[0]?.buffer
			};
		});
	const amplitude = (hz: number) =>
		page.evaluate((frequency) => {
			const probe = (window as unknown as { sirenProbe: { sources: AudioBufferSourceNode[] } })
				.sirenProbe;
			const buffer = probe.sources.at(-1)!.buffer!;
			const samples = buffer.getChannelData(0);
			let sine = 0;
			let cosine = 0;
			for (let i = 0; i < samples.length; i++) {
				const phase = (2 * Math.PI * frequency * i) / buffer.sampleRate;
				sine += samples[i] * Math.sin(phase);
				cosine += samples[i] * Math.cos(phase);
			}
			return (2 * Math.hypot(sine, cosine)) / samples.length;
		}, hz);
	await expect(lab.getByRole('button', { name: '지나가 보기' })).toBeVisible();
	expect((await read()).starts).toBe(0);
	await click('기준 소리 듣기');
	await expect.poll(async () => (await read()).rate).toBe(1);
	expect(await amplitude(432)).toBeGreaterThan(0.3);
	expect(await amplitude(120)).toBeLessThan(0.01);
	await expect(lab.locator('.frequency').first()).toHaveText('432 Hz');
	await click('지나가 보기');
	await expect.poll(async () => (await read()).curve?.length ?? 0).toBeGreaterThan(1000);
	const curve = (await read()).curve!;
	expect((await read()).sameAsFirst).toBe(true);
	expect(curve[0] * 432).toBeCloseTo(453.96, 0);
	expect(curve.at(-1)! * 432).toBeCloseTo(412.09, 1);
	expect(new Set(curve).size).toBeGreaterThan(500);
	await click('시속 120km');
	await expect.poll(async () => (await read()).curve!.at(-1)! * 432).toBeCloseTo(393.94, 1);
	await click('시속 300km');
	await expect.poll(async () => (await read()).curve!.at(-1)! * 432).toBeCloseTo(348.08, 1);
	expect((await read()).sameAsFirst).toBe(true);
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
	await click('비행기 시속 900km');
	await expect(lab.locator('h3')).toHaveText('비행기 엔진음');
	await expect(lab.locator('.frequency').first()).toHaveText('120 Hz');
	await click('기준 소리 듣기');
	await expect.poll(async () => (await read()).sameAsFirst).toBe(false);
	expect((await read()).rate).toBe(1);
	expect(await amplitude(120)).toBeGreaterThan(0.2);
	expect(await amplitude(432)).toBeLessThan(0.03);
	await click('지나가 보기');
	await expect.poll(async () => (await read()).curve![0] * 120).toBeCloseTo(442.14, 0);
	expect((await read()).curve!.at(-1)! * 120).toBeCloseTo(69.85, 1);
	await expect.poll(async () => (await read()).active).toBe(1);
	const beforeDrag = (await read()).starts;
	await lab.getByRole('slider', { name: '시속 조절' }).evaluate((element) => {
		const input = element as HTMLInputElement;
		for (let kmh = 890; kmh >= 60; kmh -= 10) {
			input.value = String(kmh);
			input.dispatchEvent(new Event('input', { bubbles: true }));
		}
	});
	await expect.poll(async () => (await read()).sameAsFirst).toBe(true);
	expect((await read()).starts).toBeLessThanOrEqual(beforeDrag + 2);
	await expect.poll(async () => (await read()).active).toBe(1);
	await expect.poll(async () => (await read()).rate).toBeLessThan(1.06);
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
