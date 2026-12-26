<script lang="ts">
	import { onMount } from 'svelte';
	import {
		airplaneFrom,
		airplanePreset,
		crestStride,
		duration,
		emittedHz,
		heardHz,
		maxSpeed,
		playbackRate,
		relativePitch,
		ringRate,
		spacingFactor,
		spacingMagnification,
		speeds,
		speedStep,
		type SirenSpeed
	} from '$lib/data/siren';
	import { makeVehicleSound, passMix } from '$lib/utils/siren-audio';
	import SirenScene from './SirenScene.svelte';
	import PlaybackIcon from './PlaybackIcon.svelte';

	let ready = $state(false);
	let speed = $state<SirenSpeed>(60);
	let elapsed = $state(0);
	let phase = $state(0);
	let playing = $state(false);
	let slow = $state(false);
	let emphasize = $state(true);
	let muted = $state(false);
	let volume = $state(25);
	let reference = $state(false);
	let audioError = $state(false);
	let length = $derived(duration(speed));
	const rate = $derived(playbackRate(speed) * (slow ? 0.2 : 1));
	const flight = $derived(speed >= airplaneFrom);
	const factor = $derived(spacingFactor(speed, emphasize));
	const factorLabel = $derived(Number(spacingFactor(speed, true).toFixed(2)));
	let sceneTime = $derived(ready ? elapsed : 5);
	let hz = $derived(heardHz(speed, sceneTime));
	const tone = $derived(relativePitch(speed, hz));
	const descriptions = { same: '기준과 같아요', high: '기준보다 높아요', low: '기준보다 낮아요' };
	let pitch = $derived(descriptions[tone]);
	let startTime = 0;
	let frame = 0;
	let audio: AudioContext | undefined;
	const sounds = new Map<number, AudioBuffer>();
	let voice:
		| {
				source: AudioBufferSourceNode;
				pan: StereoPannerNode;
				distance: GainNode;
				envelope: GainNode;
				level: GainNode;
		  }
		| undefined;
	let generation = 0;
	let liveTone = false;
	const fade = 0.035;

	function stopTone() {
		generation++;
		liveTone = false;
		reference = false;
		if (voice && audio) {
			const { source, envelope } = voice;
			const now = audio.currentTime;
			const current = envelope.gain.value;
			envelope.gain.cancelScheduledValues(now);
			envelope.gain.setValueAtTime(current, now);
			envelope.gain.linearRampToValueAtTime(0, now + fade);
			source.stop(now + fade);
			voice = undefined;
		}
	}

	function modelTime(now: number) {
		return Math.min(length, Math.max(0, ((now - startTime) / 1000) * rate));
	}

	async function sound(sample: boolean, live = false) {
		stopTone();
		liveTone = live;
		const ticket = generation;
		audioError = false;
		reference = sample;
		try {
			audio ??= new AudioContext();
			if (audio.state !== 'running') await audio.resume();
			if (generation !== ticket) return;
			if (document.hidden || audio.state !== 'running') {
				stopTone();
				audioError = !document.hidden;
				return;
			}
			const key = emittedHz(speed);
			const buffer = sounds.get(key) ?? makeVehicleSound(audio, speed);
			sounds.set(key, buffer);
			const start = audio.currentTime;
			const from = sample ? 0 : modelTime(performance.now());
			const seconds = sample ? 1.5 : live ? duration(speedStep) + 1 : (length - from) / rate;
			if (seconds <= 2 * fade) return;
			const source = audio.createBufferSource();
			source.buffer = buffer;
			source.loop = true;
			const distance = audio.createGain();
			const pan = audio.createStereoPanner();
			const envelope = audio.createGain();
			const level = audio.createGain();
			if (live) {
				const mix = passMix(speed, from);
				source.playbackRate.value = mix.ratio;
				distance.gain.value = mix.gain;
				pan.pan.value = mix.pan;
			} else if (!sample && speed) {
				const count = Math.ceil(seconds * 120) + 1;
				const path = Array.from({ length: count }, (_, i) =>
					passMix(speed, from + ((length - from) * i) / (count - 1))
				);
				source.playbackRate.setValueCurveAtTime(
					path.map((p) => p.ratio),
					start,
					seconds
				);
				distance.gain.setValueCurveAtTime(
					path.map((p) => p.gain),
					start,
					seconds
				);
				pan.pan.setValueCurveAtTime(
					path.map((p) => p.pan),
					start,
					seconds
				);
			}
			level.gain.value = volume / 1000;
			const attack = Math.min(live ? fade : 0.12, seconds / 3);
			const release = Math.min(0.2, seconds / 3);
			envelope.gain.value = 0;
			envelope.gain.setValueAtTime(0, start);
			envelope.gain.linearRampToValueAtTime(1, start + attack);
			envelope.gain.setValueAtTime(1, start + seconds - release);
			envelope.gain.linearRampToValueAtTime(0, start + seconds);
			source
				.connect(distance)
				.connect(pan)
				.connect(envelope)
				.connect(level)
				.connect(audio.destination);
			voice = { source, distance, pan, envelope, level };
			source.onended = () => {
				source.disconnect();
				distance.disconnect();
				pan.disconnect();
				envelope.disconnect();
				level.disconnect();
				if (generation === ticket) {
					voice = undefined;
					reference = false;
				}
			};
			source.start(start);
			source.stop(start + seconds);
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
		// Keep one sound playing while the slider moves within a vehicle's range.
		if (liveTone && voice && audio) {
			const mix = passMix(speed, elapsed);
			const time = audio.currentTime;
			voice.source.playbackRate.setTargetAtTime(mix.ratio, time, 0.006);
			voice.distance.gain.setTargetAtTime(mix.gain, time, 0.01);
			voice.pan.pan.setTargetAtTime(mix.pan, time, 0.01);
		}
		if (elapsed >= length) pause();
		else frame = requestAnimationFrame(tick);
	}
	function play() {
		stopTone();
		if (elapsed >= length) {
			elapsed = 0;
			phase = 0;
		}
		startTime = performance.now() - (elapsed * 1000) / rate;
		playing = true;
		frame = requestAnimationFrame(tick);
		if (!muted && !slow) void sound(false);
	}
	function reset() {
		pause();
		elapsed = 0;
		phase = 0;
		audioError = false;
	}
	function selectSpeed(value: SirenSpeed, sliding = false) {
		if (speed === value) return;
		const now = performance.now();
		const time = playing ? modelTime(now) : elapsed;
		const progress = speed && value ? time / length : 0;
		const changedVehicle = flight !== value >= airplaneFrom;
		if (reference && changedVehicle) stopTone();
		// Keep the position and current ring phase while comparing different speeds.
		const cycle = time * ringRate(speed, emphasize) + phase;
		speed = value;
		elapsed = progress * duration(value);
		phase = cycle - elapsed * ringRate(value, emphasize);
		if (!playing) return;
		startTime = now - (elapsed * 1000) / rate;
		if (!muted && !slow && (changedVehicle || !sliding || !liveTone)) void sound(false, sliding);
	}
	function toggleEmphasis() {
		phase += elapsed * (ringRate(speed, emphasize) - ringRate(speed, !emphasize));
		emphasize = !emphasize;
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

<figure id="siren-pass" class="lab experiment" aria-labelledby="siren-title">
	<figcaption>
		<h3 id="siren-title">{flight ? '비행기 엔진음' : '구급차 사이렌'}</h3>
		<span class="speed-value">시속 <strong>{speed.toLocaleString('ko-KR')}</strong> km</span>
	</figcaption>
	<div class="stage" class:ready>
		<SirenScene {speed} elapsed={sceneTime} {emphasize} {hz} {phase} />
		{#if ready}
			<div class="speed-rail">
				<div class="ticks" aria-hidden="true">
					<span>1,000</span><span>500</span><span>0</span>
				</div>
				<input
					type="range"
					aria-label="시속 조절"
					aria-orientation="vertical"
					aria-valuetext={`시속 ${speed}km`}
					min="0"
					max={maxSpeed}
					step={speedStep}
					value={speed}
					style:--fill={`${(speed / maxSpeed) * 100}%`}
					oninput={(event) => selectSpeed(event.currentTarget.valueAsNumber, true)}
				/>
			</div>
		{/if}
		<div class="wave-note" class:stationary={!speed}>
			<span class="behind">뒤쪽 · {speed ? '듬성듬성' : '같은 간격'}</span>
			<span class="ahead">앞쪽 · {speed ? '촘촘' : '같은 간격'}</span>
		</div>
	</div>
	{#if ready}
		<div class="settings">
			{#if speed >= airplanePreset}
				<span class="ratio">실제 간격 비율</span>
			{:else}
				<label class="emphasis">
					<input type="checkbox" checked={emphasize} onchange={toggleEmphasis} />
					간격 차이 {factorLabel}배 강조
				</label>
			{/if}
			<div class="choices" role="group" aria-label="시속 바로 선택">
				{#each speeds as option (option)}
					<button aria-pressed={speed === option} onclick={() => selectSpeed(option)}>
						{#if option === airplanePreset}
							<span class="sr-only">비행기</span>
							<svg
								width="17"
								height="17"
								viewBox="0 0 24 24"
								aria-hidden="true"
								fill="currentColor"
							>
								<path
									d="M22 2q-2-1-4 1l-5 5L3 6 1 8l9 4-5 6-3-.4-1 1 4 1 1 4 1-1-.4-3 6-5 4 9 2-2-2-10 5-5q2-2 1-4Z"
								/>
							</svg>
						{/if}
						{#if option}<span class="speed-prefix">시속</span> {option}km{:else}정지{/if}
					</button>
				{/each}
			</div>
		</div>
	{:else}
		<p class="note">앞뒤 물결의 간격 차이를 {spacingMagnification}배로 키워 그렸어요.</p>
	{/if}
	<div class="readings">
		<div>
			<span>{flight ? '비행기가' : '차가'} 내는 소리</span><strong>높이가 일정해요</strong>
			<span class="frequency">{emittedHz(speed)} Hz</span>
		</div>
		<div>
			<span>{flight ? '내가' : '길옆에서'} 듣는 소리</span><strong
				class="heard"
				class:high={tone === 'high'}
				class:low={tone === 'low'}>{pitch}</strong
			>
			<span class="frequency">{Math.round(hz).toLocaleString('ko-KR')} Hz</span>
		</div>
	</div>
	{#if ready}
		<label class="progress"
			>지나가는 장면 <span>{Math.round((elapsed / length) * 100)}%</span>
			<input
				type="range"
				aria-label="지나가는 장면"
				min="0"
				max={length}
				step="any"
				value={elapsed}
				aria-valuetext={Math.round((elapsed / length) * 100) + '% · ' + pitch}
				oninput={(event) => {
					pause();
					elapsed = Number(event.currentTarget.value);
				}}
			/>
		</label>
		<div class="controls">
			<button class="play" onclick={() => (playing ? pause() : play())}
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
				움직임을 5배 더 느리게 봐요. 소리도 들으려면 ‘물결 천천히 보기’를 꺼 보세요.
			</p>
		{:else if speed > 120}
			<p class="note">
				너무 빨리 지나가서 {length.toFixed(2)}초를 {(length / rate).toFixed(1)}초로 늘려 보여 줘요.
				음높이는 그대로예요.
			</p>
		{/if}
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
			구급차가 경주차만큼 빨리 달린다고 상상해 보세요. 시속 {airplaneFrom}km부터는 비행기로 바뀌고
			엔진음이 들려요. 둘 다 실험을 위해 만든 소리예요. ‘기준 소리 듣기’를 누르면 지금 고른 차나
			비행기가 가만히 있을 때의 소리가 나요.
		</p>
		<p>
			차와 비행기는 왼쪽 100m에서 오른쪽 100m까지 움직여요. 듣는 곳은 그 길에서 옆으로 10m 떨어져
			있어요. 바람 없는 약 20℃의 공기에서 소리는 1초에 343m를 가요. 지금 귀에 닿은 소리가 처음 나온
			위치로 음높이를 계산해요. 시속을 바꾸면 처음부터 그 빠르기로 움직였다고 보고 계산해요.
		</p>
		<p>
			{#if factor > 1}
				그림에서만 물결을 천천히 그려 앞뒤 간격의 차이를 약 {factorLabel}배로 키웠어요. 시속 120km를
				넘으면 강조를 조금씩 줄여요. 시속 {airplanePreset}km부터는 실제 비율로 보여 줘요.
				{#if ready}강조를 끄면 지금도 실제 비율을 볼 수 있어요.{/if}
			{:else}
				물결이 퍼지는 빠르기와 {flight ? '비행기가' : '차가'} 움직이는 빠르기를 실제 비율로 보여 줘요.
				기준음이 {crestStride(speed)}번 떨릴 때마다 선을 하나 그려요.
			{/if}
			들리는 음은 언제나 실제 소리의 빠르기로 계산해요.
		</p>
		<p>
			이 장면에서 기준음은 {emittedHz(speed)}Hz, 귀에 도착하는 음은 약 {hz.toFixed(1)}Hz예요.
			Hz(헤르츠)는 1초 동안 떨리는 횟수예요. 지나가는 느낌이 나도록 소리의 크기와 방향도 조절했어요.
			차와 비행기, 사람은 알아보기 쉽게 키웠어요.
			<a href="#source-siren-doppler">음높이 계산의 근거 ↗</a>
		</p>
	</details>
</figure>

<style>
	.lab {
		margin: 24px 0;
		padding: clamp(16px, 3vw, 28px);
	}
	figcaption {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: baseline;
		gap: 4px 8px;
		margin: 0 0 16px;
	}
	h3 {
		margin: 0;
		font-size: clamp(19px, 3vw, 24px);
	}
	.speed-value {
		margin-inline-start: auto;
		white-space: nowrap;
		font-size: 14px;
		color: #ffcf96;
	}
	.speed-value strong {
		font-size: clamp(22px, 3.8vw, 29px);
		font-variant-numeric: tabular-nums;
	}
	.stage {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}
	.stage.ready {
		grid-template-columns: minmax(0, 1fr) 85px;
		column-gap: 11px;
	}
	.stage :global(svg) {
		aspect-ratio: 2.38;
		align-self: center;
	}
	.speed-rail {
		grid-column: 2;
		grid-row: 1;
		position: relative;
	}
	.speed-rail input {
		position: absolute;
		inset: 0 0 0 auto;
		height: 100%;
		width: 44px;
		margin: 0;
		padding: 0;
		appearance: none;
		writing-mode: vertical-lr;
		direction: rtl;
		background: transparent;
		touch-action: none;
		cursor: ns-resize;
	}
	.speed-rail input::-webkit-slider-runnable-track {
		width: 7px;
		border-radius: 7px;
		background: linear-gradient(to top, #ffca87 var(--fill), #52777d var(--fill));
	}
	.speed-rail input::-webkit-slider-thumb {
		appearance: none;
		width: 21px;
		height: 21px;
		margin-left: -7px;
		border-radius: 50%;
		background: #ffca87;
		border: 2px solid #102e36;
		box-shadow: 0 0 0 1.5px #ffca87;
	}
	.speed-rail input::-moz-range-track {
		width: 7px;
		border-radius: 7px;
		background: linear-gradient(to top, #ffca87 var(--fill), #52777d var(--fill));
	}
	.speed-rail input::-moz-range-thumb {
		width: 17px;
		height: 17px;
		border-radius: 50%;
		background: #ffca87;
		border: 2px solid #102e36;
		box-shadow: 0 0 0 1.5px #ffca87;
	}
	.ticks {
		position: absolute;
		inset: 3px 39px 3px 0;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		text-align: right;
		font-size: 13px;
		font-variant-numeric: tabular-nums;
		line-height: 1.15;
		color: #c8dedc;
	}
	.ticks span::after {
		content: '';
		display: inline-block;
		vertical-align: middle;
		width: 6px;
		height: 1px;
		margin-inline-start: 4px;
		background: #86a5a8;
	}
	.settings,
	.choices,
	.controls,
	.audio-controls {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
	}
	.settings {
		justify-content: space-between;
		gap: 0 12px;
		margin-block: 8px 16px;
	}
	.choices {
		margin-inline-start: auto;
	}
	.choices button {
		display: flex;
		justify-content: center;
		align-items: center;
		gap: 4px;
	}
	.ratio {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		font-size: 14px;
		color: #c8dedc;
	}
	.emphasis {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		min-height: 44px;
		cursor: pointer;
	}
	.emphasis input {
		width: 17px;
		height: 17px;
		margin: 0;
	}
	.lab .wave-note,
	.lab .note,
	.lab .model-notes {
		font-size: 14px;
		line-height: 1.65;
		color: #c8dedc;
	}
	.lab .wave-note {
		grid-column: 1;
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 4px;
		margin: 6px 0 0;
		font-weight: 650;
	}
	.behind,
	.heard.low {
		color: #8ae1e1;
	}
	.ahead,
	.heard.high {
		color: #ffca87;
	}
	.stationary span {
		color: #d0e3de;
	}
	.heard.high::before {
		content: '↑ ';
	}
	.heard.low::before {
		content: '↓ ';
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
	.readings .frequency {
		font-variant-numeric: tabular-nums;
	}
	.lab label {
		font-size: 14px;
	}
	.progress {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		margin: 18px 0 9px;
		row-gap: 5px;
	}
	.progress span {
		font-variant-numeric: tabular-nums;
	}
	.progress input {
		width: 100%;
		margin: 0;
		height: 32px;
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
	@media (max-width: 740px) {
		.speed-prefix {
			position: absolute;
			clip-path: inset(50%);
			width: 1px;
			height: 1px;
			white-space: nowrap;
			overflow: hidden;
		}
		.choices {
			display: grid;
			grid-template-columns: minmax(44px, 0.8fr) repeat(3, minmax(44px, 1fr)) minmax(56px, 1.32fr);
			flex: 1 0 100%;
			gap: 6px;
		}
		.lab .choices button {
			padding-inline: 2px;
			white-space: nowrap;
		}
	}
	@media (max-width: 620px) {
		.stage.ready {
			grid-template-columns: minmax(0, 1fr) 65px;
			column-gap: 5px;
		}
		.stage :global(svg) {
			aspect-ratio: 1.56;
		}
		.ticks {
			right: 38px;
			font-size: 12px;
			white-space: nowrap;
		}
		.ticks span::after {
			display: none;
		}
		.settings {
			margin-top: 0;
		}
	}
	@media (max-width: 420px) {
		.lab .wave-note {
			font-size: 12px;
		}
		.speed-value {
			font-size: 13px;
		}
		figcaption {
			margin-bottom: 12px;
		}
		.lab button {
			padding-inline: 8px;
		}
		.readings {
			gap: 6px;
		}
		.readings strong {
			font-size: 15px;
			word-break: keep-all;
		}
		.controls {
			gap: 4px;
		}
	}
	@media (max-width: 360px) {
		.stage :global(svg) {
			aspect-ratio: 1.31;
		}
		h3 {
			font-size: 16px;
		}
		.speed-value {
			font-size: 12px;
		}
		.speed-value strong {
			font-size: 19px;
		}
		.choices {
			gap: 4px;
		}
		.lab .choices button {
			gap: 2px;
			font-size: 12px;
		}
		.heard::before {
			display: none;
		}
	}
</style>
