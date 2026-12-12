import { describe, expect, it } from 'vitest';
import { articles, nextStories } from './articles';
import { articleImage } from './article-images';

describe('article discovery', () => {
	it('has one canonical slug and one set of relevant reading links per article', () => {
		expect(new Set(articles.map((a) => a.slug)).size).toBe(articles.length);
		expect(new Set(articles.map((a) => a.diagram)).size).toBe(articles.length);
		const linked = new Set<string>();
		for (const article of articles) {
			expect(article.slug).toMatch(/^[a-z0-9-]+$/);
			const next = nextStories[article.diagram];
			expect(new Set(next).size).toBe(3);
			expect(next).not.toContain(article);
			for (const other of next) {
				expect(articles).toContain(other);
				linked.add(other.slug);
			}
		}
		expect(linked).toEqual(new Set(articles.map((a) => a.slug)));
	});

	it('only uses real calendar dates in chronological order and distinct editorial images', () => {
		const images = new Set<string>();
		for (const article of articles) {
			for (const day of [article.date, article.updated]) {
				if (day === undefined) continue;
				expect(day).toMatch(/^\d{4}-\d{2}-\d{2}$/);
				expect(new Date(day).toISOString().slice(0, 10)).toBe(day);
			}
			if (article.updated) {
				expect(article.date && article.updated >= article.date).toBe(true);
			}
			const image = articleImage(article.slug);
			if (image) {
				expect(images.has(image)).toBe(false);
				expect(image).not.toContain('og-default');
				images.add(image);
			}
		}
	});
});
