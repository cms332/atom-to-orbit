import { describe, expect, it } from 'vitest';
import { trainJump, trainJumpAt, trainSpeedsKmh } from './train-jump';

describe('one jump in two reference frames', () => {
	it('lands after about half a second and reaches 30 cm halfway through', () => {
		expect(trainJump.flightSeconds).toBeCloseTo(0.494872, 5);
		expect(trainJumpAt(18, -1).heightMeters).toBe(0);
		expect(trainJumpAt(18, 2).time).toBe(trainJump.flightSeconds);
	});
	it.each(trainSpeedsKmh)('keeps both views at the same height at %s km/h', (speed) => {
		const t = trainJump.flightSeconds;
		const landing = trainJumpAt(speed, t);
		expect(landing.phase).toBe('착지 완료');
		expect(landing.groundMeters).toBeCloseTo({ 0: 0, 18: 2.47436, 36: 4.94872 }[speed], 4);
		for (const part of [0, 0.25, 0.5, 0.75, 1]) {
			const moment = trainJumpAt(speed, part * t);
			expect(moment.cabinMeters).toBe(0);
			expect(moment.trainMeters).toBe(moment.groundMeters);
			expect(moment.heightMeters).toBeCloseTo(1.2 * part * (1 - part), 10);
		}
		expect(trainJumpAt(speed, t / 2).phase).toBe('최고점');
	});
});
