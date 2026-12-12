import { describe, expect, it } from 'vitest';
import { journey, hoursPerScreenSecond, roadKm, tripTime } from './moon-drive';

describe('driving the mean Earth–Moon distance', () => {
	it.each([
		[50, '320일 8시간'],
		[100, '160일 4시간'],
		[150, '106일 18시간 40분'],
		[200, '80일 2시간']
	] as const)('uses the unrounded travel time at %i km/h', (speed, label) => {
		const trip = journey(speed, Infinity);
		expect(trip.km).toBe(384400);
		expect(trip.fraction).toBe(1);
		expect(trip.arrived).toBe(true);
		expect(tripTime(trip.elapsed)).toBe(label);
	});
	it('draws full-scale positions and stops exactly at the end for every selectable speed', () => {
		for (let speed = 50; speed <= 200; speed += 10) {
			const { totalHours } = journey(speed, 0);
			expect(journey(speed, -1).km).toBe(0);
			expect(journey(speed, totalHours / 2).fraction).toBeCloseTo(0.5, 12);
			expect(journey(speed, totalHours - 0.01).arrived).toBe(false);
			expect(journey(speed, totalHours + 10).elapsed).toBe(totalHours);
		}
		expect(journey(100, 24).km).toBe(2400);
		expect(journey(100, 24 * 30).km).toBe(72000);
		expect(roadKm - journey(100, 24 * 160).km).toBe(400);
		expect(journey(100, 24 * 160).arrived).toBe(false);
		expect(journey(100, 24 * 160 + 4).arrived).toBe(true);
	});
	it('advances ten days per screen second regardless of speed', () => {
		expect(hoursPerScreenSecond).toBe(240);
		expect(journey(200, hoursPerScreenSecond).km).toBe(2 * journey(100, hoursPerScreenSecond).km);
		expect(journey(200, 0).totalHours / hoursPerScreenSecond).toBeCloseTo(8.00833, 4);
	});
});
