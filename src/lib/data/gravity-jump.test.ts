import { expect, it } from 'vitest';
import { jumpAt, jumpTrajectories } from './gravity-jump';

it.each([
	[10, [0.1, 0.6, 0.26], [0.29, 1.73, 0.75]],
	[30, [0.3, 1.81, 0.79], [0.49, 2.99, 1.31]],
	[50, [0.5, 3.02, 1.32], [0.64, 3.86, 1.69]],
	[60, [0.6, 3.63, 1.58], [0.7, 4.23, 1.85]]
] as const)('matches the height and time benchmarks for %i cm', (cm, heights, times) => {
	const paths = jumpTrajectories(cm);
	expect(new Set(paths.map((p) => p.launchSpeed)).size).toBe(1);
	for (const [i, p] of paths.entries()) {
		expect(p.peakMeters).toBeCloseTo(heights[i], 2);
		expect(p.flightSeconds).toBeCloseTo(times[i], 2);
		expect(jumpAt(p, 0).meters).toBe(0);
		expect(jumpAt(p, p.peakTime).meters).toBeCloseTo(p.peakMeters, 10);
		expect(jumpAt(p, p.peakTime - 0.01).meters).toBeLessThan(p.peakMeters);
		expect(jumpAt(p, p.peakTime + 0.01).meters).toBeLessThan(p.peakMeters);
		expect(jumpAt(p, p.flightSeconds - 0.00001).meters).toBeGreaterThan(0);
		expect(jumpAt(p, p.flightSeconds)).toEqual({ meters: 0, phase: '착지 완료' });
		expect(jumpAt(p, 5).meters).toBe(0);
	}
	expect(paths[1].peakMeters / paths[0].peakMeters).toBeCloseTo(9.8 / 1.62, 10);
	expect(paths[1].flightSeconds / paths[0].flightSeconds).toBeCloseTo(9.8 / 1.62, 10);
});
it('shows the reference scene 1.2 seconds after launch', () => {
	expect(jumpTrajectories(30).map((p) => jumpAt(p, 1.2).phase)).toEqual([
		'착지 완료',
		'올라가는 중',
		'내려오는 중'
	]);
});
