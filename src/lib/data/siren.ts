import { soundMetersPerSecond as c } from './thunder';

export const listenerOffset = 10;
export const airplanePreset = 900;
export const speeds = [0, 60, 120, 300, airplanePreset] as const;
export const maxSpeed = 1000;
export const speedStep = 10;
// The car stays on the road through 400 km/h, including the last slider step.
export const airplaneFrom = 400 + speedStep;
/** Horizontal speed in km/h, below the speed of sound in this model. */
export type SirenSpeed = number;
const halfRoad = 100;

// Fixed pitches chosen for the two synthesized sounds, not measured vehicle data.
export function emittedHz(speed: SirenSpeed) {
	return speed >= airplaneFrom ? 120 : 432;
}

export function duration(speed: SirenSpeed) {
	return speed ? (2 * halfRoad) / (speed / 3.6) : 2;
}

// A 200 m pass at 1,000 km/h lasts only 0.72 s. Let it take about 3 s on
// screen. Pitch still comes from the physical velocity, not this clock.
export function playbackRate(speed: SirenSpeed) {
	return speed > 120 ? (120 / speed) ** (2 / 3) : 1;
}

// Elapsed time starts at the left edge. Emissions before the scene starts
// also contribute to the sound the stationary listener is already hearing.
export function carX(speed: SirenSpeed, elapsed: number) {
	return speed ? -halfRoad + (speed / 3.6) * elapsed : 0;
}

export function receivedSound(speed: SirenSpeed, elapsed: number) {
	if (!speed) return { x: 0, ratio: 1 };
	const v = speed / 3.6;
	const beta = v / c;
	const t = elapsed - duration(speed) / 2;
	const factor = 1 - beta * beta;
	// Earlier root of t = emission + distance(emission) / c, with the
	// closest approach at t = 0. Only radial velocity changes the pitch.
	const emission = (t - Math.hypot(beta * t, (Math.sqrt(factor) * listenerOffset) / c)) / factor;
	const x = v * emission;
	return { x, ratio: 1 / (1 + (beta * x) / Math.hypot(x, listenerOffset)) };
}

export function heardHz(speed: SirenSpeed, elapsed: number) {
	return emittedHz(speed) * receivedSound(speed, elapsed).ratio;
}

export function relativePitch(speed: SirenSpeed, hz: number): 'same' | 'high' | 'low' {
	const difference = hz - emittedHz(speed);
	return Math.abs(difference) < 0.05 ? 'same' : difference > 0 ? 'high' : 'low';
}

export const spacingMagnification = 6;
// Sample whole cycles at the same visual density for both sounds.
const ringsPerSecond = 12;
export function crestStride(speed: SirenSpeed) {
	return emittedHz(speed) / ringsPerSecond;
}
export const sceneHalfWidth = 182;
export const sceneHalfHeight = 140;

// Join the two display speeds continuously. The gaps must keep closing as the
// slider rises, without the drawing ever overtaking its own wavefronts.
export function spacingFactor(speed: SirenSpeed, emphasize: boolean) {
	if (!emphasize || speed >= airplanePreset) return 1;
	if (speed <= 120) return spacingMagnification;
	const fraction = (speed - 120) / (airplanePreset - 120);
	return ((1 - fraction) * 120 * spacingMagnification + fraction * airplanePreset) / speed;
}

export function ringRate(speed: SirenSpeed, emphasize: boolean) {
	return ringsPerSecond / spacingFactor(speed, emphasize);
}

// In the illustration only, slow the rings and their emission rate by the
// same factor. This keeps the resting spacing fixed, and magnifies just the
// departure from it: (c ± factor * v) / ringsPerSecond.
// The listener and audio always use the original propagation time in heardHz.
export function wavefronts(speed: SirenSpeed, elapsed: number, emphasize = false, phase = 0) {
	if (!(speed >= 0 && speed <= maxSpeed)) throw new RangeError('Unsupported siren speed');
	const factor = spacingFactor(speed, emphasize);
	const rate = ringRate(speed, emphasize);
	const propagation = c / factor;
	const last = Math.floor(elapsed * rate + phase);
	// Earlier rings can remain behind the car across the entire road.
	const reach = Math.hypot(sceneHalfWidth + halfRoad, sceneHalfHeight);
	const count = Math.ceil((reach * rate) / (propagation - speed / 3.6)) + 1;
	return Array.from({ length: count }, (_, i) => {
		const id = last - i;
		const emission = (id - phase) / rate;
		return { id, x: carX(speed, emission), radius: Math.max(0, elapsed - emission) * propagation };
	}).filter(({ x, radius }) => radius <= Math.hypot(Math.abs(x) + sceneHalfWidth, sceneHalfHeight));
}
