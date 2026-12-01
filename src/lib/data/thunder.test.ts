import { expect, it } from 'vitest';
import { arrivalTimes } from './thunder';
it('uses SI travel times for both signals and rounds only the displayed delay', () => {
	for (const [km, label] of [
		[0.5, '1.5'],
		[1, '2.9'],
		[2, '5.8'],
		[3, '8.7'],
		[5, '14.6']
	] as const) {
		const times = arrivalTimes(km);
		expect(times.light).toBeCloseTo(km * 0.000003335640952, 12);
		expect(times.sound * 343).toBeCloseTo(km * 1000, 10);
		expect(times.wait).toBe(times.sound - times.light);
		expect(times.wait.toFixed(1)).toBe(label);
	}
});
