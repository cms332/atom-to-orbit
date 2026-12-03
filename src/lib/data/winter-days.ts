import type { ScienceSource } from './science';

export const winterDaySources: ScienceSource[] = [
	{
		id: 'winter-seasons',
		label: 'NASA Space Place · What Causes the Seasons?',
		url: 'https://spaceplace.nasa.gov/seasons/en/',
		accessedAt: '2026-12-01',
		basis: '기울어진 자전축과 계절, 두 반구의 반대 계절, 햇빛이 땅에 닿는 방향.'
	},
	{
		id: 'winter-axis',
		label: 'USNO · The Seasons and the Earth’s Orbit',
		url: 'https://aa.usno.navy.mil/faq/seasons_orbit',
		accessedAt: '2026-12-01',
		basis: '궤도면에 수직인 방향에서 약 23.4° 기울어진 자전축. 공전 중 거의 일정한 축의 방향.'
	},
	{
		id: 'winter-daylight',
		label: 'USNO · Sunrise and Sunset Times Near the Solstices',
		url: 'https://aa.usno.navy.mil/faq/rs_solstices',
		accessedAt: '2026-12-01',
		basis:
			'위도·태양 적위로 계산하는 낮 길이, 태양시와 시계 시각의 차이, 동지와 가장 이른 일몰의 구별.'
	},
	{
		id: 'winter-equinox',
		label: 'USNO · Length of Day and Night at the Equinoxes',
		url: 'https://aa.usno.navy.mil/faq/equinoxes',
		accessedAt: '2026-12-01',
		basis:
			'태양 원반의 크기와 대기 굴절 때문에 실제 춘분·추분의 낮은 단순 모형의 12시간보다 길어짐.'
	}
];

// Educational geometry, not observed sunrise/sunset times for a particular city.
// Angles are degrees; durations and offsets are hours.
export const daylightModel = { latitudeDegrees: 37.5, tiltDegrees: 23.44 } as const;

// Look down on the orbital plane at 30° while keeping sunlight horizontal on screen.
const radians = Math.PI / 180;
const tilt = daylightModel.tiltDegrees * radians;
const latitude = daylightModel.latitudeDegrees * radians;
const viewElevation = 30 * radians;
export const projectedNorth = {
	x: Math.sin(tilt),
	y: -Math.cos(tilt) * Math.cos(viewElevation)
};

/** Orthographic screen coordinates on a unit globe. Summer sunlight comes from +x. */
export function latitudePosition(summer: boolean, noonOffset: number) {
	const hourAngle = (noonOffset * Math.PI) / 12;
	const equatorialRadius = (summer ? 1 : -1) * Math.cos(latitude);
	const alongNoon = equatorialRadius * Math.cos(hourAngle);
	const depth = -equatorialRadius * Math.sin(hourAngle);
	return {
		x: Math.sin(latitude) * projectedNorth.x + alongNoon * Math.cos(tilt),
		y:
			Math.sin(latitude) * projectedNorth.y +
			alongNoon * Math.sin(tilt) * Math.cos(viewElevation) +
			depth * Math.sin(viewElevation)
	};
}

/** Time with the Sun's centre above a flat horizon; no refraction or solar radius. */
export function daylightHours(latitudeDegrees: number, declinationDegrees: number): number {
	if (
		!Number.isFinite(latitudeDegrees) ||
		!Number.isFinite(declinationDegrees) ||
		Math.abs(latitudeDegrees) >= 90 ||
		Math.abs(declinationDegrees) >= 90
	) {
		throw new RangeError('Angles must be finite and between -90 and 90 degrees');
	}
	const cosine = -Math.tan(latitudeDegrees * radians) * Math.tan(declinationDegrees * radians);
	if (cosine < -1 || cosine > 1) {
		throw new RangeError('This model requires a daily sunrise and sunset');
	}
	return (24 / Math.PI) * Math.acos(cosine);
}

function hoursAndMinutes(hours: number): string {
	const totalMinutes = Math.round(Math.abs(hours) * 60);
	const wholeHours = Math.floor(totalMinutes / 60);
	const minutes = totalMinutes % 60;
	return [wholeHours ? `${wholeHours}시간` : '', minutes ? `${minutes}분` : '']
		.filter(Boolean)
		.join(' ');
}

export const daylightSeasons = (
	[
		{
			id: 'summer',
			label: '여름',
			detail: '하지 무렵',
			declinationDegrees: daylightModel.tiltDegrees
		},
		{ id: 'equinox', label: '봄·가을', detail: '춘분·추분 무렵', declinationDegrees: 0 },
		{
			id: 'winter',
			label: '겨울',
			detail: '동지 무렵',
			declinationDegrees: -daylightModel.tiltDegrees
		}
	] as const
).map((season) => {
	const duration = daylightHours(daylightModel.latitudeDegrees, season.declinationDegrees);
	return {
		...season,
		daylightHours: duration,
		sunriseFraction: (12 - duration / 2) / 24,
		sunsetFraction: (12 + duration / 2) / 24,
		daylightLabel: `${season.id === 'equinox' ? '' : '약 '}${hoursAndMinutes(duration)}`
	};
});

export function daylightPhase(
	durationHours: number,
	noonOffsetHours: number
): 'before-sunrise' | 'day' | 'after-sunset' {
	if (noonOffsetHours <= -durationHours / 2) return 'before-sunrise';
	if (noonOffsetHours >= durationHours / 2) return 'after-sunset';
	return 'day';
}

/** Rounded only for the readable slider label, never for geometry or day/night state. */
export function formatNoonOffset(hours: number): string {
	if (Math.round(Math.abs(hours) * 60) === 0) return '한낮';
	return hours < 0
		? `한낮보다 ${hoursAndMinutes(hours)} 전`
		: `한낮에서 ${hoursAndMinutes(hours)} 뒤`;
}
