<script lang="ts">
	import { onMount } from 'svelte';
	import PlaybackIcon from './PlaybackIcon.svelte';
	import BallOrbitDiagram from './BallOrbitDiagram.svelte';
	import {
		ballFlight,
		circularSpeed,
		earthKm,
		escapeSpeed,
		flightFrame,
		grazingSpeed,
		traceThrough,
		type FlightPoint
	} from '$lib/data/ball-orbit';
	let ready = $state(false),
		entry = $state('3'),
		speed = $state(3),
		fraction = $state(0),
		playing = $state(false),
		close = $state(false);
	let previous = $state.raw<{ speed: number; points: FlightPoint[] }[]>([]);
	const valid = $derived(
		entry.trim() !== '' &&
			Number.isFinite(Number(entry)) &&
			Number(entry) >= 0 &&
			Number(entry) <= 12
	);
	const flight = $derived(ballFlight(speed)),
		frame = $derived(flightFrame(flight, fraction)),
		trail = $derived(traceThrough(flight, frame));
	const seconds = $derived(Math.round(fraction * flight.duration));
	const altitude = $derived(
		Math.max(0, Math.round(Math.hypot(frame.point.x, frame.point.y) - earthKm))
	);
	const speedText = (v: number) => (v === circularSpeed ? '약 7.67' : String(v));
	const shape = {
		surface: '땅에 닿는 길',
		circle: '원형 궤도',
		ellipse: '타원 궤도',
		open: '계속 멀어지는 길'
	};
	const result = $derived(
		!valid
			? '속도를 다시 입력해 주세요.'
			: fraction === 0
				? '출발 준비'
				: fraction < 1
					? playing
						? '공이 날아가고 있어요.'
						: '멈춘 장면을 보고 있어요.'
					: flight.end === 'surface'
						? '공이 땅에 닿았어요.'
						: flight.end === 'lap'
							? flight.kind === 'circle'
								? '같은 높이로 한 바퀴를 돌았어요.'
								: '높이가 달라지며 한 바퀴를 돌았어요.'
							: flight.kind === 'open'
								? '공은 계속 멀어져요. 처음 6시간까지 살펴봤어요.'
								: '다시 돌아올 타원이에요. 처음 6시간까지 살펴봤어요.'
	);
	const playLabel = $derived(
		playing ? '잠깐 멈춤' : fraction === 1 ? '다시 보기' : fraction > 0 ? '계속 보기' : '공 보내기'
	);
	let animation = 0;
	function stop() {
		cancelAnimationFrame(animation);
		playing = false;
	}
	function seek(value: number) {
		stop();
		fraction = value;
	}
	function choose(value: string) {
		if (fraction > 0) {
			previous = [{ speed, points: trail }, ...previous.filter((h) => h.speed !== speed)].slice(
				0,
				3
			);
		}
		seek(0);
		entry = value;
		const v = Number(value);
		if (value !== '' && Number.isFinite(v) && v >= 0 && v <= 12) speed = v;
	}
	function toggle() {
		if (playing) {
			stop();
			return;
		}
		if (fraction >= 1) fraction = 0;
		const from = fraction,
			start = performance.now();
		const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
		playing = true;
		function tick(now: number) {
			const raw = from + Math.max(0, now - start) / 12000;
			if (raw >= 1) {
				seek(1);
				return;
			}
			fraction = reduced ? Math.max(from, Math.floor(raw * 24) / 24) : raw;
			animation = requestAnimationFrame(tick);
		}
		animation = requestAnimationFrame(tick);
	}
	onMount(() => {
		ready = true;
		return stop;
	});
</script>

<svelte:document
	onvisibilitychange={() => {
		if (document.hidden) stop();
	}}
/>
<figure class="lab" id="ball-orbit">
	<figcaption>공 하나로 찾는 지구 궤도</figcaption>
	<p class="setup">출발 높이 400km · 옆으로 출발 · 공기 저항 생략</p>
	{#if ready}
		<div class="speed-input">
			<label for="ball-orbit-speed">공을 보내는 처음 속도</label>
			<div>
				<input
					id="ball-orbit-speed"
					type="number"
					min="0"
					max="12"
					step="any"
					inputmode="decimal"
					value={entry}
					oninput={(e) => choose(e.currentTarget.value)}
					aria-describedby="speed-hint"
					aria-invalid={!valid}
				/> km/초
			</div>
		</div>
		<p id="speed-hint" class="hint">
			{valid
				? speed === 0
					? '옆으로 밀지 않고 공을 놓아요.'
					: `1초에 ${speedText(speed)}km를 가는 빠르기로 출발해요.`
				: '0에서 12 사이의 숫자를 입력해 주세요.'}
		</p>
		<div class="presets" role="group" aria-label="추천 출발 속도">
			{#each [3, 7.5, 7.6, circularSpeed, 9, 11] as choice (choice)}
				<button aria-pressed={valid && speed === choice} onclick={() => choose(String(choice))}
					>{choice === circularSpeed ? '원형 궤도에 맞추기 · 약 7.67' : choice} km/초</button
				>
			{/each}
		</div>
	{/if}
	<div class="viewer">
		<BallOrbitDiagram {flight} {frame} {trail} {previous} {close} />
		<div class="legend">
			<span class="travel">➜ 나아가는 방향</span><span class="gravity">⇢ 지구가 당기는 방향</span
			><span>○ 출발점</span>
		</div>
		{#if ready}
			<div class="views" role="group" aria-label="그림 확대">
				<button aria-pressed={!close} onclick={() => (close = false)}>경로 전체</button><button
					aria-pressed={close}
					onclick={() => (close = true)}>공 가까이</button
				>
			</div>
		{/if}
	</div>
	<div class="readings">
		<div>모형 속 경과 시간<strong>{Math.floor(seconds / 60)}분 {seconds % 60}초</strong></div>
		<div>지표면에서 높이<strong>{altitude.toLocaleString('ko-KR')} km</strong></div>
		<div>
			지금 움직이는 빠르기<strong>{valid ? frame.speedKmS.toFixed(2) + ' km/초' : '—'}</strong>
		</div>
	</div>
	<p class="status" role="status">
		{#if valid && fraction > 0}<b>{shape[flight.kind]}</b> ·
		{/if}{result}
	</p>
	{#if ready}
		<div class="controls">
			<button class="play" disabled={!valid} onclick={toggle}
				><PlaybackIcon {playing} />{playLabel}</button
			>
			<button onclick={() => seek(0)} disabled={fraction === 0 && !playing}>처음으로</button>
		</div>
		<label class="range"
			>시간 막대<input
				aria-label="시간 막대"
				aria-valuetext={`${Math.floor(seconds / 60)}분 ${seconds % 60}초`}
				type="range"
				min="0"
				max="1000"
				step="1"
				value={fraction * 1000}
				disabled={!valid}
				oninput={(e) => seek(Number(e.currentTarget.value) / 1000)}
			/></label
		>
		<p class="hint">
			한 실험을 약 12초로 빠르게 보여줘요. 공이 가는 길마다 모형 속에서 흐르는 시간은 달라요.
		</p>
		{#if previous.length}
			<div class="history">
				<span>이전에 본 길 · 출발 속도</span>{#each previous as old, i (old.speed)}<span
						class={'line line-' + i}>{speedText(old.speed)} km/초</span
					>{/each}<button onclick={() => (previous = [])}>이전 길 지우기</button>
			</div>
		{/if}
	{:else}<p>
			3km/초로 보낸 공은 땅에 닿아요. 약 7.67km/초의 원형 궤도에서는 400km 높이를 유지하며 약 92분
			만에 출발점으로 돌아와요. 9km/초에서는 길쭉한 타원을 그려요.
		</p>{/if}
	<details class="speed-guide">
		<summary>어떤 빠르기부터 땅에 닿지 않고 한 바퀴 돌까요?</summary>
		<div
			class="speed-bands"
			aria-hidden="true"
			style:--touch={`${(grazingSpeed / 12) * 100}%`}
			style:--escape={`${(escapeSpeed / 12) * 100}%`}
		>
			<span>0</span><span>출발 속도</span><span>12 km/초</span>
		</div>
		<dl>
			<dt>땅에 닿는 길</dt>
			<dd>
				지구 반대편에서 땅을 스치는 빠르기는 약 {grazingSpeed.toFixed(6)}km/초예요. 이보다 느리면 그
				전에 땅에 닿아요.
			</dd>
			<dt>지구를 도는 길</dt>
			<dd>
				땅을 스치는 빠르기보다 빠르고 탈출 속도보다 느리면 땅에 닿지 않고 돌아요. 그중 약 {circularSpeed.toFixed(
					6
				)}km/초에서 원형 궤도가 돼요.
			</dd>
			<dt>계속 멀어지는 길</dt>
			<dd>
				탈출 속도는 약 {escapeSpeed.toFixed(6)}km/초예요. 꼭 그 빠르기이거나 그보다 빠르면 공이 다시
				돌아오지 않아요.
			</dd>
		</dl>
		<p>
			숫자는 반올림했어요. 모두 높이 400km에서 옆으로 보낸 공의 모형값이에요. 실제로는 낮은 궤도에서
			공기 저항을 받아 높이가 점점 낮아질 수 있어요.
		</p>
	</details>
	<details class="model-notes">
		<summary>이 체험은 어떤 모형인가요?</summary>
		<p>
			지구를 반지름 6,371km인 둥근 공으로 두었어요. 처음 속도와 비행 중 빠르기는 모두 지구 중심을
			기준으로 해요. 지구 자전, 지형, 대기 저항, 달과 태양의 영향은 생략했어요. 그림의 공은 보기
			쉽게 키웠고 계산에서는 한 점으로 보았어요.
		</p>
		<p>
			출발점은 지구 중심에서 6,771km 떨어져 있어요. 지구의 중력 매개변수를 μ, 중심까지 거리를 r이라
			하면 원형 궤도 속도는 √(μ/r), 한 바퀴 시간은 2π√(r³/μ)예요. 원형 버튼은 반올림하기 전의 값으로
			계산해요. <a href="#source-ball-circle">계산의 근거 ↗</a>
		</p>
		<p>
			두 화살표는 방향을 보여줘요. 나아가는 방향은 공의 움직임, 지구가 당기는 방향은 중력을 뜻해요.
			경로 전체는 지금까지 비교한 길이 모두 들어오도록 축척을 맞춰요. 공 가까이에서는 같은 장면을
			확대해 공을 따라가요.
		</p>
	</details>
</figure>

<style>
	.lab {
		margin: 28px 0;
		padding: clamp(16px, 4vw, 28px);
		border-radius: 12px;
		color: #f4f6ef;
		background: #112f37;
		font-variant-numeric: tabular-nums;
	}
	figcaption {
		font-size: clamp(20px, 3vw, 24px);
		font-weight: 700;
	}
	.lab p {
		color: #d3e1de;
		font-size: 14px;
		line-height: 1.7;
		margin: 8px 0 12px;
	}
	.lab .setup,
	.lab .hint,
	.legend,
	.history {
		font-size: 13px;
		color: #c6d8d7;
	}
	.speed-input,
	.speed-input > div,
	.presets,
	.controls,
	.views,
	.legend,
	.history {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 6px 10px;
	}
	.speed-input {
		margin-top: 18px;
		font-size: 15px;
		font-weight: 650;
	}
	.speed-input input {
		font: inherit;
		font-variant-numeric: tabular-nums;
		color: #162f37;
		background: #f0f4ee;
		border: 1px solid #bad0cc;
		border-radius: 4px;
		padding: 6px 9px;
		width: 9.5em;
		min-height: 42px;
	}
	button {
		min-height: 44px;
		padding: 7px 10px;
		border: 1px solid #92adac;
		border-radius: 5px;
		background: transparent;
		color: #f3f5ee;
		font: inherit;
		font-size: 13px;
	}
	button:disabled {
		opacity: 0.55;
	}
	button[aria-pressed='true'],
	button.play {
		background: #f0cca2;
		color: #19303a;
		border-color: #f0cca2;
	}
	.viewer {
		margin: 16px 0 8px;
		background: #102c36;
		border: 1px solid #527278;
		border-radius: 8px;
		overflow: hidden;
	}
	.legend,
	.views {
		padding: 0 12px 10px;
	}
	.legend {
		gap: 5px 14px;
	}
	.travel {
		color: #fbcb92;
	}
	.gravity {
		color: #96e2ee;
	}
	.views button {
		min-height: 44px;
	}
	.readings {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 8px;
		padding: 10px 0 0;
		color: #d3e1de;
		font-size: 13px;
	}
	.readings strong {
		display: block;
		color: #ffe0b8;
		font-size: clamp(18px, 3vw, 24px);
	}
	@media (max-width: 480px) {
		.readings {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.readings > :first-child {
			grid-column: 1 / -1;
			display: flex;
			align-items: baseline;
			gap: 8px;
		}
	}
	.lab .status {
		min-height: 1.7em;
		color: #fff0d8;
	}
	.play {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		font-weight: 650;
	}
	.range {
		display: block;
		font-size: 14px;
		color: #d8e7e2;
		margin-top: 14px;
	}
	input[type='range'] {
		display: block;
		width: 100%;
		min-height: 44px;
		accent-color: #f2c99a;
		margin: 0;
	}
	.history {
		margin: 12px 0;
	}
	.line {
		display: inline-flex;
		align-items: center;
		gap: 4px;
	}
	.line::before {
		content: '';
		width: 16px;
		border-top: 2px dashed #93c8b5;
	}
	.line-1::before {
		border-color: #c6afd4;
		border-top-style: dotted;
	}
	.line-2::before {
		border-color: #a1bdd4;
	}
	details {
		border: 0;
		padding: 0;
		color: #cedfdf;
		font-size: 13px;
		margin-top: 12px;
	}
	summary {
		min-height: 44px;
		align-content: center;
		cursor: pointer;
	}
	.lab details p {
		font-size: 13px;
	}
	.speed-guide {
		--surface-color: #f4c28d;
		--orbit-color: #93c8b5;
		--open-color: #c6afd4;
	}
	.speed-bands {
		display: flex;
		justify-content: space-between;
		padding-top: 10px;
		background: linear-gradient(
				to right,
				var(--surface-color) 0 var(--touch),
				var(--orbit-color) var(--touch) var(--escape),
				var(--open-color) var(--escape) 100%
			)
			top / 100% 5px no-repeat;
	}
	.speed-guide dt {
		font-weight: 700;
		color: var(--surface-color);
	}
	.speed-guide dt:nth-of-type(2) {
		color: var(--orbit-color);
	}
	.speed-guide dt:nth-of-type(3) {
		color: var(--open-color);
	}
	.speed-guide dd {
		margin: 2px 0 10px;
		line-height: 1.65;
	}
	a {
		color: inherit;
	}
</style>
