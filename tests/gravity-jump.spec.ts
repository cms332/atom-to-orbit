import { test, expect } from '@playwright/test';
const route = '/articles/how-high-can-you-jump-on-the-moon/';
test('compares the supplied 1.2-second scene on a single ruler and varies the launch height', async ({
	page
}, info) => {
	await page.goto('/articles/?topic=gravity-and-space');
	await page.getByRole('link', { name: '달에서는 얼마나 높이 점프할 수 있을까?' }).click();
	const lab = page.locator('#gravity-jump'),
		height = lab.getByLabel('지구에서 뛰는 높이'),
		clock = lab.getByLabel('점프한 뒤 지난 시간');
	await expect(height).toHaveValue('30');
	await expect(clock).toHaveValue('0');
	await expect(lab.locator('tbody td')).toHaveText([
		'30cm',
		'0.49초',
		'1.81m',
		'2.99초',
		'79cm',
		'1.31초'
	]);
	await lab.getByRole('button', { name: '1.2초 장면 보기' }).click();
	await expect(lab.locator('.phase')).toHaveText(['착지 완료', '올라가는 중', '내려오는 중']);
	const geometry = () =>
		lab.locator('[data-world]').evaluateAll((lanes) =>
			lanes.map((lane) => {
				const ground = lane.querySelector('.ground')!.getBoundingClientRect().top;
				const actor = lane.querySelector('.jumper')!.getBoundingClientRect();
				const ticks = lane.querySelectorAll('.tick');
				const meter = ticks[0].getBoundingClientRect().top - ticks[1].getBoundingClientRect().top;
				return { ground, actor: actor.height, meters: (ground - actor.bottom) / meter, meter };
			})
		);
	for (const width of info.project.name === 'mobile' ? [320, 390] : [768, 1440]) {
		await page.setViewportSize({ width, height: 900 });
		const rows = await geometry();
		for (const [i, row] of rows.entries()) {
			expect(row.ground).toBeCloseTo(rows[0].ground, 2);
			expect(row.actor).toBeCloseTo(rows[0].actor, 2);
			expect(row.meter).toBeCloseTo(rows[0].meter, 2);
			expect(row.meters).toBeCloseTo([0, 1.74345, 0.23865][i], 2);
		}
		expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
			true
		);
		await lab
			.locator('.scene')
			.screenshot({ path: 'artifacts/gravity-jump/' + width + '-1.2s.png' });
	}
	await height.press('End');
	await expect(height).toHaveValue('60');
	await expect(clock).toHaveValue('0');
	await expect(lab.locator('tbody td').nth(2)).toHaveText('3.63m');
	await clock.fill('212'); // Nearest slider tick to the Moon's peak at the 60 cm setting.
	for (const width of info.project.name === 'mobile' ? [320, 390] : [768, 1440]) {
		await page.setViewportSize({ width, height: 900 });
		const rows = await geometry();
		expect(rows[1].meters).toBeCloseTo(3.63, 2);
		for (const row of rows) expect(row.meter).toBeCloseTo(rows[0].meter, 2);
		const moon = lab.locator('[data-world="moon"]');
		const head = (await moon.locator('.jumper').boundingBox())!;
		const arena = (await moon.locator('.arena').boundingBox())!;
		const label = (await moon.locator('.phase').boundingBox())!;
		expect(head.y).toBeGreaterThan(label.y + label.height);
		expect(head.y + head.height).toBeLessThan(arena.y + arena.height);
		expect(head.x).toBeGreaterThanOrEqual(arena.x);
		expect(head.x + head.width).toBeLessThanOrEqual(arena.x + arena.width);
		await lab
			.locator('.scene')
			.screenshot({ path: 'artifacts/gravity-jump/' + width + '-peak.png' });
	}
	await height.press('ArrowLeft');
	await expect(height).toHaveValue('55');
	await clock.press('End');
	await expect(lab.locator('.phase')).toHaveText(['착지 완료', '착지 완료', '착지 완료']);
	await lab.getByRole('button', { name: '처음으로' }).click();
	await expect(height).toHaveValue('30');
	await expect(clock).toHaveValue('0');
});
test('quarter speed changes only the shared playback clock, including mid-jump', async ({
	page
}) => {
	await page.goto(route);
	const lab = page.locator('#gravity-jump');
	const speed = lab.getByRole('combobox', { name: '재생 속도' });
	const clock = lab.getByLabel('점프한 뒤 지난 시간');
	const results = await lab.locator('tbody td').allTextContents();
	await expect(speed).toHaveValue('1');
	await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
	await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
	await speed.selectOption('0.25');
	await lab.getByRole('button', { name: '동시에 점프!' }).click();
	await page.clock.runFor(1600);
	expect(Math.abs(Number(await clock.inputValue()) - 40)).toBeLessThanOrEqual(1);
	await expect(lab.locator('.phase')).toHaveText(['내려오는 중', '올라가는 중', '올라가는 중']);
	await speed.selectOption('1');
	await page.clock.runFor(800);
	expect(Math.abs(Number(await clock.inputValue()) - 120)).toBeLessThanOrEqual(2);
	await expect(lab.locator('.phase')).toHaveText(['착지 완료', '올라가는 중', '내려오는 중']);
	await speed.selectOption('0.25');
	await page.clock.runFor(400);
	await lab.getByRole('button', { name: '일시정지' }).click();
	const paused = await clock.inputValue();
	expect(Math.abs(Number(paused) - 130)).toBeLessThanOrEqual(1);
	await page.clock.runFor(800);
	await expect(clock).toHaveValue(paused);
	await lab.getByRole('button', { name: '계속 보기' }).click();
	await page.clock.runFor(7000);
	await expect(lab.getByRole('status')).toContainText('모두 착지');
	await expect(lab.locator('tbody td')).toHaveText(results);
	await lab.getByRole('button', { name: '처음으로' }).click();
	await expect(speed).toHaveValue('1');
	await expect(clock).toHaveValue('0');
});
test('one real-time clock drives all landings, pause and resume, with accessible manual seeking', async ({
	page
}) => {
	await page.goto(route);
	const lab = page.locator('#gravity-jump'),
		clock = lab.getByLabel('점프한 뒤 지난 시간');
	await expect(lab.getByRole('button', { name: '동시에 점프!' })).toBeVisible();
	await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
	await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
	await lab.getByRole('button', { name: '동시에 점프!' }).click();
	await page.clock.runFor(540);
	await expect(lab.locator('.phase')).toHaveText(['착지 완료', '올라가는 중', '올라가는 중']);
	await lab.getByRole('button', { name: '일시정지' }).click();
	const stopped = Number(await clock.inputValue());
	expect(stopped).toBeGreaterThan(48);
	expect(stopped).toBeLessThan(59);
	await page.clock.runFor(800);
	await expect(clock).toHaveValue(String(stopped));
	await lab.getByRole('button', { name: '계속 보기' }).click();
	await page.clock.runFor(840);
	await expect(lab.locator('.phase')).toHaveText(['착지 완료', '올라가는 중', '착지 완료']);
	await page.clock.runFor(1800);
	await expect(lab.getByRole('status')).toContainText('모두 착지');
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await lab.getByRole('button', { name: '동시에 점프!' }).click();
	await page.clock.runFor(390);
	await expect(clock).toHaveValue('25');
	await clock.press('ArrowRight');
	await expect(clock).toHaveValue('26');
	await expect(lab.getByRole('button', { name: '계속 보기' })).toBeVisible();
});
