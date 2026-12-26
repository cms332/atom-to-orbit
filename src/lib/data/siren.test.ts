import { describe, expect, it } from 'vitest';
import {
	carX,
	crestStride,
	duration,
	emittedHz,
	heardHz,
	listenerOffset,
	maxSpeed,
	playbackRate,
	sceneHalfWidth,
	spacingFactor,
	speedStep,
	speeds,
	wavefronts
} from './siren';
import { soundMetersPerSecond } from './thunder';
import { passMix } from '../utils/siren-audio';

describe('a siren passing a listener beside the road', () => {
	it('keeps a stationary source at the centre and at its emitted pitch', () => {
		for (const t of [0, 1, 2]) {
			expect(carX(0, t)).toBe(0);
			expect(heardHz(0, t)).toBe(432);
		}
	});
	it.each([
		[60, 12, 453.96, 412.09],
		[120, 6, 478.29, 393.94],
		[300, 2.4, 570.12, 348.08]
	] as const)(
		'crosses the road and smoothly changes pitch at %i km/h',
		(speed, seconds, first, last) => {
			expect(duration(speed)).toBeCloseTo(seconds, 10);
			expect(carX(speed, 0)).toBe(-100);
			expect(carX(speed, seconds)).toBeCloseTo(100, 10);
			expect(heardHz(speed, 0)).toBeCloseTo(first, 1);
			expect(heardHz(speed, seconds)).toBeCloseTo(last, 1);
			const middle = seconds / 2;
			expect(heardHz(speed, middle)).toBeGreaterThan(emittedHz(speed));
			expect(heardHz(speed, middle + listenerOffset / soundMetersPerSecond)).toBeCloseTo(
				emittedHz(speed),
				9
			);
			let previous = first + 1;
			const steps = 1200;
			for (let i = 0; i <= steps; i++) {
				const current = heardHz(speed, (seconds * i) / steps);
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
	it.each(speeds)(
		'keeps the centre of each ring fixed and shows both sides at %i km/h',
		(speed) => {
			const interval = crestStride(speed) / emittedHz(speed);
			expect(Number.isInteger(crestStride(speed))).toBe(true);
			const rest = soundMetersPerSecond * interval;
			for (const emphasis of [false, true]) {
				const factor = spacingFactor(speed, emphasis);
				const delta = (speed / 3.6) * interval * factor;
				for (const fraction of [0, 0.13, 0.5, 0.74, 1]) {
					const t = fraction * duration(speed);
					const rings = wavefronts(speed, t, emphasis);
					const next = wavefronts(speed, t + 0.03, emphasis);
					const [a, b] = rings;
					const later = next.find((w) => w.id === b.id)!;
					expect(later.x).toBe(b.x);
					expect(later.radius - b.radius).toBeCloseTo((soundMetersPerSecond * 0.03) / factor);
					expect(b.x + b.radius - (a.x + a.radius)).toBeCloseTo(rest - delta);
					expect(a.x - a.radius - (b.x - b.radius)).toBeCloseTo(rest + delta);
					// Count actual intersections with the road, outside the enlarged car.
					const x = carX(speed, t);
					for (const side of [-1, 1]) {
						const visible = rings.filter((w) => {
							const hit = w.x + side * w.radius;
							return (hit - x) * side > 17 && Math.abs(hit) < sceneHalfWidth;
						});
						expect(visible.length).toBeGreaterThanOrEqual(1);
					}
				}
			}
		}
	);
	it('keeps both wavefront views subsonic and narrows the leading gap at every slider step', () => {
		for (const emphasized of [false, true]) {
			let previousFront = Infinity;
			let previousRear = 0;
			for (let speed = 0; speed <= maxSpeed; speed += speedStep) {
				const t = duration(speed);
				const rings = wavefronts(speed, t / 3, emphasized, 0.37);
				const [a, b] = rings;
				const front = b.x + b.radius - (a.x + a.radius);
				const rear = a.x - a.radius - (b.x - b.radius);
				expect(front).toBeGreaterThan(0);
				expect(front).toBeLessThan(previousFront);
				expect(rear).toBeGreaterThan(previousRear);
				expect(rings.length).toBeLessThan(64);
				if (speed >= 900) expect(spacingFactor(speed, emphasized)).toBe(1);
				if (speed) {
					expect(heardHz(speed, 0)).toBeGreaterThan(emittedHz(speed));
					expect(heardHz(speed, t)).toBeLessThan(emittedHz(speed));
					expect(heardHz(speed, t / 2 + listenerOffset / soundMetersPerSecond)).toBeCloseTo(
						emittedHz(speed),
						8
					);
				}
				previousFront = front;
				previousRear = rear;
			}
		}
	});
	it('keeps the sound, stereo position and display together at the time of arrival', () => {
		expect(emittedHz(300)).toBe(432);
		expect(emittedHz(400)).toBe(432);
		expect(emittedHz(410)).toBe(120);
		for (let speed = speedStep; speed <= maxSpeed; speed += speedStep) {
			const end = duration(speed);
			const near = passMix(speed, end / 2 + listenerOffset / soundMetersPerSecond);
			expect(near.ratio).toBeCloseTo(1, 8);
			expect(near.pan).toBeCloseTo(0, 8);
			expect(near.gain).toBeCloseTo(1, 8);
			expect(passMix(speed, 0).pan).toBeLessThan(0);
			expect(passMix(speed, end).pan).toBeGreaterThan(0);
			for (const t of [0, end / 2, end]) {
				const mix = passMix(speed, t);
				expect(mix.gain).toBeLessThan(near.gain);
				expect(mix.ratio * emittedHz(speed)).toBeCloseTo(heardHz(speed, t), 8);
				expect(heardHz(speed, t)).toBeLessThan(640);
			}
		}
	});
	it('stretches the viewing clock at high speeds without changing the path or physical time', () => {
		expect(playbackRate(120)).toBe(1);
		expect(duration(900)).toBeCloseTo(0.8);
		expect(duration(1000)).toBeCloseTo(0.72);
		expect(duration(1000) / playbackRate(1000)).toBeCloseTo(3, 0);
		for (const speed of [130, 300, 600, 900, 1000]) {
			expect(carX(speed, duration(speed) / 2)).toBeCloseTo(0);
			expect(carX(speed, duration(speed))).toBeCloseTo(100);
		}
	});
});
