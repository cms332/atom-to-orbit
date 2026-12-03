import { expect, it } from 'vitest';
import { cupSideCm, meltingIce } from './melting-ice';

it('balances the volumes and floating cube at every slider position', () => {
	for (let percent = 0; percent <= 100; percent++) {
		const state = meltingIce(percent);
		const depth = state.heightCm - state.bottomCm;
		const displacedMl = depth * state.edgeCm ** 2;
		expect(state.liquidMl).toBeCloseTo(412 + percent, 10);
		expect(state.submergedMl).toBeCloseTo(100 - percent, 10);
		expect(state.remainingG + state.liquidMl).toBeCloseTo(512, 10);
		expect(state.submergedMl + state.meltwaterMl).toBeCloseTo(100, 10);
		expect(displacedMl).toBeCloseTo(state.submergedMl, 10);
		expect(state.heightCm).toBeCloseTo((state.liquidMl + displacedMl) / cupSideCm ** 2, 10);
		expect(state.heightCm).toBeCloseTo(8, 10);
		expect(state.edgeCm ** 3).toBeCloseTo(state.remainingG / 0.917, 10);
		expect(state.bottomCm).toBeGreaterThan(0);
		expect(state.edgeCm).toBeLessThan(cupSideCm);
		if (percent === 100) {
			expect(state.edgeCm).toBe(0);
			expect(state.topCm).toBe(state.heightCm);
		} else {
			expect(state.topCm).toBeGreaterThan(state.heightCm);
			expect(depth / state.edgeCm).toBeCloseTo(0.917, 10);
		}
	}
});

it('distinguishes the full ice volume from the submerged volume', () => {
	const initial = meltingIce(0);
	expect(initial.iceMl).toBeCloseTo(109.05, 2);
	expect(initial.edgeCm).toBeCloseTo(4.78, 2);
	expect(initial.bottomCm).toBeCloseTo(3.62, 2);
	expect(initial.topCm - initial.heightCm).toBeCloseTo(0.4, 2);
});
