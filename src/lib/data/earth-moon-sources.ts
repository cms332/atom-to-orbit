import type { ScienceSource } from './science';

export const lightSpeed = {
	metersPerSecond: 299_792_458,
	sourceId: 'moon-light-speed',
	definition: 'Speed of light in vacuum; exact SI value'
} as const;

export const earthMoonSources: ScienceSource[] = [
	{
		id: 'moon-ld',
		label: 'NASA/JPL CNEOS · Lunar Distance',
		url: 'https://cneos.jpl.nasa.gov/glossary/LD.html',
		accessedAt: '2026-12-12',
		basis: '달 거리 단위인 1LD를 384,400km로 정한 근거예요.'
	},
	{
		id: 'moon-space-place',
		label: 'NASA Space Place · How Far Away Is the Moon?',
		url: 'https://spaceplace.nasa.gov/moon-distance/en/',
		accessedAt: '2026-10-23',
		basis:
			'어린이를 위한 평균 거리 384,400km, 지구 약 30개 길이, 농구공과 테니스공을 이용한 모형 활동. 달의 궤도는 완전한 원이 아니므로 거리가 변합니다.'
	},
	{
		id: 'moon-jpl-model',
		label: 'NASA/JPL · Modeling the Earth-Moon System',
		url: 'https://www.jpl.nasa.gov/edu/resources/lesson-plan/modeling-the-earth-moon-system/',
		accessedAt: '2026-10-23',
		basis:
			'공으로 지구·달의 크기와 거리를 같은 비율로 줄이고, 같은 거리를 자동차로 간다면 몇 달이 걸릴지 생각해 보는 수업이에요.'
	},
	{
		id: 'moon-webb-light',
		label: 'NASA · How Does Webb See Back in Time?',
		url: 'https://science.nasa.gov/mission/webb/science-overview/science-explainers/how-does-webb-see-back-in-time/',
		accessedAt: '2026-10-23',
		basis:
			'빛은 초당 약 30만km를 이동하며 달빛이 지구에 도착하는 데 약 1.3초가 걸립니다. 이 글은 같은 대표 거리와 빛의 진공 속도로 이동 시간을 계산합니다. 태양에서 달까지의 시간은 이 값에 포함하지 않습니다.'
	},
	{
		id: 'moon-light-speed',
		label: 'NIST · 2022 CODATA, 빛의 진공 속도',
		url: 'https://physics.nist.gov/cuu/Constants/Table/allascii.txt',
		accessedAt: '2026-10-23',
		basis: '빛의 진공 속도 c = 299,792,458m/s는 SI 정의에 따른 정확한 값입니다.'
	}
];
