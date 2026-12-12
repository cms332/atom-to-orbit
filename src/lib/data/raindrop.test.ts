import { describe, it, expect } from 'vitest';
import { dropOutline, breakupSection, breakupPath, fragmentVolumes } from './raindrop';

describe('raindrop meridians in millimetres', () => {
	it.each([
		[0.5, 0.5, 0.5],
		[1, 1.0051, 0.9887],
		[2, 2.0478, 1.8959],
		[3, 3.1599, 2.676],
		[4, 4.3474, 3.3425],
		[5, 5.6055, 3.9238]
	])('matches the dimensions at %f mm', (d, width, height) => {
		const shape = dropOutline(d);
		expect(Math.abs(shape.width - width)).toBeLessThan(0.001);
		expect(Math.abs(shape.height - height)).toBeLessThan(0.001);
	});
	it('keeps the volume and left-right symmetry across every slider position', () => {
		for (let i = 5; i <= 50; i++) {
			const d = i / 10;
			const points = dropOutline(d)
				.path.slice(1, -1)
				.split('L')
				.map((pair) => pair.split(' ').map(Number));
			let volume = 0;
			for (let j = 1; j <= 128; j++) {
				const [r0, y0] = points[j - 1],
					[r1, y1] = points[j];
				volume += (Math.PI / 3) * (y0 - y1) * (r0 * r0 + r0 * r1 + r1 * r1);
				expect(r1).toBeCloseTo(-points[256 - j][0], 5);
			}
			expect(volume / ((Math.PI * d ** 3) / 6)).toBeCloseTo(1, 3);
			if (d >= 3) {
				const bottomSag = Math.abs(points[0][1] - points[12][1]);
				const topSag = Math.abs(points[128][1] - points[116][1]);
				expect(bottomSag).toBeLessThan(topSag);
			}
		}
	});
	it('keeps the water when one solid pinches into separate lobes', () => {
		for (let i = 0; i <= 40; i++) {
			const dx = 0.004;
			let volume = 0;
			for (let j = 0; j < 1750; j++)
				volume += Math.PI * dx * breakupSection(-3.5 + (j + 0.5) * dx, i / 40);
			expect(volume).toBeCloseTo((4 * Math.PI) / 3, 4);
		}
		expect(fragmentVolumes.reduce((a, b) => a + b, 0)).toBe(1);
		expect(breakupPath(0).match(/M/g)).toHaveLength(1);
		expect(breakupPath(1).match(/M/g)).toHaveLength(3);
	});
});
