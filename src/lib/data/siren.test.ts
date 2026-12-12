import { describe, expect, it } from 'vitest';
import { carX, duration, emittedHz, heardHz, listenerOffset, wavefronts } from './siren';
import { soundMetersPerSecond } from './thunder';

describe('a siren passing a listener beside the road', () => {
	it('keeps a stationary source at the centre and at its emitted pitch', () => {
		for (const t of [0, 1, 2]) {
			expect(carX(0, t)).toBe(0);
			expect(heardHz(0, t)).toBe(emittedHz);
		}
	});
	it.each([
		[60, 12, 630.5, 572.34],
		[120, 6, 664.3, 547.15]
	] as const)(
		'crosses the road and smoothly changes pitch at %i km/h',
		(speed, seconds, first, last) => {
			expect(duration(speed)).toBe(seconds);
			expect(carX(speed, 0)).toBe(-100);
			expect(carX(speed, seconds)).toBe(100);
			expect(heardHz(speed, 0)).toBeCloseTo(first, 1);
			expect(heardHz(speed, seconds)).toBeCloseTo(last, 1);
			const middle = seconds / 2;
			expect(heardHz(speed, middle)).toBeGreaterThan(emittedHz);
			expect(heardHz(speed, middle + listenerOffset / soundMetersPerSecond)).toBeCloseTo(
				emittedHz,
				9
			);
			let previous = first + 1;
			for (let i = 0; i <= seconds * 100; i++) {
				const current = heardHz(speed, i / 100);
				expect(current).toBeLessThan(previous);
				expect(previous - current).toBeLessThan(3);
				previous = current;
			}
		}
	);
	it('expands crests at sound speed around their fixed emission points, including prehistory', () => {
		const early = wavefronts(120, 0);
		expect(early.some((w) => w.x < -100 && w.radius > 0)).toBe(true);
		const a = wavefronts(120, 1.02);
		const b = wavefronts(120, 1.12);
		const previous = a[1];
		const same = b.find((w) => w.id === previous.id)!;
		expect(same.x).toBe(previous.x);
		expect(same.radius - previous.radius).toBeCloseTo(soundMetersPerSecond * 0.1);
		const [later, earlier] = a;
		const frontSpacing = earlier.x + earlier.radius - (later.x + later.radius);
		const rearSpacing = later.x - later.radius - (earlier.x - earlier.radius);
		expect(frontSpacing).toBeCloseTo((soundMetersPerSecond - 120 / 3.6) / 12);
		expect(rearSpacing).toBeCloseTo((soundMetersPerSecond + 120 / 3.6) / 12);
	});
});
