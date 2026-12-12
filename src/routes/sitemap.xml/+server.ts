import { articles } from '$lib/content/articles';

export const prerender = true;

// Leave unknown dates out. Rebuilding the static site is not an editorial change.
function entry(path: string, lastmod?: string) {
	return `<url><loc>https://a2o.kr${path}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`;
}

export function GET() {
	// The home and index both list every story. Use new publications, not edits
	// deep in a story, to update the catalogue date.
	const catalogueLastModified = articles.reduce(
		(latest, a) => (a.date && a.date > latest ? a.date : latest),
		'2026-12-12' // Revised catalogue introduction and eight new story cards.
	);
	const urls = [
		entry('/', catalogueLastModified),
		entry('/scale/'),
		entry('/orbit/'),
		entry('/articles/', catalogueLastModified),
		...articles.map((a) => entry(`/articles/${a.slug}/`, a.updated ?? a.date))
	];
	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`,
		{ headers: { 'Content-Type': 'application/xml; charset=utf-8' } }
	);
}
