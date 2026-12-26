import { describe, expect, it } from 'vitest';
import { objects, sourceById } from '../data/science';
import { articles } from './articles';
import { readingGuides } from './reading-guides';
import { lengthComparison } from './scale-comparisons';
import { findStories } from './story-search';

describe('questions and hands-on activities', () => {
	it('has one concrete cue per story and points to an existing, unique illustration', () => {
		const cues = new Set<string>();
		const early = new Set(['motion-graphs', 'coaster', 'loudness', 'melting-ice']);
		for (const article of articles) {
			const { cue, activity } = readingGuides[article.diagram];
			expect(cue.trim().length, article.title).toBeGreaterThan(0);
			cues.add(cue);
			if (early.has(article.diagram)) {
				expect(activity).toBeUndefined();
				continue;
			}
			expect(activity?.label, article.title).toBeTruthy();
			expect(
				article.sections.filter((s) => s.visual === activity?.visual),
				article.title
			).toHaveLength(1);
		}
		expect(cues.size).toBe(articles.length);
	});
	it('finds short subjects without matching unrelated verbs and accepts classroom language', () => {
		const ids = (s: string) => findStories(s).map((a) => a.diagram);
		expect(findStories('  ')).toEqual(articles);
		expect(ids('달')).toEqual(
			expect.arrayContaining(['moon', 'moon-face', 'moon-drive', 'gravity-jump'])
		);
		expect(ids('달')).not.toContain('train-jump');
		expect(ids('달 점프')).toEqual(['gravity-jump']);
		expect(ids('번 개')).toEqual(['thunder']);
		expect(ids('음 량')).toEqual(['loudness']);
		expect(ids('도플러')).toEqual(['siren']);
		expect(ids('물')).not.toContain('atomic-space');
		expect(ids('해왕성이야기없음')).toEqual([]);
		for (const article of articles) expect(findStories(article.title)).toContain(article);
	});
	it('derives length ratios from the two named measurements and keeps both sources', () => {
		for (const item of objects) {
			const pair = lengthComparison(item)!;
			expect(pair, item.id).toBeDefined();
			expect(pair.other.id).not.toBe(item.id);
			expect(sourceById(pair.other.sourceId).url).toBeTruthy();
			expect([item.id, pair.other.id].sort()).toEqual([pair.larger.id, pair.smaller.id].sort());
			expect(pair.larger.meters).toBeGreaterThan(pair.smaller.meters);
			const exact = pair.larger.meters / pair.smaller.meters;
			expect(pair.ratio).toBeCloseTo(exact, 10);
			const [a, unit] = pair.dividend.split(' ');
			const [b, otherUnit] = pair.divisor.split(' ');
			expect(unit, item.id).toBe(otherUnit);
			const displayed = Number(a.replaceAll(',', '')) / Number(b.replaceAll(',', ''));
			expect(Math.abs(displayed / exact - 1), item.id).toBeLessThan(0.01);
			expect(Math.abs(Number(pair.times.replaceAll(',', '')) / exact - 1)).toBeLessThan(0.05);
		}
		const times = (id: string) => lengthComparison(objects.find((o) => o.id === id)!)?.times;
		expect(times('earth')).toBe('3.7');
		expect(times('hair')).toBe('12');
		expect(times('sun')).toBe('109');
	});
});
