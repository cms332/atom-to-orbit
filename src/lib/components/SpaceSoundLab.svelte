<script lang="ts">
	import { onMount } from 'svelte';
	import BellMediumPanel from './BellMediumPanel.svelte';
	import PlaybackIcon from './PlaybackIcon.svelte';

	type Listening = 'silent' | 'air' | 'vacuum';
	const arrival = 2.7;
	const end = 4.5;
	const ringDuration = 0.72;
	let playback = $state<'idle' | 'running' | 'paused' | 'done'>('idle');
	let listening = $state<Listening>('silent');
	let elapsed = $state(0);
	let audioError = $state(false);
	let ready = $state(false);
	let reduced = $state(false);
	let frame = 0;
	let began = 0;
	let context: AudioContext | null = null;
	let startedTone = false;
	const detected = $derived(elapsed >= arrival);
	const sceneTime = $derived(
		!reduced || playback === 'idle'
			? elapsed
			: playback === 'done'
				? end
				: detected
					? 3.1
					: elapsed >= 1.35
						? 1.7
						: 0.45
	);

	function closeAudio() {
		const previous = context;
		context = null;
		if (previous && previous.state !== 'closed') void previous.close().catch(() => {});
	}
	function enableAudio() {
		try {
			const current = new AudioContext();
			context = current;
			void current.resume().catch(() => {
				if (context === current) audioError = true;
			});
		} catch {
			audioError = true;
		}
	}
	function ring() {
		const audio = context;
		if (!audio || audio.state !== 'running') {
			audioError = true;
			return;
		}
		const age = Math.max(0, elapsed - arrival);
		if (age >= ringDuration) return;
		const now = audio.currentTime;
		const tone = audio.createOscillator();
		const gain = audio.createGain();
		tone.frequency.value = 740;
		gain.gain.setValueAtTime(0.0001, now);
		gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, 0.09 * Math.exp(-7 * age)), now + 0.01);
		gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.02, ringDuration - age));
		tone.connect(gain).connect(audio.destination);
		tone.start(now);
		tone.stop(now + Math.max(0.03, ringDuration - age) + 0.01);
	}
	function tick(now: number) {
		if (playback !== 'running') return;
		elapsed = Math.min(end, (now - began) / 1000);
		if (elapsed >= arrival && !startedTone && listening === 'air') {
			startedTone = true;
			try {
				ring();
			} catch {
				audioError = true;
				closeAudio();
			}
		}
		if (elapsed < end) frame = requestAnimationFrame(tick);
		else {
			playback = 'done';
			closeAudio();
		}
	}
	function play(mode: Listening, resume = false) {
		cancelAnimationFrame(frame);
		closeAudio();
		if (!resume) elapsed = 0;
		startedTone = false;
		audioError = false;
		listening = mode;
		if (mode === 'air' && elapsed < arrival + ringDuration) enableAudio();
		else if (mode === 'air') startedTone = true;
		playback = 'running';
		began = performance.now() - elapsed * 1000;
		frame = requestAnimationFrame(tick);
	}
	function pause() {
		if (playback !== 'running') return;
		cancelAnimationFrame(frame);
		closeAudio();
		playback = 'paused';
	}
	function reset() {
		cancelAnimationFrame(frame);
		closeAudio();
		elapsed = 0;
		playback = 'idle';
		listening = 'silent';
		audioError = false;
	}
	function mute() {
		closeAudio();
		listening = 'silent';
		audioError = false;
	}
	onMount(() => {
		ready = true;
		const preference = matchMedia('(prefers-reduced-motion: reduce)');
		const syncMotion = () => {
			reduced = preference.matches;
		};
		const onHidden = () => {
			if (document.hidden) pause();
		};
		syncMotion();
		preference.addEventListener('change', syncMotion);
		document.addEventListener('visibilitychange', onHidden);
		window.addEventListener('pagehide', pause);
		return () => {
			cancelAnimationFrame(frame);
			closeAudio();
			preference.removeEventListener('change', syncMotion);
			document.removeEventListener('visibilitychange', onHidden);
			window.removeEventListener('pagehide', pause);
		};
	});
</script>

<figure class="lab" id="space-sound" aria-labelledby="bell-title">
	<figcaption><h3 id="bell-title">같은 종, 다른 두 공간</h3></figcaption>
	<div class="chambers">
		{#each [true, false] as air (air)}
			<div class="chamber">
				<h4>{air ? '공기가 있는 공간' : '공기가 없는 진공'}</h4>
				<BellMediumPanel
					{air}
					time={sceneTime}
					started={playback !== 'idle'}
					detected={air && detected}
				/>
				<p>
					{playback === 'idle'
						? '감지기 대기 중'
						: air
							? detected
								? '감지기에 소리 도착'
								: '공기가 떨림을 전하는 중'
							: playback === 'done'
								? '소리 전달 안 됨'
								: '감지기가 조용해요'}
				</p>
			</div>
		{/each}
	</div>
	{#if ready}
		<div class="controls">
			<button
				class="primary-control"
				type="button"
				onclick={() =>
					playback === 'running'
						? pause()
						: play(playback === 'paused' ? listening : 'silent', playback === 'paused')}
			>
				<PlaybackIcon playing={playback === 'running'} />{playback === 'running'
					? '멈추기'
					: playback === 'paused'
						? '이어 보기'
						: playback === 'done'
							? '다시 비교하기'
							: '비교 실험 시작'}
			</button>
			<button type="button" onclick={reset} disabled={playback === 'idle'}>처음으로</button>
		</div>
		<div class="listening" role="group" aria-label="감지기 소리 비교">
			<button type="button" aria-pressed={listening === 'air'} onclick={() => play('air')}
				>공기 있는 쪽에서 듣기</button
			>
			<button type="button" aria-pressed={listening === 'vacuum'} onclick={() => play('vacuum')}
				>진공 쪽에서 듣기</button
			>
			{#if listening !== 'silent'}<button type="button" onclick={mute}>소리 끄기</button>{/if}
		</div>
		<p class="result" role="status">
			{playback === 'idle'
				? '‘비교 실험 시작’은 소리 없이 보여 줘요. 소리도 들으려면 듣고 싶은 쪽을 골라 보세요.'
				: playback === 'paused'
					? '멈췄어요. 같은 장면에서 이어 볼 수 있어요.'
					: playback === 'done'
						? '두 종 모두 떨렸어요. 공기가 있는 쪽에서만 감지기에 소리가 도착했어요.'
						: listening === 'vacuum'
							? '재생 중이에요. 진공 쪽 감지기에는 소리가 전달되지 않아요.'
							: detected
								? '공기가 떨림을 감지기까지 전했어요.'
								: '두 표시등이 켜졌어요. 종 옆의 공기부터 살펴보세요.'}
		</p>
		{#if audioError}<p role="status">
				이 기기에서 종소리를 재생할 수 없어요. 감지기의 표시로 결과를 확인해 보세요.
			</p>{/if}
	{:else}
		<p>두 종이 함께 떨리고 두 표시등이 켜져요. 공기가 있는 쪽의 감지기에만 소리가 도착해요.</p>
	{/if}
	<p class="note">
		두 장치는 서로 떨어져 있어요. 점은 공기의 작은 부분이에요. 떨림을 크게, 천천히 그렸어요.
	</p>
	<details class="model-notes">
		<summary>이 모형은 무엇을 보여 주나요?</summary>
		<p>
			밝은 테두리 안의 점을 보세요. 공기는 제자리 근처를 앞뒤로 오가고, 점이 모였다가 벌어지는
			무늬가 옆으로 퍼져요. 진공 쪽은 사이 공간에 물질이 전혀 없다고 가정했어요.
		</p>
		<p>
			재생 시간은 관찰을 위해 정했어요. 실제 거리와 도착 시간, 소리의 크기와 울림은 계산하지 않아요.
			들리는 종소리는 감지기의 반응을 들려주는 예시예요. <a href="#source-sound-air"
				>공기의 떨림 살펴보기 ↗</a
			>
		</p>
	</details>
</figure>

<style>
	.lab {
		margin: 24px 0;
		padding: clamp(16px, 3vw, 28px);
		background: #102e36;
		color: #f0f4f2;
		border-radius: 12px;
	}
	h3,
	h4,
	.chamber p {
		margin: 0;
	}
	h3 {
		font-size: clamp(19px, 3vw, 24px);
	}
	.chambers {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 12px;
		margin: 18px 0;
	}
	.chamber {
		background: #153b44;
		padding: 12px;
		border-radius: 7px;
	}
	h4 {
		font-size: 16px;
	}
	.chamber p {
		font-size: 14px;
		color: #d1e5df;
	}
	.controls,
	.listening {
		display: flex;
		flex-wrap: wrap;
		gap: 7px;
	}
	.listening {
		margin-top: 8px;
	}
	button {
		font: inherit;
		font-size: 14px;
		min-height: 44px;
		border: 1px solid #78989c;
		background: transparent;
		color: inherit;
		border-radius: 5px;
		padding: 8px 12px;
		cursor: pointer;
	}
	.primary-control {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		background: #f3cfa4;
		color: #172e33;
		border-color: #f3cfa4;
	}
	button[aria-pressed='true'] {
		background: #d0e3de;
		color: #15333b;
	}
	button:disabled {
		opacity: 0.58;
		cursor: default;
	}
	button:focus-visible,
	summary:focus-visible,
	a:focus-visible {
		outline: 3px solid #ffce94;
		outline-offset: 2px;
	}
	.lab .result {
		font-weight: 650;
		color: inherit;
	}
	.lab .note,
	.model-notes {
		font-size: 14px;
		color: #c6dad8;
		line-height: 1.65;
	}
	details {
		border: 0;
		margin: 8px 0 0;
	}
	summary {
		padding: 8px 0;
		align-content: center;
	}
	details p,
	a {
		color: inherit;
	}
	@media (max-width: 600px) {
		.chambers {
			grid-template-columns: 1fr;
			gap: 8px;
		}
		.chamber {
			padding: 9px 12px;
		}
		.chamber :global(svg) {
			max-height: 110px;
		}
	}
</style>
