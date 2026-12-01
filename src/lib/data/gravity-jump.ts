import type { ScienceSource } from './science';
import { fallModel } from './free-fall';

export const jumpWorlds = [
	{ id: 'earth', name: '지구', gravity: fallModel.gravity },
	{ id: 'moon', name: '달', gravity: 1.62 },
	{ id: 'mars', name: '화성', gravity: 3.71 }
] as const;

export function jumpTrajectories(earthHeightCm: number) {
	const launchSpeed = Math.sqrt((2 * fallModel.gravity * earthHeightCm) / 100);
	return jumpWorlds.map((world) => ({
		...world,
		launchSpeed,
		peakMeters: launchSpeed ** 2 / (2 * world.gravity),
		peakTime: launchSpeed / world.gravity,
		flightSeconds: (2 * launchSpeed) / world.gravity
	}));
}

export type JumpTrajectory = ReturnType<typeof jumpTrajectories>[number];

export function jumpAt(jump: JumpTrajectory, seconds: number) {
	if (seconds <= 0) return { meters: 0, phase: '점프 준비' };
	if (seconds >= jump.flightSeconds) return { meters: 0, phase: '착지 완료' };
	return {
		meters: jump.launchSpeed * seconds - (jump.gravity * seconds ** 2) / 2,
		phase:
			seconds < jump.peakTime ? '올라가는 중' : seconds === jump.peakTime ? '최고점' : '내려오는 중'
	};
}

export const jumpSources: ScienceSource[] = [
	{
		id: 'jump-moon',
		label: 'NASA Glenn · Moon',
		url: 'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/moon/',
		basis: '달 표면의 평균 중력가속도는 1.62m/s², 지구의 약 6분의 1이에요.'
	},
	{
		id: 'jump-mars',
		label: 'ESA · Meet Mars',
		url: 'https://www.esa.int/articles/meet-mars',
		basis: '화성의 표면 중력가속도 3.711m/s²를 3.71m/s²로 반올림했어요.'
	},
	{
		id: 'jump-physics',
		label: 'OpenStax · Free Fall',
		url: 'https://openstax.org/books/university-physics-volume-1/pages/3-5-free-fall',
		basis: '위로 던진 물체의 속도와 높이를 일정한 중력가속도로 계산하는 방법이에요.'
	},
	{
		id: 'jump-apollo',
		label: 'NASA Video · John Young’s Lunar Salute on Apollo 16',
		url: 'https://www.youtube.com/watch?v=g5aPoRtF2vw',
		basis: '1972년 아폴로 16호의 존 영이 달 표면에서 뛰어올라 경례하는 영상이에요.'
	}
].map((source) => ({ ...source, accessedAt: '2026-12-02' }));
