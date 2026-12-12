// SI units. A point mass on a fixed track, released from rest.
export const mass = 1;
export const gravity = 9.81;
export const resistanceRatio = 0.1;
export const jouleScale = 60;
export const speedScale = 12;

export interface Track {
	start: number;
	hill: number;
	friction: boolean;
}

export const firstTrack: Track = { start: 4, hill: 3, friction: false };

export function rail({ start, hill }: Track, x: number) {
	if (x <= 5) {
		const a = 1 - x / 5;
		return { y: start * a * a, slope: (-2 * start * a) / 5 };
	}
	if (x <= 10) {
		const u = (x - 5) / 5;
		return { y: hill * u * u * (3 - 2 * u), slope: (6 * hill * u * (1 - u)) / 5 };
	}
	const dx = x - 10;
	return { y: hill * (1 - (3 / 25) * dx * dx), slope: (-6 * hill * dx) / 25 };
}

// Integrate ds = sqrt(1 + (dy/dx)^2) dx in each short interval (Simpson's rule).
function length(track: Track, from: number, to: number) {
	const factor = (x: number) => Math.hypot(1, rail(track, x).slope);
	return ((to - from) * (factor(from) + 4 * factor((from + to) / 2) + factor(to))) / 6;
}

function state(track: Track, x: number, distance: number, time: number) {
	const { y, slope } = rail(track, x);
	const potential = mass * gravity * y;
	const heat = track.friction ? resistanceRatio * mass * gravity * distance : 0;
	const kinetic = Math.max(0, mass * gravity * track.start - potential - heat);
	return {
		x,
		y,
		slope,
		distance,
		time,
		potential,
		heat,
		kinetic,
		speed: Math.sqrt((2 * kinetic) / mass)
	};
}

export type CoasterPoint = ReturnType<typeof state>;

export function runCoaster(track: Track) {
	const first = state(track, 0, 0, 0);
	const samples = [first];
	let floor = first;
	let crest: CoasterPoint | undefined;
	let end = first;
	const limit = !track.friction && track.start === track.hill;

	// Past the crest, split the interval at the minimum of K. Even a short
	// forbidden stretch must stop the car before it picks up speed again.
	const r = track.friction ? resistanceRatio : 0;
	const minimum = 10 + (25 * r) / (6 * track.hill * Math.sqrt(1 - r * r));
	for (let i = 1; i <= 1100; i++) {
		let x = i / 100;
		if (end.x < minimum && minimum < x) {
			x = minimum;
			i--;
		}
		const distanceTo = (to: number) => end.distance + length(track, end.x, to);
		let next = state(track, x, distanceTo(x), 0);
		if (limit && x === 10) {
			// A smooth, equally high crest takes infinite time to reach. Keep
			// the limiting diagram separate from the finite playback samples.
			end = { ...next, time: Infinity };
			break;
		}
		if (next.kinetic === 0) {
			let left = end.x;
			let right = x;
			for (let j = 0; j < 42; j++) {
				const middle = (left + right) / 2;
				if (state(track, middle, distanceTo(middle), 0).kinetic > 0) left = middle;
				else right = middle;
			}
			next = state(track, right, distanceTo(right), 0);
		}
		// The mean speed handles both release from rest and the first turn.
		next.time = end.time + (2 * (next.distance - end.distance)) / (end.speed + next.speed);
		samples.push(next);
		end = next;
		if (end.x === 5) floor = end;
		if (end.x === 10) crest = end;
		if (end.speed === 0) break;
	}

	const duration = samples[samples.length - 1].time;
	function at(time: number) {
		if (time <= 0) return first;
		if (time >= duration) return end;
		let low = 0;
		let high = samples.length - 1;
		while (high - low > 1) {
			const mid = (low + high) >> 1;
			if (samples[mid].time > time) high = mid;
			else low = mid;
		}
		const a = samples[low];
		const b = samples[high];
		const fraction = (time - a.time) / (b.time - a.time);
		const travel =
			(fraction * (2 * a.speed + fraction * (b.speed - a.speed))) / (a.speed + b.speed);
		const x = a.x + (b.x - a.x) * travel;
		return state(track, x, a.distance + length(track, a.x, x), time);
	}

	return { first, floor, hill: crest ?? end, end, duration, at, limit, passed: end.x > 10 };
}
