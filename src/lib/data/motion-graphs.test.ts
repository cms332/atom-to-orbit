import { describe, it, expect } from 'vitest';
import {
	changeSpeed,
	checkPlan,
	elapsed,
	example,
	firstTry,
	planned,
	readingAt,
	steady,
	trace,
	trail,
	type Plan
} from './motion-graphs';

describe('one clock for the car and the two plots', () => {
	const sample = planned(example);
	it.each([
		[0, 0, 2],
		[2, 4, 2],
		[3.9, 7.8, 2],
		[4, 8, 0],
		[4.1, 8, 0],
		[6, 8, 0],
		[7.9, 8, 0],
		[8, 8, 4],
		[8.1, 8.4, 4],
		[10, 16, 4],
		[12, 24, 4]
	])('at %ss the car has covered %sm and the speed is %sm/s', (time, distance, speed) => {
		const value = readingAt(sample, time);
		expect(value.distance).toBeCloseTo(distance, 10);
		expect(value.speed).toBe(speed);
	});
	it('one stop corresponds to one location, even with both endpoints marked', () => {
		expect(Array.from({ length: 13 }, (_, i) => readingAt(sample, i).distance)).toEqual([
			0, 2, 4, 6, 8, 8, 8, 8, 8, 12, 16, 20, 24
		]);
		expect(trail(sample, 12).filter((m) => m.distance === 8)).toEqual([
			{ first: 4, last: 8, distance: 8 }
		]);
		expect(trail(sample, 4.95).at(-1)?.last).toBe(4);
	});
	it('preserves precise manual input, same-instant edits, partial segments and later replay', () => {
		const start = [{ speed: 2, time: 0 }];
		const hold = changeSpeed(start, 1.25, 0);
		const slow = changeSpeed(hold, 3.75, 1);
		const record = changeSpeed(slow, 3.75, 4);
		expect(record).toHaveLength(3);
		expect(readingAt(record, 1.25)).toEqual({ time: 1.25, speed: 0, distance: 2.5 });
		expect(readingAt(record, 12).distance).toBe(35.5);
		expect(trace(record, 3.5).at(-1)?.to).toMatchObject({ time: 3.5, distance: 2.5 });
		expect(changeSpeed(record, 12, 0)).toBe(record);
		expect(readingAt(record, 12).speed).toBe(4);
		expect(readingAt(slow, 12).distance).toBe(10.75);
		expect(readingAt(changeSpeed(start, 5.3, 0), 12).distance).toBeCloseTo(10.6, 9);
	});
	it('clips the last frame, skips phase boundaries and resumes from a fresh time origin', () => {
		expect(elapsed(0, 800, 4800, 1)).toBe(4);
		expect(elapsed(0, 800, 8800, 0.5)).toBe(4);
		expect(elapsed(4, 18000, 26200, 0.5)).toBe(8.1);
		expect(readingAt(sample, elapsed(0, 0, 8100, 1)).distance).toBeCloseTo(8.4);
		expect(readingAt(sample, elapsed(0, 0, 25118, 0.5))).toEqual({
			time: 12,
			distance: 24,
			speed: 4
		});
	});
	it('draws no future line and never changes axis scale', () => {
		for (const [plan, total] of [
			[[0, 0, 0], 0],
			[steady, 24],
			[[4, 4, 4], 48],
			[firstTry, 16],
			[[4, 0, 4], 32]
		] as const) {
			const data = planned(plan);
			expect(trace(data, 0)).toHaveLength(0);
			for (const t of [0.03, 2, 3.958, 4, 4.075, 6, 8.102, 10.65, 12]) {
				const segments = trace(data, t);
				expect(segments.at(-1)?.to.time).toBe(t);
				expect(segments.at(-1)?.to.distance).toBeCloseTo(readingAt(data, t).distance, 9);
				expect(segments.every((s) => s.from.distance <= s.to.distance && s.to.time <= t)).toBe(
					true
				);
			}
			expect(readingAt(data, 12).distance).toBe(total);
		}
	});
	it('checks the two missions independently and does not award an early crossing', () => {
		expect(checkPlan([4, 0, 4], 10, true)).toBeNull();
		expect(checkPlan([4, 0, 4], 12, true)?.message).toContain('8m 더');
		expect(checkPlan(firstTry, 12, true)?.message).toContain('8m 남');
		expect(checkPlan(steady, 12, true)).toMatchObject({
			onTarget: true,
			stopped: false,
			success: false
		});
		expect(checkPlan([1, 0, 2], 12, false)?.success).toBe(true);
		expect(checkPlan([3, 0, 3], 12, false)?.success).toBe(false);
		expect(checkPlan([0, 0, 4], 12, false)?.success).toBe(false);
		expect(checkPlan([2, 1, 4], 12, false)?.success).toBe(false);
	});
	it('accepts exactly five of the 729 possible final plans', () => {
		const solutions: Plan[] = [];
		for (let first = 0; first <= 4; first += 0.5)
			for (let middle = 0; middle <= 4; middle += 0.5)
				for (let last = 0; last <= 4; last += 0.5) {
					const plan: Plan = [first, middle, last];
					expect(checkPlan(plan, 11.999, true)).toBeNull();
					const result = checkPlan(plan, 12, true);
					expect(result?.distance).toBe((first + middle + last) * 4);
					if (result?.success) solutions.push(plan);
				}
		expect(solutions).toEqual([
			[2, 0, 4],
			[2.5, 0, 3.5],
			[3, 0, 3],
			[3.5, 0, 2.5],
			[4, 0, 2]
		]);
	});
});
