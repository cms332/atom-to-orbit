import type { Tone } from '../data/sound-wave';

export const toneDuration = 1.2;
export const defaultOutput = 0.08;
const attack = 0.02;
const release = 0.03;
const cut = 0.025;

// Schedule on the audio clock so a busy UI thread cannot extend the sound.
function schedule(
	context: BaseAudioContext,
	tone: Tone,
	output: number,
	start: number,
	onEnd: () => void
) {
	const source = context.createOscillator();
	const amplitude = context.createGain();
	const envelope = context.createGain();
	const master = context.createGain();
	const end = start + toneDuration;
	source.type = 'sine';
	source.frequency.setValueAtTime(tone.hz, start);
	amplitude.gain.value = tone.amplitude;
	master.gain.value = output;
	source.connect(amplitude).connect(envelope).connect(master).connect(context.destination);
	const gain = envelope.gain;
	gain.setValueAtTime(0, start);
	gain.linearRampToValueAtTime(1, start + attack);
	gain.setValueAtTime(1, end - release);
	gain.linearRampToValueAtTime(0, end);
	source.onended = () => {
		source.disconnect();
		amplitude.disconnect();
		envelope.disconnect();
		master.disconnect();
		onEnd();
	};
	source.start(start);
	source.stop(end);

	return {
		volume(level: number) {
			master.gain.setTargetAtTime(level, context.currentTime, 0.008);
		},
		cancel(immediate: boolean) {
			const now = context.currentTime;
			if (now >= end) return now;
			if (immediate || now <= start) {
				master.disconnect();
				source.stop(now);
				return now;
			}
			// Reconstruct the linear envelope even in browsers without cancelAndHoldAtTime.
			const held = Math.min(1, (now - start) / attack, (end - now) / release);
			const until = Math.min(now + cut, end);
			gain.cancelScheduledValues(now);
			gain.setValueAtTime(held, now);
			gain.linearRampToValueAtTime(0, until);
			source.stop(until);
			return until;
		}
	};
}

export function createTonePlayer() {
	let context: AudioContext | undefined;
	let active: ReturnType<typeof schedule> | undefined;
	let request = 0;
	let available = 0;
	function stop(immediate = false) {
		request++;
		if (active) available = Math.max(available, active.cancel(immediate));
		active = undefined;
	}
	return {
		stop,
		volume(level: number) {
			active?.volume(level);
		},
		async play(tone: Tone, getVolume: () => number, finished: () => void, failed: () => void) {
			stop();
			const id = request;
			if (!tone.amplitude || !getVolume()) return;
			try {
				context ??= new AudioContext();
				const ctx = context;
				if (ctx.state !== 'running') await ctx.resume();
				if (request !== id) return;
				if (ctx.state !== 'running' || document.hidden) return failed();
				active = schedule(ctx, tone, getVolume(), Math.max(ctx.currentTime, available), () => {
					if (request !== id) return;
					active = undefined;
					finished();
				});
			} catch {
				if (request === id) failed();
			}
		},
		dispose() {
			stop(true);
			if (context && context.state !== 'closed') void context.close().catch(() => {});
			context = undefined;
		}
	};
}
