import { describe, expect, it } from 'vitest';
import {
	diveForces,
	floorDepth,
	initialDive,
	stepDive,
	subModel,
	type DiveState
} from './submarine';

function advance(start: DiveState, target: number, seconds: number) {
	let state = start;
	for (let i = 0; i < Math.round(seconds / subModel.stepS); i++) state = stepDive(state, target);
	return state;
}

describe('freshwater model submarine', () => {
	it('reproduces the submerged force table and holds neutral at different depths', () => {
		for (const [index, liters] of [0, 5, 10, 15, 20].entries()) {
			const force = diveForces({ ...initialDive, waterL: liters });
			expect(force.massKg).toBe(90 + liters);
			expect(force.weightN).toBeCloseTo([882, 931, 980, 1029, 1078][index], 9);
			expect(force.buoyancyN).toBeCloseTo(980, 9);
		}
		for (const depthM of [0.7, 1.5, 2.9]) {
			expect(advance({ ...initialDive, depthM }, 10, 20).depthM).toBeCloseTo(depthM, 10);
		}
	});
	it('retains inertia when returning to neutral and when the two main forces reverse', () => {
		const sinking = advance(initialDive, 20, 2);
		expect(sinking.waterL).toBeCloseTo(12, 9);
		expect(sinking.velocityMS).toBeGreaterThan(0);
		const level = advance(sinking, 10, 2);
		expect(level.waterL).toBeCloseTo(10, 9);
		expect(level.velocityMS).toBeGreaterThan(0);
		const reversing = advance(level, 0, 0.1);
		expect(diveForces(reversing).buoyancyN).toBeGreaterThan(diveForces(reversing).weightN);
		expect(reversing.velocityMS).toBeGreaterThan(0);
		expect(advance(level, 10, 3).velocityMS).toBeLessThan(level.velocityMS);
	});
	it('dilutes momentum on intake only, then applies the external forces', () => {
		const start = { ...initialDive, velocityMS: 0.25 };
		for (const target of [0, 20]) {
			const next = stepDive(start, target);
			const f = diveForces(next);
			const v = target === 20 ? (start.velocityMS * 100) / f.massKg : start.velocityMS;
			expect(next.velocityMS).toBeCloseTo(
				v + ((f.weightN - 980 - subModel.dragKgPerS * v) / f.massKg) * subModel.stepS,
				12
			);
		}
	});
	it('rests against the floor, releases and settles partly above the surface', () => {
		const bottom = advance(initialDive, 20, 20);
		expect(bottom).toEqual({ waterL: 20, depthM: floorDepth, velocityMS: 0 });
		expect(advance(bottom, 0, 9).depthM).toBe(floorDepth);
		expect(advance(bottom, 0, 12).depthM).toBeLessThan(floorDepth);
		const surface = advance(bottom, 0, 80);
		expect(surface.depthM).toBeCloseTo(0.1521, 4);
		expect(surface.velocityMS).toBeCloseTo(0, 8);
		const f = diveForces(surface);
		expect(f.volumeM3).toBeCloseTo(0.09, 8);
		expect(f.buoyancyN).toBeCloseTo(882, 6);
		for (const [depthM, volume] of [
			[-0.3, 0],
			[0, 0.05],
			[0.3, 0.1]
		]) {
			expect(diveForces({ ...initialDive, depthM }).volumeM3).toBeCloseTo(volume, 12);
		}
	});
});
