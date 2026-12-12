import { describe, expect, it } from 'vitest';
import {
	firstTrack,
	gravity,
	jouleScale,
	mass,
	rail,
	resistanceRatio,
	runCoaster,
	speedScale,
	type CoasterPoint
} from './coaster';

const rough = { ...firstTrack, friction: true };

function reading(p: CoasterPoint, expected: number[]) {
	const values = [p.y, p.speed, p.potential, p.kinetic, p.heat];
	values.forEach((v, i) => expect(v).toBeCloseTo(expected[i], 2));
}

describe('roller coaster', () => {
	it('rolls from rest, reaches its greatest speed at the floor and keeps moving beyond the crest', () => {
		const run = runCoaster(firstTrack);
		reading(run.first, [4, 0, 39.24, 0, 0]);
		reading(run.floor, [0, 8.86, 0, 39.24, 0]);
		reading(run.hill, [3, 4.43, 29.43, 9.81, 0]);
		expect(run.at(run.floor.time)).toEqual(run.floor);
		expect(run.at(run.hill.time)).toEqual(run.hill);
		expect(run.at(0.5).speed).toBeLessThan(run.at(1).speed);
		expect(run.at(1.8).speed).toBeGreaterThan(run.at(2.1).speed);
		expect(run.passed).toBe(true);
		expect(run.end.x).toBe(11);
		expect(run.end.speed).toBeGreaterThan(0);
		expect(run.at(50)).toEqual(run.end);
	});

	it('stops at the first turning point even if a later portion would be downhill', () => {
		const run = runCoaster({ ...firstTrack, hill: 4.5 });
		expect(run.passed).toBe(false);
		expect(run.end.x).toBeLessThan(10);
		expect(run.hill).toBe(run.end);
		reading(run.hill, [4, 0, 39.24, 0, 0]);
	});

	it('shows an equal summit as a limit, never pushing a stationary car over it', () => {
		const run = runCoaster({ ...firstTrack, hill: 4 });
		expect(run.limit).toBe(true);
		expect(run.passed).toBe(false);
		expect(run.at(run.duration - 0.001).x).toBeLessThan(10);
		expect(run.end.time).toBe(Infinity);
		expect(run.end.x).toBe(10);
		expect(run.end.speed).toBe(0);
	});

	it('uses arc length for dissipated energy and stops below the top', () => {
		const run = runCoaster(rough);
		reading(run.floor, [0, 8.09, 0, 32.7, 6.54]);
		reading(run.end, [2.82, 0, 27.63, 0, 11.61]);
		expect(run.passed).toBe(false);
		expect(run.floor.distance).toBeGreaterThan(Math.hypot(4, 5));
		expect(run.end.heat).toBeCloseTo(gravity * mass * resistanceRatio * run.end.distance, 8);
		// Just before the floor, the downslope component of gravity drops
		// below the resistance. Locate the peak without assuming a time.
		const peak = Array.from({ length: 101 }, (_, i) => run.at((run.floor.time * i) / 100)).reduce(
			(a, b) => (a.speed > b.speed ? a : b)
		);
		expect(peak.x).toBeLessThan(5);
		expect(peak.speed).toBeGreaterThan(run.floor.speed);
	});

	it('keeps the successful 5m crest different from the end of the recording', () => {
		const run = runCoaster({ ...rough, start: 5 });
		reading(run.hill, [3, 3.61, 29.43, 6.53, 13.09]);
		expect(run.hill.x).toBe(10);
		expect(run.passed).toBe(true);
		expect(run.end.x).toBeGreaterThan(run.hill.x);
		expect(run.first.potential).toBeCloseTo(49.05, 6);
	});

	it('does not revoke a crossing if the first stop is just beyond the crest', () => {
		const run = runCoaster({ ...rough, start: 4.285 });
		expect(run.hill.speed).toBeGreaterThan(0);
		expect(run.passed).toBe(true);
		expect(run.end.x).toBeGreaterThan(10);
		expect(run.end.x).toBeLessThan(11);
		expect(run.end.speed).toBe(0);
	});

	it('uses one continuous track with the expected slopes', () => {
		for (const x of [0.5, 3, 5, 6, 8.6, 10, 10.4]) {
			const slope = (rail(firstTrack, x + 0.00001).y - rail(firstTrack, x - 0.00001).y) / 0.00002;
			expect(rail(firstTrack, x).slope).toBeCloseTo(slope, 4);
		}
	});

	it('conserves energy at every setting, including between track samples', () => {
		const tracks = [
			...Array.from({ length: 46 }, (_, i) => ({ ...firstTrack, hill: (10 + i) / 10 })),
			...Array.from({ length: 41 }, (_, i) => ({ ...rough, start: (20 + i) / 10 }))
		];
		for (const track of tracks) {
			const run = runCoaster(track);
			let previous = run.first;
			for (let i = 1; i <= 40; i++) {
				const p = run.at(run.duration * (i / 40));
				expect(p.x).toBeGreaterThan(previous.x);
				expect(p.speed).toBeLessThan(speedScale);
				expect(p.heat).toBeGreaterThanOrEqual(previous.heat);
				expect(p.kinetic).toBeCloseTo(0.5 * mass * p.speed ** 2, 8);
				const energy = p.potential + p.kinetic + p.heat;
				expect(energy).toBeLessThan(jouleScale);
				expect(energy).toBeCloseTo(mass * gravity * track.start, 8);
				previous = p;
			}
		}
	});
});
