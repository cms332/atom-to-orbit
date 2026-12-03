export class IceExperiment {
	percent = $state(0);
	playing = $state(false);
	hasFinishedMelting = $state(false);
	private frame = 0;

	pause() {
		cancelAnimationFrame(this.frame);
		this.playing = false;
	}

	seek(percent: number) {
		this.pause();
		this.updatePercent(percent);
	}

	private updatePercent(percent: number) {
		this.percent = percent;
		if (percent === 100) this.hasFinishedMelting = true;
	}

	play() {
		if (this.playing) return;
		if (this.percent === 100) this.percent = 0;
		const from = this.percent;
		const start = performance.now();
		const step = matchMedia('(prefers-reduced-motion: reduce)').matches ? 25 : 1;
		this.playing = true;
		const draw = (now: number) => {
			const progress = from + ((now - start) / 6000) * 100;
			this.updatePercent(Math.max(from, Math.min(100, Math.floor(progress / step) * step)));
			if (this.percent === 100) this.pause();
			else this.frame = requestAnimationFrame(draw);
		};
		this.frame = requestAnimationFrame(draw);
	}
}
