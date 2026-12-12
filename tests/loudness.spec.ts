import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const path = '/articles/loudness-and-pitch/';
function lab(page: Page) {
	const figure = page.locator('#sound-lab');
	const button = (name: string) => figure.getByRole('button', { name, exact: true });
	const slider = (name: string) => figure.getByRole('slider', { name, exact: true });
	return {
		figure,
		button,
		slider,
		select: (name: string) => button(name).click(),
		stage: figure.locator('.stages'),
		status: figure.getByRole('status'),
		waves: figure.locator('.pair .signal'),
		mute: figure.getByLabel('소리 없이 그림으로 보기'),
		volume: slider('기기에서 들을 음량'),
		frequency: slider('낮은 음·높은 음'),
		amplitude: slider('크게·작게'),
		clock: slider('관찰 시간')
	};
}

test('the fixed scales, cycle counts, centre-to-peak marks and mute setting agree', async ({
	page
}, info) => {
	await page.goto('/articles/?topic=light-and-sound');
	await page
		.getByRole('link', { name: '소리를 크게 하면, 더 높은 소리가 될까?', exact: true })
		.click();
	await expect(page).toHaveURL(new RegExp(path + '$'));
	const { figure, select, amplitude, waves, status, frequency, mute, volume } = lab(page);
	await expect(figure.getByRole('slider')).toHaveCount(0);
	await select('크기 바꾸기');
	const marks = figure.locator('.amplitude-mark');
	await expect(marks).toHaveCount(2);
	expect(
		await marks.evaluateAll((lines) =>
			lines.map((l) => [l.getAttribute('y1'), l.getAttribute('y2')])
		)
	).toEqual([
		['0', '-12'],
		['0', '-36']
	]);
	const size = await waves.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height));
	expect(size[1] / size[0]).toBeCloseTo(3, 3);
	const original = await waves.last().getAttribute('d');
	await mute.check();
	await expect(waves.last()).toHaveAttribute('d', original!);
	await figure.locator('summary').click();
	await volume.fill('0.04');
	await expect(waves.last()).toHaveAttribute('d', original!);
	await mute.uncheck();
	await select('작게');
	await expect(status).toContainText('모두 같아요');
	await amplitude.press('ArrowLeft');
	await expect(status).toContainText('작아졌어요');
	await amplitude.press('Home');
	await expect(waves.last()).toHaveAttribute('d', 'M0 0H275');
	await expect(marks).toHaveCount(1);
	await expect(lab(page).button('현재 소리 듣기')).toBeDisabled();
	await expect(status).toContainText('진동 신호가 없어요');
	await select('높낮이 바꾸기');
	await expect(volume).toHaveValue('0.04');
	const charts = figure.locator('.pair svg');
	const boxes = await charts.evaluateAll((els) =>
		els.map((e) => e.getBoundingClientRect().toJSON())
	);
	expect(boxes[0].width).toBeCloseTo(boxes[1].width, 2);
	if (info.project.name === 'mobile') expect(boxes[1].top).toBeGreaterThan(boxes[0].bottom);
	else expect(boxes[1].top).toBeCloseTo(boxes[0].top, 2);
	for (const [hz, count] of [
		[200, 2],
		[400, 4],
		[420, 4.2],
		[800, 8]
	]) {
		await frequency.fill(String(hz));
		await expect(figure.locator('.pair .trace').last()).toContainText(count + '번 반복');
		const heights = await waves.evaluateAll((els) =>
			els.map((e) => e.getBoundingClientRect().height)
		);
		expect(heights[1]).toBeCloseTo(heights[0], 3);
	}
	await page.setViewportSize({ width: 320, height: 740 });
	await figure.getByLabel('숫자로 보기').check();
	for (const name of [
		'소리 만들기',
		'크기 바꾸기',
		'높낮이 바꾸기',
		'바뀐 설정 찾기',
		'마지막 도전'
	]) {
		await select(name);
		expect(await figure.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
		expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
			true
		);
	}
	expect((await new AxeBuilder({ page }).include('#sound-lab').analyze()).violations).toEqual([]);
});

test('both questions and challenges work in silence and accept multiple settings', async ({
	page
}) => {
	await page.goto(path);
	const { select, figure, status, amplitude, frequency, mute, button } = lab(page);
	await expect(figure.locator('.stages')).toBeVisible();
	await mute.check();
	await select('바뀐 설정 찾기');
	await expect(button('기준 소리 듣기')).toBeDisabled();
	await select('낮은 음·높은 음');
	await expect(status).toContainText('얼마나 멀리');
	await select('크게·작게');
	await expect(status).toContainText('맞아요');
	await expect(figure.locator('.amplitude-mark')).toHaveCount(2);
	await select('문제 2');
	await select('크게·작게');
	await expect(status).toContainText('몇 번');
	await select('낮은 음·높은 음');
	await expect(status).toContainText('진동수가 커졌어요');
	await expect(figure.locator('.period-mark')).toHaveCount(2);
	await select('마지막 도전');
	await amplitude.fill('0');
	await expect(status).toContainText('0보다');
	await expect(status).not.toContainText('해냈어요');
	for (const value of ['0.05', '0.45']) {
		await amplitude.fill(value);
		await expect(status).toContainText('해냈어요');
	}
	await frequency.fill('420');
	await expect(status).not.toContainText('해냈어요');
	await select('도전 2');
	await expect(frequency).toHaveValue('400');
	await expect(amplitude).toHaveValue('0.5');
	for (const value of ['420', '800']) {
		await frequency.fill(value);
		await expect(status).toContainText('해냈어요');
	}
	await amplitude.fill('0.55');
	await expect(status).not.toContainText('해냈어요');
});

test('a silent 4s animation shares its 10ms clock with the trace, with static observation available', async ({
	page
}) => {
	await page.goto(path);
	const { figure, select, clock, frequency, stage } = lab(page);
	await expect(stage).toBeVisible();
	await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
	await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
	const probe = figure.locator('.probe'),
		dot = figure.locator('.particle');
	const rest = await dot.getAttribute('transform');
	const x = await probe.getAttribute('x1');
	await select('공기 움직임 보기');
	await page.clock.runFor(528);
	expect(await dot.getAttribute('transform')).not.toEqual(rest);
	await expect(probe).toHaveAttribute('x1', x!);
	await page.clock.runFor(3424);
	await expect(lab(page).button('정지')).toBeVisible();
	await page.clock.runFor(128);
	await expect(clock).toHaveValue('10');
	await expect(figure.locator('.cursor')).toHaveAttribute('x1', '275');
	await select('높낮이 바꾸기');
	await select('공기 움직임 보기');
	await page.clock.runFor(600);
	await frequency.fill('200');
	await expect(clock).toHaveCount(0);
	await page.clock.resume();
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await select('공기 움직임 보기');
	await expect(figure.getByRole('status')).toContainText('움직임 줄이기');
	await expect(clock).toHaveValue('0');
	await clock.fill('1.25');
	await expect(figure.locator('.cursor')).toHaveAttribute('x1', '34.375');
	await expect(figure.locator('.cursor+circle')).toHaveAttribute('cy', '-24');
	await expect(probe).toHaveAttribute('x1', x!);
});

test('prerendered comparison has four readable traces, conditions, article and references', async ({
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
		const { figure, waves } = lab(page);
		await expect(waves).toHaveCount(4);
		await expect(figure.locator('tbody tr')).toHaveCount(4);
		await expect(figure.locator('button')).toHaveCount(0);
		await expect(figure).toContainText('800Hz');
		await expect(page.locator('article')).toContainText('높은 음일수록');
		await figure.locator('summary').click();
		await figure.locator('a[href="#source-tone-air"]').click();
		await expect(page.locator('#source-tone-air')).toBeVisible();
		await expect(page.locator('.sources-disclosure li')).toHaveCount(4);
		expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
			true
		);
	} finally {
		await context.close();
	}
});

// Use the same oscillator, gains and automation as the page. Only the destination
// and clock change so we can measure the complete digital output deterministically.
test('the Web Audio signal has the requested frequency, amplitude, ramps and duration', async ({
	page
}, info) => {
	test.setTimeout(60_000);
	await page.addInitScript(() => {
		Object.defineProperty(window, 'AudioContext', {
			value: class {
				constructor() {
					const context = new OfflineAudioContext(1, 62400, 48000);
					Object.assign(window, {
						renderTone: async () => {
							const samples = (await context.startRendering()).getChannelData(0);
							let peak = 0,
								power = 0,
								hz = 0,
								tail = 0;
							for (let i = 4802; i < 52802; i++) {
								peak = Math.max(peak, Math.abs(samples[i]));
								power += samples[i] ** 2;
								if (samples[i - 1] <= 0 && samples[i] > 0) hz++;
							}
							for (let i = 57600; i < samples.length; i++)
								tail = Math.max(tail, Math.abs(samples[i]));
							return {
								hz,
								peak,
								rms: Math.sqrt(power / 48000),
								tail,
								early: Math.abs(samples[15]),
								late: Math.abs(samples[57585])
							};
						}
					});
					return {
						createGain: () => context.createGain(),
						createOscillator: () => context.createOscillator(),
						currentTime: 0,
						state: 'running',
						destination: context.destination,
						close: async () => {}
					};
				}
			}
		});
	});
	const readings = [];
	for (const [hz, a] of [
		[400, 0.25],
		[400, 0.75],
		[200, 0.5],
		[400, 0.5],
		[800, 0.5]
	]) {
		await page.goto(path);
		const { select, frequency, amplitude } = lab(page);
		await select('마지막 도전');
		await frequency.fill(String(hz));
		await amplitude.fill(String(a));
		await select('현재 소리 듣기');
		const measured = await page.evaluate(() =>
			(
				window as unknown as {
					renderTone: () => Promise<{
						hz: number;
						peak: number;
						rms: number;
						tail: number;
						early: number;
						late: number;
					}>;
				}
			).renderTone()
		);
		expect(measured.hz).toBe(hz);
		expect(measured.peak).toBeCloseTo(0.08 * a, 5);
		expect(measured.rms).toBeCloseTo((0.08 * a) / Math.sqrt(2), 5);
		expect(measured.tail).toBe(0);
		expect(measured.early).toBeLessThan(measured.peak * 0.02);
		expect(measured.late).toBeLessThan(measured.peak * 0.02);
		readings.push({ amplitude: a, ...measured });
	}
	await info.attach('Web Audio samples', {
		body: JSON.stringify(readings),
		contentType: 'application/json'
	});
	console.log('Measured tones', info.project.name, JSON.stringify(readings));
});

type ToneEvent = { start: number; stop: number; finished: boolean; hz: number };
type ToneProbe = { tones: ToneEvent[]; contexts: AudioContext[] };

test('only requested tones play, sequentially, and stop on edits, mute, hiding and navigation', async ({
	page
}) => {
	test.setTimeout(45_000);
	await page.addInitScript(() => {
		const probe: ToneProbe = { tones: [], contexts: [] };
		Object.assign(window, { toneProbe: probe });
		const create = AudioContext.prototype.createOscillator;
		AudioContext.prototype.createOscillator = function () {
			const source = create.call(this);
			probe.contexts.push(this);
			const start = source.start.bind(source),
				stop = source.stop.bind(source);
			const record = { start: -1, stop: -1, finished: false, hz: 0 };
			source.start = (when = 0) => {
				record.start = when;
				probe.tones.push(record);
				start(when);
			};
			source.stop = (when = 0) => {
				record.stop = when;
				stop(when);
			};
			source.addEventListener('ended', () => {
				record.finished = true;
				record.hz = source.frequency.value;
			});
			return source;
		};
	});
	await page.goto(path);
	const { figure, select, button, frequency, mute, status } = lab(page);
	const read = () =>
		page.evaluate(() => (window as unknown as { toneProbe: ToneProbe }).toneProbe.tones);
	const silent = async () =>
		expect.poll(async () => (await read()).every((t) => t.finished)).toBe(true);
	await expect(button('소리 듣기 · 1.2초')).toBeVisible();
	expect(await read()).toHaveLength(0);
	await select('소리 듣기 · 1.2초');
	await expect.poll(async () => (await read()).length).toBe(1);
	await expect(status).toContainText('끝났어요');
	await silent();
	const [first] = await read();
	expect(first.stop - first.start).toBeCloseTo(1.2, 6);
	expect(first.hz).toBe(400);
	await select('공기 움직임 보기');
	await select('높낮이 바꾸기');
	await frequency.fill('400');
	expect(await read()).toHaveLength(1);
	await select('기준 소리 듣기');
	await select('현재 소리 듣기');
	await select('기준 소리 듣기');
	await select('현재 소리 듣기');
	await frequency.fill('800');
	await silent();
	const burst = await read();
	expect(burst).toHaveLength(5);
	for (let i = 1; i < burst.length; i++)
		expect(burst[i].start).toBeGreaterThanOrEqual(burst[i - 1].stop);
	await select('현재 소리 듣기');
	await mute.check();
	await silent();
	await mute.uncheck();
	await select('현재 소리 듣기');
	await select('공기 움직임 보기');
	await silent();
	await select('현재 소리 듣기');
	await select('크기 바꾸기');
	await silent();
	await select('현재 소리 듣기');
	await page.evaluate(() => {
		Object.defineProperty(document, 'hidden', { value: true, configurable: true });
		document.dispatchEvent(new Event('visibilitychange'));
	});
	await silent();
	const hiddenCount = (await read()).length;
	await page.evaluate(() => {
		Object.defineProperty(document, 'hidden', { value: false, configurable: true });
		document.dispatchEvent(new Event('visibilitychange'));
	});
	await expect(figure.locator('.buttons')).toContainText('현재 소리 듣기');
	expect(await read()).toHaveLength(hiddenCount);
	await select('현재 소리 듣기');
	await select('정지');
	await silent();
	await select('현재 소리 듣기');
	await page.locator('.explorer-invitation a.primary').click();
	await expect(page).toHaveURL(/why-sirens-change-pitch/);
	await expect
		.poll(() =>
			page.evaluate(
				() => (window as unknown as { toneProbe: ToneProbe }).toneProbe.contexts.at(-1)?.state
			)
		)
		.toBe('closed');
});

test('a pending resume cannot start a stale request and failure still permits silent practice', async ({
	page
}) => {
	await page.addInitScript(() => {
		Object.assign(window, { starts: 0 });
		Object.defineProperty(window, 'AudioContext', {
			value: class {
				state = 'suspended';
				resume() {
					return new Promise<void>((resolve, reject) =>
						Object.assign(window, {
							finishResume: () => {
								this.state = 'running';
								resolve();
							},
							failResume: () => reject(new Error('unavailable'))
						})
					);
				}
				createOscillator() {
					(window as unknown as { starts: number }).starts++;
					throw Error('No source expected');
				}
			}
		});
	});
	const { select, status, figure, amplitude } = lab(page);
	await page.goto(path);
	await select('소리 듣기 · 1.2초');
	await select('크기 바꾸기');
	await page.evaluate(() => (window as unknown as { finishResume: () => void }).finishResume());
	expect(await page.evaluate(() => (window as unknown as { starts: number }).starts)).toBe(0);
	await page.reload();
	await select('소리 듣기 · 1.2초');
	await page.evaluate(() => (window as unknown as { failResume: () => void }).failResume());
	await expect(status).toContainText('재생하지 못했어요');
	await select('마지막 도전');
	await amplitude.fill('0.25');
	await expect(figure.getByRole('status')).toContainText('해냈어요');
});
