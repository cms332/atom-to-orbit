<script lang="ts">
	import { onMount } from 'svelte';
	import { duration, emittedHz, heardHz, speeds, type SirenSpeed } from '$lib/data/siren';
	import SirenScene from './SirenScene.svelte';
	import PlaybackIcon from './PlaybackIcon.svelte';

	let ready = $state(false);
	let speed = $state<SirenSpeed>(60);
	let elapsed = $state(0);
	let playing = $state(false);
	let slow = $state(false);
	let muted = $state(false);
	let volume = $state(25);
	let reference = $state(false);
	let audioError = $state(false);
	let length = $derived(duration(speed));
	let sceneTime = $derived(ready ? elapsed : 5);
	let hz = $derived(heardHz(speed, sceneTime));
	let pitch = $derived(
		Math.abs(hz - emittedHz) < 0.05
			? '기준과 같아요'
			: hz > emittedHz
				? '기준보다 높아요'
				: '기준보다 낮아요'
	);
	let startTime = 0;
	let frame = 0;
	let audio: AudioContext | undefined;
	let voice: { oscillator: OscillatorNode; envelope: GainNode; level: GainNode } | undefined;
	let generation = 0;
	const fade = 0.015;

	function stopTone() {
		generation++;
		reference = false;
		if (voice && audio) {
			const { oscillator, envelope } = voice;
			const now = audio.currentTime;
			const current = envelope.gain.value;
			envelope.gain.cancelScheduledValues(now);
			envelope.gain.setValueAtTime(current, now);
			envelope.gain.linearRampToValueAtTime(0, now + fade);
			oscillator.stop(now + fade);
			voice = undefined;
		}
	}

	function modelTime(now: number) {
		return Math.min(length, Math.max(0, ((now - startTime) / 1000) * (slow ? 0.2 : 1)));
	}

	async function sound(sample: boolean) {
		stopTone();
		const ticket = generation;
		audioError = false;
		reference = sample;
		try {
			audio ??= new AudioContext();
			await audio.resume();
			if (generation !== ticket) return;
			// Allow the old tone's short release to finish first.
			const start = audio.currentTime + fade;
			const from = sample ? 0 : modelTime(performance.now() + fade * 1000);
			const seconds = sample ? 1 : length - from;
			if (seconds <= 2 * fade) return;
			const oscillator = audio.createOscillator();
			const envelope = audio.createGain();
			const level = audio.createGain();
			if (sample || !speed) oscillator.frequency.setValueAtTime(emittedHz, start);
			else {
				const count = Math.ceil(seconds * 120) + 1;
				const curve = Float32Array.from({ length: count }, (_, i) =>
					heardHz(speed, from + (seconds * i) / (count - 1))
				);
				oscillator.frequency.setValueCurveAtTime(curve, start, seconds);
			}
			level.gain.value = volume / 1000;
			envelope.gain.setValueAtTime(0, start);
			envelope.gain.linearRampToValueAtTime(1, start + fade);
			envelope.gain.setValueAtTime(1, start + seconds - fade);
			envelope.gain.linearRampToValueAtTime(0, start + seconds);
			oscillator.connect(envelope).connect(level).connect(audio.destination);
			voice = { oscillator, envelope, level };
			oscillator.onended = () => {
				envelope.disconnect();
				level.disconnect();
				oscillator.disconnect();
				if (generation === ticket) {
					voice = undefined;
					reference = false;
				}
			};
			oscillator.start(start);
			oscillator.stop(start + seconds);
		} catch {
			if (generation === ticket) {
				stopTone();
				audioError = true;
			}
		}
	}

	function pause() {
		if (playing) elapsed = modelTime(performance.now());
		playing = false;
		cancelAnimationFrame(frame);
		stopTone();
	}
	function tick(now: number) {
		elapsed = modelTime(now);
		if (elapsed >= length) pause();
		else frame = requestAnimationFrame(tick);
	}
	function play() {
		stopTone();
		if (elapsed >= length) elapsed = 0;
		startTime = performance.now() - (elapsed * 1000) / (slow ? 0.2 : 1);
		playing = true;
		frame = requestAnimationFrame(tick);
		if (!muted && !slow) void sound(false);
	}
	function reset() {
		pause();
		elapsed = 0;
		audioError = false;
	}
	function selectSpeed(value: SirenSpeed) {
		if (speed === value) return;
		const resume = playing;
		reset();
		speed = value;
		if (resume) play();
	}
	function toggleSound() {
		muted = !muted;
		if (muted) stopTone();
		else if (playing && !slow) void sound(false);
	}
	function setVolume(value: number) {
		volume = value;
		if (voice && audio) {
			const now = audio.currentTime;
			// Preserve the scheduled fade at the end of the sound.
			voice.level.gain.setTargetAtTime(value / 1000, now, 0.01);
		}
	}
	onMount(() => {
		ready = true;
		const onHidden = () => {
			if (document.hidden) pause();
		};
		document.addEventListener('visibilitychange', onHidden);
		return () => {
			document.removeEventListener('visibilitychange', onHidden);
			pause();
			if (audio) void audio.close().catch(() => {});
		};
	});
</script>

<figure id="siren-pass" class="lab" aria-labelledby="siren-title">
	<figcaption><h3 id="siren-title">같은 소리, 지나가는 자동차</h3></figcaption>
	{#if ready}
		<div class="choices" role="group" aria-label="자동차의 빠르기">
			{#each speeds as option (option)}
				<button aria-pressed={speed === option} onclick={() => selectSpeed(option)}
					>{option ? '시속 ' + option + 'km' : '정지'}</button
				>
			{/each}
		</div>
	{/if}
	<SirenScene {speed} elapsed={sceneTime} />
	<p class="wave-note">
		{speed
			? '차 앞쪽의 둥근 선은 촘촘하고 뒤쪽은 듬성듬성해요.'
			: '차가 멈춰 있으면 앞뒤 간격이 같아요.'} 물결은 일부만 그렸어요.
	</p>
	<div class="readings">
		<div><span>차가 내는 소리</span><strong>높이가 일정해요</strong></div>
		<div><span>길옆에서 듣는 소리</span><strong class="heard">{pitch}</strong></div>
	</div>
	{#if ready}
		<label class="progress"
			>지나가는 장면 <span>{Math.round((elapsed / length) * 100)}%</span>
			<input
				type="range"
				aria-label="지나가는 장면"
				min="0"
				max={length}
				step="0.01"
				value={elapsed}
				aria-valuetext={Math.round((elapsed / length) * 100) + '% · ' + pitch}
				oninput={(event) => {
					pause();
					elapsed = Number(event.currentTarget.value);
				}}
			/>
		</label>
		<div class="controls">
			<button class="primary-control" onclick={() => (playing ? pause() : play())}
				><PlaybackIcon {playing} />{playing
					? '멈추기'
					: elapsed >= length
						? '다시 보기'
						: elapsed > 0
							? '이어 보기'
							: speed
								? '지나가 보기'
								: '멈춘 차 보기'}</button
			>
			<button onclick={reset}>처음으로</button>
			<label
				><input
					type="checkbox"
					checked={slow}
					onchange={() => {
						pause();
						slow = !slow;
					}}
				/> 물결 천천히 보기</label
			>
		</div>
		{#if slow}<p class="note">
				차와 물결을 모두 5배 느리게 봐요. 지나가는 소리는 보통 빠르기에서 들을 수 있어요.
			</p>{/if}
		<div class="audio-controls">
			<button
				onclick={() => {
					const wasReference = reference;
					pause();
					if (!wasReference) {
						muted = false;
						void sound(true);
					}
				}}>{reference ? '기준 소리 멈추기' : '기준 소리 듣기'}</button
			>
			<button onclick={toggleSound}>{muted ? '소리 켜기' : '소리 끄기'}</button>
			<label
				>음량 <input
					type="range"
					min="0"
					max="100"
					value={volume}
					oninput={(event) => setVolume(Number(event.currentTarget.value))}
				/></label
			>
		</div>
		{#if audioError}<p role="status" class="note">
				소리를 재생할 수 없어요. 물결과 음높이 표시로 비교해 보세요.
			</p>{/if}
	{:else}
		<p>
			차 앞쪽에서는 떨림이 자주 도착해 높은 음으로, 뒤쪽에서는 뜸하게 도착해 낮은 음으로 들려요.
		</p>
	{/if}
	<details class="model-notes">
		<summary>이 모형은 어떻게 소리를 내나요?</summary>
		<p>
			차는 처음 장면 전부터 일정한 음(600Hz)을 내요. 바람 없는 약 20℃의 공기에서 소리는 1초에 343m를
			가요. 사람은 길 한가운데에서 옆으로 10m 떨어져 있어요. 차는 왼쪽 100m에서 오른쪽 100m까지
			움직여요.
		</p>
		<p>
			귀에 지금 닿은 소리는 조금 전 차가 있던 곳에서 나왔어요. 이때의 위치로 들리는 음을 계산해요.
			둥근 선은 50번째 떨림마다 하나씩 그렸어요. 차와 사람은 알아보기 쉽게 키웠어요.
		</p>
		<p>
			이 장면에서 차가 내는 음은 {emittedHz}Hz, 길옆에 도착하는 음은 약 {hz.toFixed(1)}Hz예요.
			Hz(헤르츠)는 1초 동안 떨리는 횟수예요. 거리에 따른 음량 변화와 메아리는 생략했어요.
			<a href="#source-siren-doppler">음높이 계산의 근거 ↗</a>
		</p>
	</details>
</figure>

<style>
	.lab {
		margin: 24px 0;
		padding: clamp(16px, 3vw, 28px);
		color: #f1f4ec;
		background: #102e36;
		border-radius: 12px;
	}
	h3 {
		margin: 0 0 16px;
		font-size: clamp(19px, 3vw, 24px);
	}
	.choices,
	.controls,
	.audio-controls {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
	}
	.choices {
		margin-bottom: 14px;
	}
	.lab button {
		font: inherit;
		font-size: 14px;
		min-height: 44px;
		padding: 8px 12px;
		border: 1px solid #86a5a8;
		border-radius: 5px;
		color: inherit;
		background: transparent;
		cursor: pointer;
	}
	.lab button[aria-pressed='true'] {
		background: #d0e3de;
		color: #15333b;
		border-color: #d0e3de;
	}
	.lab button.primary-control {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		color: #172e33;
		background: #f3cfa4;
		border-color: #f3cfa4;
	}
	.lab .wave-note,
	.lab .note,
	.lab .model-notes {
		font-size: 14px;
		line-height: 1.65;
		color: #c8dedc;
	}
	.lab .wave-note {
		margin: 6px 0 16px;
	}
	.readings {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 8px 18px;
	}
	.readings span {
		display: block;
		font-size: 13px;
		color: #c8dedc;
	}
	.readings strong {
		display: block;
		font-size: clamp(16px, 2.5vw, 21px);
	}
	.heard {
		color: #ffcd99;
	}
	.lab label {
		font-size: 14px;
	}
	.progress {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		margin: 18px 0 5px;
	}
	.progress span {
		font-variant-numeric: tabular-nums;
	}
	.progress input {
		width: 100%;
		margin: 0;
		height: 32px;
	}
	input {
		accent-color: #f1c89b;
	}
	.controls label,
	.audio-controls label {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-height: 44px;
	}
	.audio-controls {
		margin-top: 12px;
	}
	.audio-controls input {
		width: clamp(70px, 12vw, 100px);
		height: 32px;
	}
	.model-notes {
		margin: 14px 0 0;
	}
	.model-notes summary {
		padding: 8px 0;
	}
	.model-notes a,
	.lab .model-notes p {
		color: inherit;
	}
	.lab :is(button, input, a, summary):focus-visible {
		outline: 3px solid #ffcf96;
		outline-offset: 3px;
	}
</style>
