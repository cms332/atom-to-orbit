import { expect, it } from 'vitest';
import { cupSideCm, meltingIce } from './melting-ice';

it.each([0, 25, 50, 75, 100])('balances mass, volumes and height at %i percent', (percent) => {
	const state = meltingIce(percent);
	expect(state.liquidMl).toBe(412 + percent);
	expect(state.submergedMl).toBe(100 - percent);
	expect(state.remainingG + state.liquidMl).toBe(512);
	expect(state.submergedMl + state.meltwaterMl).toBe(100);
	expect(state.heightCm).toBe(8);
	expect(state.edgeCm ** 3).toBeCloseTo(state.remainingG / 0.917, 10);
	expect(state.bottomCm).toBeGreaterThan(0);
	expect(state.edgeCm).toBeLessThan(cupSideCm);
	expect((state.heightCm - state.bottomCm) * state.edgeCm ** 2).toBeCloseTo(state.submergedMl, 10);
	if (percent === 100) {
		expect(state.edgeCm).toBe(0);
		expect(state.topCm).toBe(state.heightCm);
	} else {
		expect(state.topCm).toBeGreaterThan(state.heightCm);
	}
});

it('distinguishes the full ice volume from the submerged volume', () => {
	const initial = meltingIce(0);
	expect(initial.iceMl).toBeCloseTo(109.05, 2);
	expect(initial.edgeCm).toBeCloseTo(4.78, 2);
	expect(initial.bottomCm).toBeCloseTo(3.62, 2);
	expect(initial.topCm - initial.heightCm).toBeCloseTo(0.4, 2);
});
