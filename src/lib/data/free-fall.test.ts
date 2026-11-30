import { describe, it, expect } from 'vitest';
import { fallingRoom, fallModel, orbitModel, stationDirections } from './free-fall';

describe('falling room and station models', () => {
	it('lands at the contact time and never passes through the fixed floor', () => {
		const contact = Math.sqrt((2 * fallModel.initialGapMeters) / fallModel.gravity);
		expect(contact).toBeCloseTo(0.451754, 5);
		expect(fallingRoom(contact / 0.6).fixedBallBottom).toBeCloseTo(1, 12);
		expect(fallingRoom(0.5).fixedBallBottom).toBeCloseTo(0.441, 12);
		expect(fallingRoom(1).fixedBallBottom).toBe(1);
	});
	it('keeps the falling ball and floor one meter apart throughout the fall', () => {
		for (let step = 0; step <= 100; step++) {
			const scene = fallingRoom(step / 100);
			expect(scene.fallingFloor - scene.fallingBallBottom).toBeCloseTo(1, 12);
		}
		expect(fallingRoom(1).distance).toBeCloseTo(1.764, 12);
	});
	it('points inward and tangentially at all selectable orbital positions', () => {
		for (const turn of [0, 0.25, 0.5, 0.75]) {
			const d = stationDirections(turn);
			expect(d.x * d.gravityX + d.y * d.gravityY).toBeCloseTo(-1, 12);
			expect(d.x * d.travelX + d.y * d.travelY).toBeCloseTo(0, 12);
			expect(Math.hypot(d.travelX, d.travelY)).toBeCloseTo(1, 12);
		}
		expect(
			(orbitModel.earthRadiusMeters + orbitModel.altitudeMeters) / orbitModel.earthRadiusMeters
		).toBeCloseTo(1.06278, 5);
	});
});
