import type { ScienceSource } from './science';

export const cupSideCm = 8;
const initialIceG = 100;
const initialWaterMl = 412;
const waterGPerMl = 1;
const iceGPerMl = 0.917;

// A millilitre occupies one cubic centimetre.
export function meltingIce(percent: number) {
	const meltedG = initialIceG * (percent / 100);
	const remainingG = initialIceG - meltedG;
	const meltwaterMl = meltedG / waterGPerMl;
	const submergedMl = remainingG / waterGPerMl;
	const liquidMl = initialWaterMl + meltwaterMl;
	const heightCm = (liquidMl + submergedMl) / cupSideCm ** 2;
	const iceMl = remainingG / iceGPerMl;
	const edgeCm = Math.cbrt(iceMl);
	const submergedCm = (edgeCm * iceGPerMl) / waterGPerMl;
	return {
		remainingG,
		meltwaterMl,
		submergedMl,
		liquidMl,
		heightCm,
		iceMl,
		edgeCm,
		bottomCm: heightCm - submergedCm,
		topCm: heightCm + (edgeCm - submergedCm)
	};
}

export const iceSources: ScienceSource[] = [
	{
		id: 'ice-glass',
		label: 'Jefferson Lab · Ice in a Glass',
		url: 'https://stem-tools.jlab.org/frost/ice_in_a_glass',
		basis: '떠 있는 얼음이 밀어낸 물과 그 얼음이 녹아 생긴 물의 무게를 비교해요.'
	},
	{
		id: 'ice-density',
		label: 'USGS · Water Density',
		url: 'https://www.usgs.gov/water-science-school/science/water-density',
		basis: '물과 얼음의 밀도 차이와 물의 온도에 따른 변화를 설명해요.'
	},
	{
		id: 'ice-density-value',
		label: 'UC Santa Barbara · ScienceLine',
		url: 'https://scienceline.ucsb.edu/getkey.php?key=4550',
		basis: '얼음의 밀도 약 0.9167g/cm³를 이 모형에서는 0.917g/mL로 반올림했어요.'
	},
	{
		id: 'ice-experiment',
		label: 'NASA JPL · Land Ice vs. Sea Ice',
		url: 'https://www.jpl.nasa.gov/edu/resources/lesson-plan/whats-causing-sea-level-rise-land-ice-vs-sea-ice/',
		basis: '먼저 예상하고, 얼음이 바닥에 닿지 않게 띄운 뒤 처음 물높이와 비교하는 실험이에요.'
	},
	{
		id: 'ice-sea',
		label: 'NSIDC · Does sea ice melt raise sea level?',
		url: 'https://nsidc.org/learn/ask-scientist/does-sea-ice-melt-raise-sea-level',
		basis: '떠 있는 바다 얼음과 육지 얼음이 녹을 때 해수면에 미치는 영향을 구분해요.'
	}
].map((source) => ({ ...source, accessedAt: '2026-12-02' }));
