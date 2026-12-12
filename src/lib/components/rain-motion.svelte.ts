import { onMount } from 'svelte';

// Both demonstrations are finite, user-started illustrations. Freeze the
// current frame on pause; static diagrams take over for reduced motion.
export function rainMotion(durationMs: number) {
	let ready = $state(false),
		reduced = $state(false),
		playing = $state(false),
		progress = $state(0);
	let frame = 0,
		startedAt = 0;
	function pause() {
		playing = false;
		cancelAnimationFrame(frame);
	}
	function reset() {
		pause();
		progress = 0;
	}
	function tick(now: number) {
		progress = Math.min(1, Math.max(0, (now - startedAt) / durationMs));
		if (progress === 1) pause();
		else frame = requestAnimationFrame(tick);
	}
	function toggle() {
		if (playing) {
			pause();
			return;
		}
		if (reduced) return;
		if (progress >= 1) progress = 0;
		startedAt = performance.now() - progress * durationMs;
		playing = true;
		frame = requestAnimationFrame(tick);
	}
	onMount(() => {
		const preference = matchMedia('(prefers-reduced-motion: reduce)');
		const update = () => {
			reduced = preference.matches;
			if (reduced) reset();
		};
		const hidden = () => {
			if (document.hidden) pause();
		};
		update();
		ready = true;
		preference.addEventListener('change', update);
		document.addEventListener('visibilitychange', hidden);
		return () => {
			pause();
			preference.removeEventListener('change', update);
			document.removeEventListener('visibilitychange', hidden);
		};
	});
	return {
		get ready() {
			return ready;
		},
		get reduced() {
			return reduced;
		},
		get playing() {
			return playing;
		},
		get progress() {
			return progress;
		},
		toggle,
		reset
	};
}
