import { describe, expect, it } from 'vitest';
import { labelBox, leaderTransform, type LabelTarget } from './label-layout';

const frame = { x: 0, y: 100, width: 320, height: 310 };
const tag = (x: number, y: number, slot = 0): LabelTarget => ({
	x,
	y,
	slot,
	radius: 7,
	width: 64,
	height: 44
});

describe('orbit names', () => {
	it('keeps button bounds inside the framed area and off a neighbouring disc', () => {
		const earth = tag(295, 170);
		const moon = tag(246, 170);
		const box = labelBox(earth, frame, [earth, moon], [])!;
		expect(box.x + box.width).toBeLessThanOrEqual(frame.width);
		expect(box.y + box.height <= earth.y - earth.radius || box.y >= earth.y + earth.radius).toBe(
			true
		);
		expect(leaderTransform(earth, box)).not.toContain('NaN');
	});
	it('prefers the same free side if an earlier option becomes available', () => {
		const earth = tag(150, 205, 1);
		const box = labelBox(earth, frame, [earth], [])!;
		expect(box.slot).toBe(1);
		expect(box.x + box.width).toBeLessThan(earth.x - earth.radius);
	});
	it('keeps projected centres fixed and crowded names apart', () => {
		const a = tag(160, 200);
		const b = tag(165, 205);
		const one = labelBox(a, frame, [a, b], [])!;
		const two = labelBox(b, frame, [a, b], [one])!;
		expect(a).toEqual(tag(160, 200));
		expect(
			two.x + two.width <= one.x ||
				two.x >= one.x + one.width ||
				two.y + two.height <= one.y ||
				two.y >= one.y + one.height
		).toBe(true);
		expect(labelBox(b, frame, [a, b], [{ ...frame, slot: 0 }])).toBeUndefined();
	});
	it('preserves the primary name when its body fills the frame', () => {
		const earth = { ...tag(160, 255), radius: 190 };
		const box = labelBox(earth, frame, [earth], [])!;
		expect(box).toBeDefined();
		expect(leaderTransform(earth, box)).toBe('scale(0)');
	});
});
