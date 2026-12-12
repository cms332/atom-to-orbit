import { EARTH_MOON_METERS } from './science';

export const roadKm = EARTH_MOON_METERS / 1000;
export const hoursPerScreenSecond = 24 * 10;
export const presetSpeeds = [50, 100, 200] as const;

export function journey(speedKmh: number, hours: number) {
	const totalHours = roadKm / speedKmh;
	const elapsed = Math.max(0, Math.min(hours, totalHours));
	const arrived = elapsed === totalHours;
	const km = arrived ? roadKm : elapsed * speedKmh;
	return { totalHours, elapsed, arrived, km, fraction: km / roadKm };
}

// A whole-minute readout for trip totals. Label rounded values for the
// intermediate speed settings whose journey lasts a fraction of a minute.
export function tripTime(hours: number) {
	const minutes = Math.round(hours * 60);
	const parts = [
		[Math.floor(minutes / 1440), '일'],
		[Math.floor(minutes / 60) % 24, '시간'],
		[minutes % 60, '분']
	];
	const time = parts
		.filter(([value]) => value)
		.map(([value, unit]) => String(value) + unit)
		.join(' ');
	return (Math.abs(hours * 60 - minutes) > 1e-7 ? '약 ' : '') + (time || '0시간');
}
