import { describe, expect, it } from 'vitest';
import {
	amplitudeChange,
	baseTone,
	challengeResult,
	cycles,
	high,
	loud,
	low,
	particleX,
	periodLabel,
	pressure,
	probeMetres,
	quiet,
	slowFactor,
	slowSeconds,
	soundSpeed,
	waveform,
	windowSeconds
} from './sound-wave';

describe('one pressure signal and the air around the probe', () => {
	it.each([
		[quiet, 4, 2.5],
		[loud, 4, 2.5],
		[low, 2, 5],
		[baseTone, 4, 2.5],
		[high, 8, 1.25]
	] as const)('same fixed window for %o', (tone, n, ms) => {
		expect(cycles(tone)).toBe(n);
		expect(periodLabel(tone)).toBe('한 번에 ' + ms + 'ms');
		expect(pressure(tone, 0)).toBe(0);
		expect(pressure(tone, 0.25 / tone.hz)).toBeCloseTo(tone.amplitude, 10);
		expect(pressure(tone, 0.75 / tone.hz)).toBeCloseTo(-tone.amplitude, 10);
		const points = waveform(tone, 275, 48)
			.split('L')
			.slice(1)
			.map((pair) => pair.split(' ').map(Number));
		expect(points.filter(([, y]) => y === -48 * tone.amplitude)).toHaveLength(n);
		expect(points.filter(([, y]) => y === 48 * tone.amplitude)).toHaveLength(n);
		expect(points.at(-1)?.[0]).toBe(275);
	});
	it('preserves fractional cycles and never stretches the window or normalizes a small amplitude', () => {
		for (let hz = 200; hz <= 800; hz += 20) {
			const tone = { hz, amplitude: 0.05 };
			const points = waveform(tone, 275, 48)
				.split('L')
				.slice(1)
				.map((pair) => pair.split(' ').map(Number));
			expect(cycles(tone)).toBe(hz / 100);
			expect(points.at(-1)?.[0]).toBe(275);
			expect(points.at(-1)?.[1]).toBeCloseTo(-48 * pressure(tone, windowSeconds), 3);
			expect(Math.max(...points.map(([, y]) => y))).toBeCloseTo(2.4, 4);
		}
		expect(cycles({ amplitude: 0.5, hz: 420 })).toBe(4.2);
	});
	it('a zero amplitude carries no observable cycle or pitch', () => {
		const silent = { ...baseTone, amplitude: 0 };
		expect(waveform(silent, 275, 48)).toBe('M0 0H275');
		expect(cycles(silent)).toBe(0);
		expect(periodLabel(silent)).toContain('없음');
		expect(particleX(silent, 0.003, 0.35)).toBe(0.35);
		expect(amplitudeChange(0)).toContain('평평한');
		expect(amplitudeChange(0.1)).toContain('작아졌어요');
		expect(amplitudeChange(0.25)).toContain('같아요');
		expect(amplitudeChange(0.75)).toContain('더 멀리');
	});
	it('slows four seconds to ten milliseconds without changing propagation speed with pitch', () => {
		expect(slowSeconds).toBe(4);
		expect(slowSeconds / slowFactor).toBe(0.01);
		for (const tone of [low, baseTone, high]) {
			const amplitude = particleX(tone, 0.5 / tone.hz, probeMetres) - probeMetres;
			expect(amplitude).toBeCloseTo((0.5 * tone.amplitude * 343) / (2 * Math.PI * tone.hz), 9);
			let crossings = 0;
			let previous = particleX(tone, 0, probeMetres);
			for (let i = 1; i <= 400; i++) {
				const seconds = (slowSeconds * i) / 400 / slowFactor;
				const x = particleX(tone, seconds, probeMetres);
				if (previous < probeMetres && x >= probeMetres) crossings++;
				previous = x;
				expect(Math.abs(x - probeMetres)).toBeLessThanOrEqual(amplitude + 1e-12);
				expect(pressure(tone, seconds, probeMetres)).toBeCloseTo(
					tone.amplitude * Math.sin(2 * Math.PI * tone.hz * seconds),
					10
				);
			}
			expect(crossings).toBe(cycles(tone));
			const delay = 0.25 / slowFactor;
			expect(pressure(tone, 0.001 + delay, 0.4 + soundSpeed * delay)).toBeCloseTo(
				pressure(tone, 0.001, 0.4),
				9
			);
		}
	});
	it('compression and positive pressure agree without reversing adjacent air points', () => {
		for (const tone of [low, high, { amplitude: 1, hz: 800 }]) {
			for (let i = 0; i < 80; i++) {
				const x = i / 40;
				const derivative =
					(particleX(tone, 0.003, x + 0.000001) - particleX(tone, 0.003, x - 0.000001)) / 0.000002;
				expect(derivative).toBeGreaterThanOrEqual(0.5 - 1e-8);
				expect(1 - derivative).toBeCloseTo(0.5 * pressure(tone, 0.003, x), 7);
			}
		}
	});
	it('accepts all valid solutions to both tasks including 420Hz and rejects silence', () => {
		const successes = [0, 0];
		for (let i = 0; i <= 20; i++) {
			for (let hz = 200; hz <= 800; hz += 20) {
				const tone = { hz, amplitude: i / 20 };
				if (challengeResult(1, tone).success) successes[0]++;
				if (challengeResult(2, tone).success) successes[1]++;
			}
		}
		expect(successes).toEqual([9, 20]);
		expect(challengeResult(1, { amplitude: 0, hz: 400 }).success).toBe(false);
		expect(challengeResult(2, { amplitude: 0.5, hz: 420 }).success).toBe(true);
	});
});
