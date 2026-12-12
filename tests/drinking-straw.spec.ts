import { expect, test } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

const route = '/articles/how-do-drinking-straws-work/';

test('water heights, scale and pressure controls agree from release to mouth height', async ({
	page
}, info) => {
	await page.goto(route);
	const lab = page.locator('#straw-pressure');
	const slider = lab.getByRole('slider', { name: '빨대 위쪽의 압력 낮추기' });
	const reading = lab.locator('.measurement strong');
	await expect(reading).toHaveText('0 cm');
	for (const [pa, cm] of [
		[0, 0],
		[490, 5],
		[980, 10],
		[1470, 15],
		[1960, 20]
	]) {
		await slider.fill(String(pa));
		await expect(reading).toHaveText(cm + ' cm');
		await expect(lab.locator('[data-straw-surface]')).toHaveAttribute(
			'd',
			`M150 ${150 - 6 * cm} H170`
		);
	}
	await expect(lab.getByRole('status')).toContainText('입 높이');
	await lab.getByRole('button', { name: '입 떼기' }).click();
	await expect(reading).toHaveText('0 cm');
	await expect(slider).toHaveValue('0');
	await expect(lab.getByRole('status')).toContainText('양쪽의 공기 압력이 같아요');
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await lab.getByRole('button', { name: '더 낮추기' }).click();
	await expect(slider).toHaveValue('1960');
	await lab.getByRole('button', { name: '조금 낮추기' }).click();
	await expect(slider).toHaveValue('980');
	await slider.press('ArrowRight');
	await expect(reading).toHaveText('10.5 cm');
	await expect(slider).toHaveAccessibleName('빨대 위쪽의 압력 낮추기');
	await expect(slider).toHaveAttribute('aria-valuetext', /10.5cm/);
	await expect(lab.getByRole('button', { pressed: true })).toHaveCount(0);
	await slider.press('ArrowLeft');
	await expect(lab.getByRole('button', { name: '조금 낮추기' })).toHaveAttribute(
		'aria-pressed',
		'true'
	);
	await mkdir('artifacts/drinking-straw', { recursive: true });
	await lab.screenshot({ path: `artifacts/drinking-straw/${info.project.name}-10cm.png` });
	const quiz = page.getByRole('complementary', { name: '빨대 이야기 확인 문제' });
	await quiz.getByRole('button', { name: '컵 바깥의 공기 압력이 높아져요.' }).click();
	await expect(quiz.getByRole('status').first()).toContainText('입을 댄 곳');
	await quiz.getByRole('button', { name: '빨대 위쪽의 공기 압력이 낮아져요.' }).click();
	await quiz.getByRole('button', { name: '빨대 속 물이 컵 수면 높이로 내려와요.' }).click();
	for (const answer of await quiz.getByRole('status').all())
		await expect(answer).toContainText('맞아요.');
	await expect(page.locator('.explorer-invitation a')).toHaveAttribute(
		'href',
		'/articles/how-submarines-dive-and-surface/'
	);
});

test('the story, examples, quiz answers and sources can be read without scripts', async ({
	browser,
	baseURL,
	request
}) => {
	const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
	try {
		const page = await context.newPage();
		await page.goto('/articles/?topic=water-and-ice');
		await page.getByRole('link', { name: '빨대로 마시면 음료는 어떻게 입까지 올라올까?' }).click();
		await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
			'href',
			'https://a2o.kr' + route
		);
		const lab = page.locator('#straw-pressure');
		await expect(lab).toContainText('10cm까지, 더 낮추면 20cm');
		await lab.locator('summary').click();
		await expect(lab.locator('details')).toContainText('1,960Pa');
		await page.locator('.quiz summary').first().click();
		await expect(page.locator('.quiz details p').first()).toBeVisible();
		await lab.getByRole('link').click();
		await expect(page.locator('#source-straw-height')).toBeInViewport();
		await expect(page.locator('.sources-disclosure li')).toHaveCount(4);
		expect(await (await request.get('/sitemap.xml')).text()).toContain(
			'<loc>https://a2o.kr' + route + '</loc>'
		);
		expect((await request.get('/og-drinking-straw.png')).ok()).toBe(true);
	} finally {
		await context.close();
	}
});
