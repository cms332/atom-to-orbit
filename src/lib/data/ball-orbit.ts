import { orbitModel } from './free-fall';

export const earthKm = orbitModel.earthRadiusMeters / 1000;
export const launchRadius = earthKm + orbitModel.altitudeMeters / 1000;
// Earth's GM (JPL DE440), in km³/s².
export const earthGM = 398600.435507;
export const circularSpeed = Math.sqrt(earthGM / launchRadius);
// At the lower boundary the ellipse just touches the surface opposite the launch point.
export const grazingSpeed = Math.sqrt(
	(2 * earthGM * earthKm) / (launchRadius * (launchRadius + earthKm))
);
export const escapeSpeed = Math.sqrt((2 * earthGM) / launchRadius);
const observationLimit = 6 * 3600;

export interface FlightPoint {
	x: number;
	y: number;
	vx: number;
	vy: number;
}
export type OrbitKind = 'surface' | 'circle' | 'ellipse' | 'open';
export interface BallFlight {
	speed: number;
	kind: OrbitKind;
	end: 'surface' | 'lap' | 'limit';
	duration: number;
	samples: FlightPoint[];
}

function gravity(x: number, y: number) {
	const factor = -earthGM / Math.hypot(x, y) ** 3;
	return { x: x * factor, y: y * factor };
}

// One Runge–Kutta step applied to position and velocity together.
function step(p: FlightPoint, dt: number): FlightPoint {
	const h = dt / 2;
	const a = gravity(p.x, p.y);
	const bx = p.vx + h * a.x,
		by = p.vy + h * a.y;
	const b = gravity(p.x + h * p.vx, p.y + h * p.vy);
	const cx = p.vx + h * b.x,
		cy = p.vy + h * b.y;
	const c = gravity(p.x + h * bx, p.y + h * by);
	const dx = p.vx + dt * c.x,
		dy = p.vy + dt * c.y;
	const d = gravity(p.x + dt * cx, p.y + dt * cy);
	return {
		x: p.x + (dt / 6) * (p.vx + 2 * bx + 2 * cx + dx),
		y: p.y + (dt / 6) * (p.vy + 2 * by + 2 * cy + dy),
		vx: p.vx + (dt / 6) * (a.x + 2 * b.x + 2 * c.x + d.x),
		vy: p.vy + (dt / 6) * (a.y + 2 * b.y + 2 * c.y + d.y)
	};
}

function advance(point: FlightPoint, seconds: number) {
	const count = Math.ceil(seconds);
	for (let i = 0; i < count; i++) point = step(point, seconds / count);
	return point;
}

export function ballFlight(speed: number): BallFlight {
	if (!Number.isFinite(speed) || speed < 0 || speed > 12)
		throw new RangeError('Speed must be between 0 and 12 km/s.');
	const q = (speed / circularSpeed) ** 2;
	const eccentricity = Math.abs(q - 1);
	const kind: OrbitKind =
		speed <= grazingSpeed
			? 'surface'
			: speed === circularSpeed
				? 'circle'
				: speed >= escapeSpeed
					? 'open'
					: 'ellipse';
	let duration = observationLimit;
	let end: BallFlight['end'] = 'limit';
	if (kind !== 'open') {
		const a = launchRadius / (2 - q);
		const meanMotion = Math.sqrt(earthGM / a ** 3);
		if (kind === 'surface') {
			// From apoapsis to the first surface contact, including radial fall and tangency.
			const cosAngle = (earthKm / a - 1) / eccentricity;
			const angle = Math.acos(Math.max(-1, Math.min(1, cosAngle)));
			duration = (angle + eccentricity * Math.sin(angle)) / meanMotion;
			end = 'surface';
		} else {
			const period = (2 * Math.PI) / meanMotion;
			if (period <= observationLimit) {
				end = 'lap';
				duration = period;
			}
		}
	}
	const start = { x: 0, y: launchRadius, vx: speed, vy: 0 };
	const samples = [start];
	const intervals = 360;
	for (let i = 0; i < intervals; i++) samples.push(advance(samples[i], duration / intervals));
	if (end === 'lap') samples[intervals] = start;
	if (end === 'surface') {
		const p = samples[intervals],
			factor = earthKm / Math.hypot(p.x, p.y);
		samples[intervals] = { ...p, x: p.x * factor, y: p.y * factor };
	}
	return { speed, kind, end, duration, samples };
}

export function flightFrame(flight: BallFlight, fraction: number) {
	const phase = Math.max(0, Math.min(1, fraction)) * (flight.samples.length - 1);
	const index = Math.floor(phase);
	const point = advance(
		flight.samples[index],
		((phase - index) * flight.duration) / (flight.samples.length - 1)
	);
	return { index, point, speedKmS: Math.hypot(point.vx, point.vy) };
}

export function traceThrough(flight: BallFlight, frame: ReturnType<typeof flightFrame>) {
	return [...flight.samples.slice(0, frame.index + 1), frame.point];
}
