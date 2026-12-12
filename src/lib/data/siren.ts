import { soundMetersPerSecond as c } from './thunder';

export const emittedHz = 600;
export const listenerOffset = 10;
export const speeds = [0, 60, 120] as const;
export type SirenSpeed = (typeof speeds)[number];
const halfRoad = 100;

export function duration(speed: SirenSpeed) {
	return speed ? (2 * halfRoad) / (speed / 3.6) : 2;
}

// Elapsed time starts at the left edge. Emissions before the scene starts
// also contribute to the sound the stationary listener is already hearing.
export function carX(speed: SirenSpeed, elapsed: number) {
	return speed ? -halfRoad + (speed / 3.6) * elapsed : 0;
}

export function heardHz(speed: SirenSpeed, elapsed: number) {
	if (!speed) return emittedHz;
	const v = speed / 3.6;
	const beta = v / c;
	const t = elapsed - duration(speed) / 2;
	const factor = 1 - beta * beta;
	// Earlier root of t = emission + distance(emission) / c, with the
	// closest approach at t = 0. Only radial velocity changes the pitch.
	const emission = (t - Math.hypot(beta * t, (Math.sqrt(factor) * listenerOffset) / c)) / factor;
	const x = v * emission;
	return emittedHz / (1 + (beta * x) / Math.hypot(x, listenerOffset));
}

export function wavefronts(speed: SirenSpeed, elapsed: number) {
	const rate = emittedHz / 50;
	const last = Math.floor(elapsed * rate);
	// At 120 km/h even the far side of the view is clear after one second.
	return Array.from({ length: rate + 1 }, (_, i) => {
		const id = last - i;
		const emission = id / rate;
		return { id, x: carX(speed, emission), radius: (elapsed - emission) * c };
	});
}
