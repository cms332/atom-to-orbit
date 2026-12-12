import { jumpAt, jumpTrajectories } from './gravity-jump';
import type { ScienceSource } from './science';

// The Earth trajectory uses g = 9.8 m/s², shared with the Moon jump article.
export const [trainJump] = jumpTrajectories(30);
export const trainSpeedsKmh = [0, 18, 36] as const;

export function trainJumpAt(speedKmh: number, seconds: number) {
	const time = Math.max(0, Math.min(seconds, trainJump.flightSeconds));
	const horizontalSpeedMS = speedKmh / 3.6;
	const trainMeters = horizontalSpeedMS * time;
	// No horizontal push at takeoff or during flight: the jumper shares the train's speed.
	const groundMeters = trainMeters;
	const vertical = jumpAt(trainJump, time);
	return {
		time,
		horizontalSpeedMS,
		trainMeters,
		groundMeters,
		cabinMeters: groundMeters - trainMeters,
		heightMeters: vertical.meters,
		phase: vertical.phase
	};
}

export const trainSources: ScienceSource[] = [
	{
		id: 'train-jump',
		label: '일리노이대학교 Physics Van · Jumping on a Train',
		url: 'https://van.physics.illinois.edu/ask/listing/19719',
		basis: '같은 빠르기로 달리는 기차 안에서 점프할 때와 기차 속도가 변할 때를 비교해요.'
	},
	{
		id: 'train-views',
		label: '일리노이대학교 · Two Dimensional Kinematics',
		url: 'https://courses.physics.illinois.edu/phys211/su2012/Text/ch02.pdf',
		basis: '기차에서 본 공의 길과 땅에서 본 공의 길을 비교해요.'
	},
	{
		id: 'train-inertia',
		label: 'NASA Glenn · Newton’s Laws of Motion',
		url: 'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/newtons-laws-of-motion/',
		basis: '물체에 작용하는 힘과 운동 상태의 관계를 설명해요.'
	},
	{
		id: 'train-height',
		label: 'OpenStax · Projectile Motion',
		url: 'https://openstax.org/books/physics/pages/5-3-projectile-motion',
		basis: '앞으로 가는 운동과 중력에 따른 위아래 운동을 각각 계산해요.'
	},
	{
		id: 'train-relative',
		label: 'OpenStax · Relative Motion',
		url: 'https://openstax.org/books/university-physics-volume-1/pages/4-5-relative-motion-in-one-and-two-dimensions',
		basis: '함께 움직이는 관찰자와 땅에 서 있는 관찰자가 읽는 위치와 속도를 연결해요.'
	}
].map((source) => ({ ...source, accessedAt: '2026-12-03' }));
