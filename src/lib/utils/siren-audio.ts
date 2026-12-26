import { airplaneFrom, emittedHz, receivedSound, type SirenSpeed } from '../data/siren';

const turn = 2 * Math.PI;
const sampleRate = 24000;
const loopSeconds = 2;

function fadeIn(fraction: number) {
	return 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, fraction)));
}

// Alternate two horn colours at one steady pitch, leaving the pitch change
// to the Doppler effect. Smooth both ends of each pulse.
function pulse(t: number, phase: number) {
	const bright = t % 1 < 0.44;
	const age = (t % 1) - (bright ? 0 : 0.44);
	const attack = fadeIn(age / 0.055);
	const release = 1 - fadeIn((age - 0.19) / (bright ? 0.25 : 0.35));
	const horn =
		(bright ? 0.5 : 0.65) * Math.sin(phase) +
		(bright ? 0.46 : 0.08) * Math.sin(2 * phase + 0.5) +
		(bright ? 0.12 : 0.04) * Math.sin(3 * phase);
	return 0.03 * Math.sin(phase) + attack * release * horn;
}

function siren(t: number, phase: number, air: number) {
	// A faint reflection of the preceding pulse, wrapped within the one-second pair.
	const tail = pulse(t + 1 - 0.14, phase - 0.95);
	return pulse(t, phase) + 0.11 * tail + 0.95 * air;
}

// Filter before pitch shifting so the air and the vehicle pass together.
// Warm up the filters for one period to avoid a click at the loop boundary.
function fillAir(samples: Float32Array) {
	let low = 0;
	let air = 0;
	let seed = 519;
	const bass = 1 - Math.exp((-turn * 95) / sampleRate);
	const rolloff = 1 - Math.exp((-turn * 370) / sampleRate);
	for (let i = 0; i < samples.length; i++) {
		seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
		samples[i] = seed / 2147483648 - 1;
	}
	for (let i = -samples.length; i < samples.length; i++) {
		const noise = samples[i < 0 ? samples.length + i : i];
		low += bass * (noise - low);
		air += rolloff * (low - air);
		if (i >= 0) samples[i] = air;
	}
}

function engine(t: number, phase: number, air: number) {
	const fan = 1 + 0.1 * Math.sin(turn * 17 * t) + 0.06 * Math.sin(turn * 3 * t);
	const turbine =
		0.33 * Math.sin(phase) +
		0.16 * Math.sin(2 * phase + 0.45 * Math.sin(turn * 1.5 * t)) +
		0.08 * Math.sin(3 * phase) +
		0.035 * Math.sin(5 * phase);
	return fan * (turbine + 3.6 * air);
}

export function makeVehicleSound(context: BaseAudioContext, speed: SirenSpeed) {
	const buffer = context.createBuffer(1, sampleRate * loopSeconds, sampleRate);
	const samples = buffer.getChannelData(0);
	const hz = emittedHz(speed);
	const vehicle = speed >= airplaneFrom ? engine : siren;
	fillAir(samples);
	for (let i = 0; i < samples.length; i++) {
		const t = i / sampleRate;
		samples[i] = 0.8 * vehicle(t, turn * hz * t, samples[i]);
	}
	return buffer;
}

export function passMix(speed: SirenSpeed, elapsed: number) {
	const { x, ratio } = receivedSound(speed, elapsed);
	// Artistic perspective, not a sound pressure measurement. Keep the far
	// side audible and leave some of the sound in both channels on headphones.
	const width = speed >= airplaneFrom ? 52 : 34;
	const distance = Math.hypot(x, width);
	return { ratio, gain: 0.12 + (0.88 * width) / distance, pan: (0.72 * x) / distance };
}
