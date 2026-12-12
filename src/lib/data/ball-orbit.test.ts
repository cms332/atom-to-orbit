import { describe, it, expect } from 'vitest';
import {
	earthKm,
	earthGM,
	launchRadius,
	circularSpeed,
	ballFlight,
	flightFrame
} from './ball-orbit';

describe('a horizontal start 400 km above a spherical Earth', () => {
	it.each([
		[0, 300.326],
		[3, 326.602],
		[7.5, 1661.091]
	])('stops at first surface contact for %s km/s', (v, seconds) => {
		const f = ballFlight(v);
		expect(f.end).toBe('surface');
		expect(f.duration).toBeCloseTo(seconds, 2);
		const radii = f.samples.map((p) => Math.hypot(p.x, p.y));
		expect(radii.at(-1)).toBeCloseTo(earthKm, 7);
		expect(Math.min(...radii)).toBeGreaterThan(earthKm - 1e-8);
		if (v === 0) expect(f.samples.every((p) => p.x === 0)).toBe(true);
	});
	it('distinguishes tangency from a close miss and a rounded circular speed', () => {
		const tangent = Math.sqrt((earthGM * 2 * earthKm) / (launchRadius * (earthKm + launchRadius)));
		expect(ballFlight(tangent).end).toBe('surface');
		expect(ballFlight(tangent + 1e-7).end).toBe('lap');
		expect(ballFlight(7.67).kind).toBe('ellipse');
		expect(ballFlight(circularSpeed).kind).toBe('circle');
	});
	it.each([
		[7.6, 149.657],
		[circularSpeed, 400],
		[9, 8557.899]
	])('finds the other end of the orbit for %s km/s', (v, oppositeHeight) => {
		const f = ballFlight(v),
			p = flightFrame(f, 0.5).point;
		expect(Math.hypot(p.x, p.y) - earthKm).toBeCloseTo(oppositeHeight, 2);
		expect(f.end).toBe('lap');
		expect(f.samples.at(-1)).toEqual(f.samples[0]);
		if (v === circularSpeed) {
			expect(f.duration / 60).toBeCloseTo(92.414, 2);
			expect(f.samples.every((p) => Math.abs(Math.hypot(p.x, p.y) - launchRadius) < 1e-6)).toBe(
				true
			);
			for (const at of [0, 0.19, 0.5, 0.82, 1]) {
				expect(flightFrame(f, at).speedKmS).toBeCloseTo(circularSpeed, 9);
			}
		}
		if (v === 9) {
			expect(f.duration / 60).toBeCloseTo(187.457, 2);
			expect(flightFrame(f, 0.5).speedKmS).toBeCloseTo(4.08195, 4);
		}
	});
	it.each([
		[10.85, 'ellipse'],
		[Math.SQRT2 * circularSpeed, 'open'],
		[11, 'open'],
		[12, 'open']
	] as const)('caps time without changing orbit type at %s km/s', (v, kind) => {
		const f = ballFlight(v);
		expect(f.kind).toBe(kind);
		expect(f.end).toBe('limit');
		expect(f.duration).toBe(21600);
		const p = flightFrame(f, 0.527).point,
			r = Math.hypot(p.x, p.y);
		expect((p.vx * p.vx + p.vy * p.vy) / 2 - earthGM / r).toBeCloseTo(
			(v * v) / 2 - earthGM / launchRadius,
			8
		);
	});
});
