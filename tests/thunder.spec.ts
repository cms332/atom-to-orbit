import { test, expect } from '@playwright/test';
const route = '/articles/why-thunder-comes-after-lightning/';
test('fixed sound speed, silent arrivals, keyboard and reduced motion', async ({ page }, info) => {
	await page.goto(route);
	const lab = page.locator('#thunder-travel'),
		slider = lab.getByRole('slider'),
		status = lab.getByRole('status');
	await expect(slider).toHaveValue('1');
	await page.emulateMedia({ reducedMotion: 'no-preference' });
	const lightning = lab.locator('[data-lightning]');
	const rings = lab.locator('[data-wave] circle');
	await expect(lightning).toHaveCount(0);
	await expect(rings).toHaveCount(0);
	await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
	await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
	const start = lab.getByRole('button', { name: '소리 없이 시작' });
	await start.click();
	await expect(lightning).toBeVisible();
	await page.clock.runFor(176);
	await expect(lightning).toBeVisible();
	await expect(rings.first()).toBeVisible();
	await page.clock.runFor(48);
	await expect(lightning).toHaveCount(0);
	await page.clock.runFor(776);
	await expect(rings).toHaveCount(4);
	const radii = await rings.evaluateAll((items) => items.map((el) => Number(el.getAttribute('r'))));
	expect(radii.map((r) => Math.round(radii[0] - r))).toEqual([0, 10, 20, 30]);
	const atOneSecond = Number(await lab.locator('[data-wave]').getAttribute('data-wave'));
	// At a fixed instant the last painted frame can be up to one 16 ms frame behind.
	expect(Math.abs(atOneSecond - 343 * 0.104)).toBeLessThan(0.6);
	await page.clock.runFor(1850);
	await expect(status).toContainText('오는 중');
	await page.clock.runFor(100);
	await expect(status).toContainText('약 2.9초');
	const leadingEdge = await rings
		.first()
		.evaluate((el: SVGCircleElement) => el.cx.baseVal.value + el.r.baseVal.value);
	expect(leadingEdge).toBe(Number(await lab.locator('[data-observer]').getAttribute('cx')));
	await lab.getByRole('button', { name: '3km', exact: true }).click();
	await expect(rings).toHaveCount(0);
	await expect(lightning).toHaveCount(0);
	await start.click();
	await page.clock.runFor(1000);
	expect(
		Math.abs(Number(await lab.locator('[data-wave]').getAttribute('data-wave')) - atOneSecond)
	).toBeLessThan(0.6);
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await expect(rings.first()).toBeVisible();
	await page.clock.runFor(400);
	expect(Number(await rings.first().getAttribute('r'))).toBeGreaterThan(atOneSecond);
	await page.clock.runFor(7270);
	await expect(status).toContainText('오는 중');
	await page.clock.runFor(130);
	await expect(status).toContainText('약 8.7초');
	await expect(rings.first()).toHaveAttribute('r', '312');
	await page.emulateMedia({ reducedMotion: 'no-preference' });
	await lab.screenshot({ path: 'artifacts/thunder/' + info.project.name + '-arrival.png' });
	await slider.focus();
	await slider.press('ArrowRight');
	await expect(slider).toHaveValue('3.5');
	await expect(status).toContainText('거리를 고르고');
	await start.click();
	await expect(lightning).toBeVisible();
	await lab.getByRole('button', { name: '정지', exact: true }).click();
	await expect(lightning).toHaveCount(0);
});
test('audio schedule, first audible samples and canceled runs', async ({ page }) => {
	// Observe the real Web Audio output in Chromium's graph, without relying on a speaker.
	await page.addInitScript(() => {
		type Probe = {
			delay: number;
			onset: number | null;
			shownAt: number | null;
			stopped: boolean;
			closed: boolean;
		};
		const runs: Probe[] = [];
		Object.assign(window, { thunderRuns: runs });
		const original = AudioBufferSourceNode.prototype.start;
		AudioBufferSourceNode.prototype.start = function (when = 0, offset = 0) {
			const ctx = this.context as AudioContext,
				now = ctx.currentTime;
			const run: Probe = {
				delay: when - now,
				onset: null,
				shownAt: null,
				stopped: false,
				closed: false
			};
			runs.push(run);
			const status = document.querySelector('#thunder-travel [role="status"]')!;
			const observer = new MutationObserver(() => {
				if (run.shownAt === null && status.textContent?.includes('천둥이 도착'))
					run.shownAt = ctx.currentTime - now;
			});
			observer.observe(status, { childList: true, subtree: true, characterData: true });
			const analyser = ctx.createAnalyser();
			analyser.fftSize = 256;
			this.connect(analyser);
			const bytes = new Float32Array(256);
			const probe = window.setInterval(() => {
				analyser.getFloatTimeDomainData(bytes);
				if (run.onset === null && bytes.some((sample) => Math.abs(sample) > 0.001))
					run.onset = ctx.currentTime - now;
				if (ctx.state === 'closed') {
					run.closed = true;
					observer.disconnect();
					clearInterval(probe);
				}
			}, 8);
			const stop = this.stop.bind(this);
			this.stop = (t = 0) => {
				run.stopped = true;
				stop(t);
			};
			original.call(this, when, offset);
		};
	});
	await page.goto(route);
	const lab = page.locator('#thunder-travel'),
		sound = lab.getByRole('button', { name: '소리와 함께 시작' });
	const read = () =>
		page.evaluate(
			() =>
				(
					window as unknown as {
						thunderRuns: {
							delay: number;
							onset: number | null;
							shownAt: number | null;
							stopped: boolean;
							closed: boolean;
						}[];
					}
				).thunderRuns
		);
	await expect(sound).toBeVisible();
	expect(await read()).toHaveLength(0);
	for (const [km, index] of [
		[1, 0],
		[3, 1]
	]) {
		await lab.getByRole('button', { name: km + 'km', exact: true }).click();
		await sound.click();
		await expect
			.poll(async () => (await read())[index]?.onset, { timeout: 12_000, intervals: [80] })
			.toBeGreaterThan(0);
		await expect.poll(async () => (await read())[index]?.shownAt).toBeGreaterThan(0);
		const run = (await read())[index],
			expected = (km * 1000) / 343;
		expect(Math.abs(run.delay - expected)).toBeLessThan(0.015);
		expect(Math.abs(run.onset! - expected)).toBeLessThan(0.18);
		expect(Math.abs(run.onset! - run.shownAt!)).toBeLessThan(0.18);
		await expect(lab.getByRole('status')).toContainText('천둥이 도착');
		console.log(
			km + 'km scheduled / first sample / arrival display (s)',
			run.delay,
			run.onset,
			run.shownAt
		);
	}
	await sound.click();
	await sound.click();
	await expect.poll(async () => (await read())[2]?.closed).toBe(true);
	await lab.getByRole('button', { name: '0.5km', exact: true }).click();
	await expect.poll(async () => (await read())[3]?.closed).toBe(true);
	await sound.click();
	await lab.getByRole('button', { name: '정지', exact: true }).click();
	await expect.poll(async () => (await read())[4]?.closed).toBe(true);
	await sound.click();
	await page.evaluate(() => {
		Object.defineProperty(document, 'hidden', { configurable: true, value: true });
		document.dispatchEvent(new Event('visibilitychange'));
	});
	await expect(lab.getByRole('status')).toContainText('멈췄어요');
	await expect.poll(async () => (await read())[5]?.closed).toBe(true);
	await page.evaluate(() => Reflect.deleteProperty(document, 'hidden'));
	await sound.click();
	await page.getByRole('link', { name: '별빛의 여행 따라가기' }).click();
	await expect.poll(async () => (await read())[6]?.closed).toBe(true);
	for (const run of (await read()).slice(2)) {
		expect(run.stopped).toBe(true);
		expect(run.onset).toBe(null);
	}
});

test('each half-kilometer uses the same ruler and wave speed as the reading figures', async ({
	page
}, info) => {
	await page.emulateMedia({ reducedMotion: 'no-preference' });
	await page.goto(route);
	const speeds = page.locator('#thunder-speeds');
	await expect(speeds).toContainText('약 30만 km');
	await expect(speeds).toContainText('약 343m');
	await expect(speeds).toContainText('7.5배');
	await expect(speeds).toContainText('87만 배');
	const waits = page.locator('#thunder-waits');
	await expect(waits.locator('strong')).toHaveText([
		'약 1.5초',
		'약 2.9초',
		'약 8.7초',
		'약 14.6초'
	]);
	const widths = await waits
		.locator('li i')
		.evaluateAll((bars) => bars.map((bar) => bar.getBoundingClientRect().width));
	for (const [i, km] of [0.5, 1, 3, 5].entries())
		expect(widths[i] / widths[3]).toBeCloseTo(km / 5, 3);
	if (info.project.name === 'mobile') await page.setViewportSize({ width: 320, height: 800 });
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
	await speeds.screenshot({ path: 'artifacts/thunder/' + info.project.name + '-one-second.png' });
	await waits.screenshot({ path: 'artifacts/thunder/' + info.project.name + '-waits.png' });

	const lab = page.locator('#thunder-travel');
	await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
	await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
	for (let km = 0.5; km <= 5; km += 0.5) {
		await lab.getByRole('slider').fill(String(km));
		await lab.getByRole('button', { name: '소리 없이 시작' }).click();
		await page.clock.runFor(1000);
		expect(Number(await lab.locator('[data-observer]').getAttribute('cx'))).toBe(36 + 104 * km);
		expect(
			Math.abs(Number(await lab.locator('[data-wave]').getAttribute('data-wave')) - 343 * 0.104)
		).toBeLessThan(0.6);
	}
});
