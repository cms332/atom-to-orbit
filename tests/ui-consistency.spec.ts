import { expect, test } from '@playwright/test';
import { objects } from '../src/lib/data/science';

test('link markers show the destination without changing the spoken name', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/articles/why-sirens-change-pitch/');
	const forward = page.locator('.explorer-invitation p a').first();
	const jump = page.locator('.try-link');
	const note = page.locator('.section-references a').first();
	const external = page.locator('.article-sources li > a').first();
	await expect(forward).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
	await expect(jump).toHaveAttribute('href', '#try-it');
	await expect(note).toHaveAccessibleName(/^출처 \d+/);
	await expect(note).toHaveCSS('min-height', '44px');
	await note.click();
	await expect(page.locator('.article-sources li:target')).toBeInViewport();
	await expect(external).toHaveAttribute('href', /^https:\/\//);

	const markers = [];
	for (const link of [forward, jump, external, note]) {
		await expect(link).toHaveCSS('text-decoration-line', 'none');
		await expect(link).not.toHaveAccessibleName(/[→↓↗]/);
		markers.push(
			await link.evaluate((el) => {
				const style = getComputedStyle(el, '::after');
				const direction = new DOMMatrix(style.transform === 'none' ? undefined : style.transform);
				return { icon: style.maskImage, x: direction.a, y: direction.b };
			})
		);
	}
	const [right, down, outside, numbered] = markers;
	expect(right.icon).not.toBe('none');
	expect(right).toMatchObject({ x: 1, y: 0 });
	expect(down).toEqual({ icon: right.icon, x: 0, y: 1 });
	expect(outside.icon).not.toBe('none');
	expect(outside.icon).not.toBe(right.icon);
	expect(numbered.icon).toBe('none');
});

test('current links and keyboard focus remain distinct in navigation and filters', async ({
	page,
	isMobile
}) => {
	await page.goto('/articles/?topic=micro');
	await expect(page.locator('.search.ready')).toBeVisible();
	if (isMobile) await page.getByRole('button', { name: '메뉴', exact: true }).click();
	const menu = page.locator(isMobile ? '.mobile-nav' : 'header nav');
	for (const nav of [menu, page.locator('footer nav'), page.locator('.filters')]) {
		const current = nav.locator('a[aria-current]');
		await expect(current).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
		await expect(current).toHaveCSS('text-decoration-line', 'none');
		const weights = await nav
			.locator('a')
			.evaluateAll((links) => links.map((a) => Number(getComputedStyle(a).fontWeight)));
		expect(Math.max(...weights)).toBeGreaterThan(Math.min(...weights));
	}
	if (isMobile) await page.keyboard.press('Escape');
	const active = page.locator('.filters a[aria-current]');
	await active.focus();
	await page.keyboard.press('Shift+Tab');
	const focused = page.locator('.filters a:focus-visible');
	await expect(focused).not.toHaveAttribute('aria-current');
	await expect(focused).toHaveCSS('outline-style', 'solid');
	await page.emulateMedia({ forcedColors: 'active' });
	await expect(active).toHaveCSS('outline-style', 'solid');
	await expect(focused).toHaveCSS('outline-style', 'solid');
});

test('home shortcuts stop the tour, keep the chosen measure and lead into the same explorer', async ({
	page,
	isMobile
}) => {
	await page.goto('/');
	const tour = page.getByRole('region', { name: '로그 스케일 탐험기' });
	const picks = page.getByRole('group', { name: '비교할 크기 바로 고르기' });
	await expect(tour.getByRole('button', { name: '일시 정지' })).toBeEnabled();
	for (const id of ['whale', 'ball', 'earth', 'atom', 'sun']) {
		const item = objects.find((obj) => obj.id === id)!;
		const choice = picks.getByRole('button', {
			name: id === 'atom' ? '원자' : item.nameKo,
			exact: true
		});
		await choice.click();
		await expect(choice).toHaveAttribute('aria-pressed', 'true');
		await expect(picks.getByRole('button', { pressed: true })).toHaveCount(1);
		await expect(tour.getByRole('button', { name: '자동 재생' })).toBeVisible();
		await expect(tour.locator('h2').first()).toHaveText(item.nameKo);
	}
	await page.locator('.hero-actions .primary').click();
	await expect(page).toHaveURL(/\/scale\/\?object=sun$/);
	if (isMobile) {
		const select = page.getByRole('combobox', { name: '탐험할 대상' });
		await expect(select).toHaveValue('sun');
		await select.selectOption('ball');
		await expect(page).toHaveURL(/\?object=ball$/);
		await expect(tour.getByRole('heading', { name: '탁구공', exact: true })).toBeVisible();
	} else {
		const toolbar = page.getByRole('toolbar', { name: '크기순으로 정렬한 대상' });
		const active = toolbar.getByRole('button', { pressed: true });
		await expect(active).toContainText('태양');
		await expect(active).toBeInViewport({ ratio: 0.98 });
		await active.focus();
		for (const [key, index] of [
			['Home', 0],
			['ArrowDown', 1],
			['End', objects.length - 1],
			['ArrowUp', objects.length - 2]
		] as const) {
			await page.keyboard.press(key);
			await expect(active).toBeFocused();
			await expect(active).toContainText(objects[index].nameKo);
			await expect(active).toBeInViewport({ ratio: 0.98 });
			await expect(toolbar.locator('[tabindex="0"]')).toHaveCount(1);
		}
	}
});

test('the mobile menu closes on Escape, outside focus and navigation', async ({
	page,
	isMobile
}) => {
	test.skip(!isMobile, 'mobile navigation');
	await page.goto('/articles/');
	const menu = page.getByRole('button', { name: '메뉴' });
	const nav = page.getByRole('navigation', { name: '모바일 탐색' });
	await expect(page.getByRole('searchbox')).toBeEnabled();
	await menu.click();
	await expect(nav.locator('[aria-current=page]')).toHaveAttribute('href', '/articles/');
	await page.keyboard.press('Escape');
	await expect(menu).toBeFocused();
	await expect(nav).toBeHidden();
	await menu.click();
	await page.getByRole('searchbox').focus();
	await expect(nav).toBeHidden();
	await menu.click();
	await nav.getByRole('link', { name: '크기 탐험하기' }).click();
	await expect(page).toHaveURL(/\/scale\/$/);
	await expect(menu).toHaveAttribute('aria-expanded', 'false');
	await expect(nav).toBeHidden();
});

test('experiment playback, selected presets and supporting actions have distinct visual roles', async ({
	page,
	isMobile
}) => {
	await page.goto('/articles/why-astronauts-float/');
	const lab = page.locator('#falling-rooms');
	const action = lab.locator('button.play');
	const choice = lab.locator('.steps button[aria-pressed=true]');
	const reset = lab.getByRole('button', { name: '처음으로' });
	await expect(action).toBeEnabled();
	await page.evaluate(() => document.fonts.ready);
	const rooms = await lab
		.locator('[data-room] svg')
		.evaluateAll((panels) => panels.map((panel) => panel.getBoundingClientRect().toJSON()));
	expect(rooms).toHaveLength(2);
	expect(rooms[0].right).toBeLessThan(rooms[1].left);
	expect(Math.abs(rooms[0].top - rooms[1].top)).toBeLessThan(1);
	expect(Math.abs(rooms[0].height - rooms[1].height)).toBeLessThan(1);
	if (isMobile) {
		await action.evaluate((button) => {
			const { top, height } = button.getBoundingClientRect();
			const center = top + height / 2;
			window.scrollBy(0, center - (innerHeight - 44));
		});
		await expect(page.locator('.back-to-top')).toBeHidden();
		await lab.scrollIntoViewIfNeeded();
	}
	const styles = async (button: typeof action) =>
		button.evaluate((el) => {
			const style = getComputedStyle(el);
			return {
				bg: style.backgroundColor,
				rounded: style.borderRadius,
				height: el.getBoundingClientRect().height
			};
		});
	const buttons = await Promise.all([action, choice, reset].map(styles));
	expect(new Set(buttons.map((b) => b.bg)).size).toBe(3);
	expect(new Set(buttons.map((b) => b.rounded)).size).toBe(1);
	expect(buttons.every((b) => b.height >= 44)).toBe(true);
	await lab.getByRole('button', { name: '중간' }).click();
	await expect(choice).toHaveText('중간');
	await expect(choice).toHaveCSS('background-color', buttons[1].bg);
	await action.focus();
	await page.keyboard.press('Space');
	await expect(action).toContainText('정지');
	await reset.click();
	await expect(choice).toHaveText('처음');
});

test('native pickers keep keyboard focus visible with normal and forced colors', async ({
	page,
	isMobile
}) => {
	const pickers = [['/articles/how-high-can-you-jump-on-the-moon/', '재생 속도']];
	if (isMobile) pickers.push(['/scale/', '탐험할 대상']);
	for (const [url, name] of pickers) {
		await page.emulateMedia({ forcedColors: 'none' });
		await page.goto(url);
		const field = page.getByRole('combobox', { name });
		await expect(field).toBeEnabled();
		await field.focus();
		await expect(field).toHaveCSS('outline-style', 'none');
		await expect(field).toHaveCSS('box-shadow', /inset/);
		await page.emulateMedia({ forcedColors: 'active' });
		await expect(field).toBeFocused();
		await expect(field).toHaveCSS('outline-style', 'solid');
		await expect(field).toHaveCSS('outline-offset', '-3px');
	}
});
