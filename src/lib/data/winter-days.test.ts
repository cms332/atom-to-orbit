import { describe, expect, it } from 'vitest';
import {
	daylightHours,
	daylightModel,
	daylightPhase,
	daylightSeasons,
	formatNoonOffset,
	latitudePosition
} from './winter-days';

describe('seasonal daylight at 37.5 degrees north', () => {
	it('matches the geometric reference durations and keeps rounded labels separate', () => {
		const [summer, equinox, winter] = daylightSeasons;
		expect(summer.daylightHours).toBeCloseTo(14.590936, 6);
		expect(equinox.daylightHours).toBe(12);
		expect(winter.daylightHours).toBeCloseTo(9.409064, 6);
		expect(daylightSeasons.map((season) => season.daylightLabel)).toEqual([
			'약 14시간 35분',
			'12시간',
			'약 9시간 25분'
		]);
		expect(summer.daylightHours + winter.daylightHours).toBeCloseTo(24, 12);
	});

	it('uses the same 24-hour bar with noon at the midpoint in every season', () => {
		for (const season of daylightSeasons) {
			expect(season.sunriseFraction).toBeGreaterThan(0);
			expect(season.sunriseFraction).toBeLessThan(0.5);
			expect(season.sunsetFraction).toBeGreaterThan(0.5);
			expect(season.sunsetFraction).toBeLessThan(1);
			expect(season.sunriseFraction + season.sunsetFraction).toBeCloseTo(1, 12);
			expect((season.sunsetFraction - season.sunriseFraction) * 24).toBeCloseTo(
				season.daylightHours,
				12
			);
		}
		expect(daylightSeasons[0].sunriseFraction).toBeLessThan(daylightSeasons[2].sunriseFraction);
		expect(daylightSeasons[0].sunsetFraction).toBeGreaterThan(daylightSeasons[2].sunsetFraction);
	});

	it('projects the latitude circle onto the sunlit half for exactly the hours marked as day', () => {
		for (const season of daylightSeasons.filter((season) => season.id !== 'equinox')) {
			const summer = season.id === 'summer';
			const sunset = season.daylightHours / 2;
			for (const crossing of [-sunset, sunset]) {
				expect(latitudePosition(summer, crossing).x).toBeCloseTo(0, 12);
			}
			for (let offset = -12; offset <= 12; offset += 0.25) {
				const { x, y } = latitudePosition(summer, offset);
				expect(Math.hypot(x, y)).toBeLessThanOrEqual(1);
				expect((summer ? x : -x) > 0).toBe(daylightPhase(season.daylightHours, offset) === 'day');
			}
			expect(latitudePosition(summer, -12).y).toBeCloseTo(latitudePosition(summer, 12).y, 12);
			expect(latitudePosition(summer, -6).y).not.toBeCloseTo(latitudePosition(summer, 6).y);
		}
	});

	it('shows only winter after sunset five hours after noon', () => {
		expect(daylightSeasons.map((season) => daylightPhase(season.daylightHours, 5))).toEqual([
			'day',
			'day',
			'after-sunset'
		]);
		expect(daylightSeasons.map((season) => daylightPhase(season.daylightHours, -5))).toEqual([
			'day',
			'day',
			'before-sunrise'
		]);
		for (const season of daylightSeasons) {
			expect(daylightPhase(season.daylightHours, 0)).toBe('day');
			expect(daylightPhase(season.daylightHours, -12)).toBe('before-sunrise');
			expect(daylightPhase(season.daylightHours, 12)).toBe('after-sunset');
		}
	});

	it('changes state at the unrounded horizon crossing, not the displayed minute', () => {
		const winterHours = daylightSeasons[2].daylightHours;
		// 4.706 h is after the true sunset but before half of the displayed 9 h 25 m.
		expect(daylightPhase(winterHours, 4.706)).toBe('after-sunset');
		expect(daylightPhase(winterHours, winterHours / 2 - 1e-6)).toBe('day');
		expect(daylightPhase(winterHours, winterHours / 2)).toBe('after-sunset');
		expect(daylightPhase(winterHours, -winterHours / 2)).toBe('before-sunrise');
		expect(daylightPhase(winterHours, -winterHours / 2 + 1e-6)).toBe('day');
	});

	it('reverses solstice durations across hemispheres and gives twelve hours at the equator', () => {
		expect(daylightHours(-daylightModel.latitudeDegrees, daylightModel.tiltDegrees)).toBeCloseTo(
			daylightSeasons[2].daylightHours,
			12
		);
		for (const declination of [-23.44, 0, 23.44]) {
			expect(daylightHours(0, declination)).toBe(12);
		}
	});

	it('describes the slider relative to noon, including quarter-hour steps', () => {
		expect(formatNoonOffset(0)).toBe('한낮');
		expect(formatNoonOffset(-3)).toBe('한낮보다 3시간 전');
		expect(formatNoonOffset(5)).toBe('한낮에서 5시간 뒤');
		expect(formatNoonOffset(-0.25)).toBe('한낮보다 15분 전');
		expect(formatNoonOffset(5.25)).toBe('한낮에서 5시간 15분 뒤');
	});
});
