import { expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const guide = readFileSync('DESIGN.md', 'utf8');
const styles = readFileSync('src/lib/styles.css', 'utf8');

it('keeps the design palette and shipped CSS variables in sync', () => {
	const colors = guide.split(/\r?\ncolors:\r?\n/)[1].split(/\r?\ntypography:/)[0];
	const palette = new Map(
		[...colors.matchAll(/^ {2}([\w-]+): ['"]?(#[0-9a-fA-F]+)/gm)].map(([, name, hex]) => [
			name,
			hex
		])
	);
	const root = styles.split(':root {')[1].split('}')[0];
	const css = new Map(
		[...root.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]+);/g)].map(([, name, hex]) => [name, hex])
	);
	expect(css.get('bg')).toBeTruthy();
	expect(palette).toEqual(css);
});

it('preloads the exact Korean font used by the page, starting at regular weight', () => {
	const file = '/fonts/A2OSans-Subset.woff2';
	const bytes = readFileSync('static' + file);
	const version = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
	const url = `${file}?v=${version}`;
	expect(readFileSync('src/app.html', 'utf8')).toContain(`href="${url}"`);
	expect(styles).toContain(`url('${url}')`);
	expect(styles).toMatch(/@font-face\s*\{[^}]*font-weight:\s*400 900;/);
});
