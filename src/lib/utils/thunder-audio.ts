// A short synthesized rumble with a soft attack and some midrange for small speakers.
export function makeRumble(context: AudioContext) {
	const duration = 2;
	const buffer = context.createBuffer(
		1,
		Math.ceil(context.sampleRate * duration),
		context.sampleRate
	);
	const samples = buffer.getChannelData(0);
	let low = 0,
		mid = 0,
		seed = 701;
	const smoothing = (hz: number) => 1 - Math.exp((-2 * Math.PI * hz) / context.sampleRate);
	const bass = smoothing(155),
		presence = smoothing(720);
	for (let i = 0; i < samples.length; i++) {
		const t = i / context.sampleRate;
		seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
		const noise = seed / 2147483648 - 1;
		low += bass * (noise - low);
		mid += presence * (noise - mid);
		const swell = 0.75 + 0.25 * Math.cos(11 * t + Math.sin(7 * t));
		const envelope =
			Math.min(t / 0.025, 1) * Math.exp(-1.8 * t) * Math.min((duration - t) / 0.12, 1);
		samples[i] =
			envelope * swell * (0.72 * low + 0.26 * mid + 0.055 * Math.sin(2 * Math.PI * 84 * t));
	}
	const source = context.createBufferSource();
	source.buffer = buffer;
	source.connect(context.destination);
	return source;
}
