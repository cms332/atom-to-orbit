// Run with Node 22.18 or later: node scripts/render-winter-share.mjs
import { chromium } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { daylightSeasons } from '../src/lib/data/winter-days.ts';

const font = (await readFile('static/fonts/A2OSans-Subset.woff2')).toString('base64');
const logo = (await readFile('static/brand/a2o-orbital.svg')).toString('base64');
const rows = daylightSeasons
	.map(
		(season, i) => `<g transform="translate(0 ${i * 82})">
		<text x="8" y="30" fill="#f4f6f2" font-size="20">${season.label}</text>
		<rect x="108" y="8" width="292" height="32" rx="4" fill="#385461"/>
		<rect x="${108 + season.sunriseFraction * 292}" y="8" width="${(season.sunsetFraction - season.sunriseFraction) * 292}" height="32" fill="#efc99b"/>
		<text x="400" y="66" text-anchor="end" fill="#c2d2d5" font-size="16">${season.daylightLabel}</text>
	</g>`
	)
	.join('');
const browser = await chromium.launch();
try {
	const page = await browser.newPage({
		viewport: { width: 1200, height: 630 },
		deviceScaleFactor: 1
	});
	await page.setContent(`<html lang="ko"><head><style>
	@font-face{font-family:A2OSans;src:url(data:font/woff2;base64,${font})}
	*{box-sizing:border-box}body{margin:0;background:#f7f8f4;color:#162a33;font-family:A2OSans,sans-serif}
	main{padding:58px 64px}.brand{display:flex;align-items:center;gap:22px;font-size:15px;color:#286875}.brand img{width:116px;height:58px}
	.category{font-size:20px;color:#286875;margin-top:66px}h1{font-size:58px;line-height:1.32;margin:24px 0}p{font-size:23px;line-height:1.8;color:#586b74}
	figure{position:absolute;left:668px;top:163px;margin:0;width:468px;background:#102832;border-radius:14px;padding:28px;color:#f4f6f2}
	figcaption{font-size:24px;font-weight:700;margin-bottom:28px}svg{display:block;width:100%;height:248px}figure small{display:block;margin-top:10px;font-size:13px;color:#c2d2d5}
	</style></head><body><main><div class="brand"><img src="data:image/svg+xml;base64,${logo}" alt="A2O"/><span>ATOM TO ORBIT</span></div><div class="category">과학 이야기 · 태양계와 우주</div><h1>겨울에는 왜<br>해가 일찍 질까?</h1><p>기울어진 지구에서 달라지는<br>우리의 낮과 밤을 비교해 봐요.</p></main><figure><figcaption>같은 24시간, 다른 낮</figcaption><svg viewBox="0 0 412 248" role="img" aria-label="북위 37.5도에서 계산한 계절별 낮 길이 모형">${rows}</svg><small>북위 37.5°의 비교 모형</small></figure></body></html>`);
	await page.evaluate(() => document.fonts.ready);
	await page.screenshot({ path: 'static/og-winter-days.png' });
} finally {
	await browser.close();
}
