import type { ScienceSource } from './science';

export const freeFallSources: ScienceSource[] = [
	{
		id: 'float-gravity',
		label: 'NASA · What Is Microgravity?',
		url: 'https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-microgravity-2/',
		accessedAt: '2026-12-01',
		basis: '정거장 높이의 중력은 지표의 약 90%. 정거장·사람·물건이 함께 자유낙하하는 원리와 궤도.'
	},
	{
		id: 'float-fall',
		label: 'NASA Glenn · Free Falling Objects',
		url: 'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/free-falling-objects/',
		accessedAt: '2026-12-01',
		basis: '공기 저항을 생략한 자유낙하. 지표 근처 중력가속도 약 9.8m/s²와 낙하 거리 계산.'
	},
	{
		id: 'float-altitude',
		label: '캐나다우주청 · Astronauts FAQ',
		url: 'https://www.asc-csa.gc.ca/eng/astronauts/faq.asp',
		accessedAt: '2026-12-01',
		basis: '국제우주정거장의 대표적인 높이 약 400km. 실제 높이는 변합니다.'
	},
	{
		id: 'float-environment',
		label: 'NASA · Acceleration Environment',
		url: 'https://www.nasa.gov/missions/station/a-researchers-guide-to-acceleration-environment/',
		accessedAt: '2026-12-01',
		basis: '실제 우주정거장에서 진동과 작은 외력이 미치는 영향.'
	},
	{
		id: 'float-earth',
		label: 'NASA JPL · Planetary Physical Parameters',
		url: 'https://ssd.jpl.nasa.gov/planets/phys_par.html',
		accessedAt: '2026-12-01',
		basis: '지구의 평균 반지름 약 6,371km. 적도 반지름과 구별해 궤도 그림에 사용해요.'
	}
];

// SI units. The room model is a short fall near Earth's surface.
export const fallModel = {
	gravity: 9.8,
	durationSeconds: 0.6,
	initialGapMeters: 1,
	playbackMs: 4000
};
export const orbitModel = { earthRadiusMeters: 6_371_000, altitudeMeters: 400_000 };
export function fallingRoom(progress: number) {
	const time = Math.max(0, Math.min(1, progress)) * fallModel.durationSeconds;
	const distance = 0.5 * fallModel.gravity * time ** 2;
	return {
		time,
		distance,
		fixedBallBottom: Math.min(distance, fallModel.initialGapMeters),
		fallingBallBottom: distance,
		fallingFloor: fallModel.initialGapMeters + distance
	};
}
export function stationDirections(turn: number) {
	const angle = turn * 2 * Math.PI - Math.PI / 2;
	const x = Math.cos(angle),
		y = Math.sin(angle);
	return { x, y, gravityX: -x, gravityY: -y, travelX: -y, travelY: x };
}
