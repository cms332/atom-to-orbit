<script lang="ts">
	import { onMount } from 'svelte';
	import PlaybackIcon from './PlaybackIcon.svelte';
	import TrainJumpScene from './TrainJumpScene.svelte';
	import { trainJump, trainJumpAt, trainSpeedsKmh } from '$lib/data/train-jump';

	let speedKmh = $state<number>(18),
		seconds = $state(0),
		playing = $state(false),
		ready = $state(false);
	const duration = trainJump.flightSeconds;
	const scenes = [
		{ label: '출발', time: 0 },
		{ label: '가장 높은 순간', time: trainJump.peakTime },
		{ label: '착지', time: duration }
	];
	const moment = $derived(trainJumpAt(speedKmh, seconds));
	const landed = $derived(seconds >= duration);
	const action = $derived(
		playing ? '잠깐 멈춤' : landed ? '다시 보기' : seconds > 0 ? '계속 보기' : '점프 보기'
	);
	const status = $derived(
		landed
			? '착지 순간을 멈춰 보고 있어요.'
			: moment.phase === '최고점'
				? '가장 높은 순간 · 위아래 빠르기 0m/s'
				: moment.phase
	);
	let frame = 0;
	function stop() {
		cancelAnimationFrame(frame);
		playing = false;
	}
	function seek(t: number) {
		stop();
		seconds = t;
	}
	function selectSpeed(speed: number) {
		if (speed !== speedKmh) {
			seek(0);
			speedKmh = speed;
		}
	}
	function toggle() {
		if (playing) {
			stop();
			return;
		}
		if (landed) seconds = 0;
		const from = seconds,
			start = performance.now();
		const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
		playing = true;
		function tick(now: number) {
			const t = from + Math.max(0, now - start) / 4000;
			if (t >= duration) {
				seek(duration);
				return;
			}
			seconds = reduced ? Math.max(from, (Math.floor((t / duration) * 8) * duration) / 8) : t;
			frame = requestAnimationFrame(tick);
		}
		frame = requestAnimationFrame(tick);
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
<figure class="lab" id="train-jump">
	<figcaption>같은 순간, 두 친구의 눈</figcaption>
	<p>
		허리의 점은 사람을, 바닥의 동그라미는 뛰어오른 자리를 표시해요. 땅에 꽂힌 깃발도 찾아보세요.
	</p>
	{#if ready}
		<div class="speeds" role="group" aria-label="기차 속도">
			<span>기차 속도</span>
			{#each trainSpeedsKmh as speed (speed)}
				<button aria-pressed={speed === speedKmh} onclick={() => selectSpeed(speed)}
					>{speed === 0 ? '정지' : `시속 ${speed}km`}</button
				>
			{/each}
		</div>
	{/if}
	<p class="note">
		{speedKmh === 0
			? '승강장에서 보면 사람도 기차도 앞으로 가는 빠르기가 0m/s예요.'
			: `승강장 그림의 화살표는 앞으로 가는 빠르기를 보여줘요. 뛰기 전부터 사람과 기차는 똑같이 1초에 ${moment.horizontalSpeedMS}m씩 가요.`}
	</p>
	<div class="scenes">
		{#each [true, false] as inside (inside)}
			<div class="scene">
				<h4>{inside ? '기차 안에서 보면' : '승강장에서 보면'}</h4>
				<TrainJumpScene {inside} {moment} showSpeed={!inside} />
				<p>
					{inside ? '바닥 동그라미에서' : '땅의 깃발에서'}
					<strong>{(inside ? moment.cabinMeters : moment.groundMeters).toFixed(2)} m</strong>
				</p>
			</div>
		{/each}
	</div>
	<p class="note">
		선은 허리의 점이 지나온 길이에요. 두 그림 모두 위아래 움직임을 똑같이 확대했어요.
	</p>
	<div class="reading">
		<span role="status">{status}</span><span
			>올라온 높이 <strong>{Math.round(moment.heightMeters * 100)} cm</strong></span
		>
	</div>
	{#if ready}
		<div class="controls">
			<button class="play" onclick={toggle}><PlaybackIcon {playing} />{action}</button>
			<span>약 0.5초의 점프를 4배 느리게 봐요.</span>
		</div>
		<label
			>점프 시간 <strong>{seconds.toFixed(3)}초</strong>
			<input
				type="range"
				min="0"
				max="100"
				step="1"
				value={(seconds / duration) * 100}
				aria-label="점프 시간"
				aria-valuetext={`${seconds.toFixed(3)}초, ${moment.phase}`}
				oninput={(event) => seek(duration * (Number(event.currentTarget.value) / 100))}
			/>
		</label>
		<div class="presets" role="group" aria-label="점프 장면 선택">
			{#each scenes as scene (scene.label)}
				<button aria-pressed={seconds === scene.time} onclick={() => seek(scene.time)}
					>{scene.label}</button
				>
			{/each}
		</div>
	{:else}
		<p>
			30cm를 뛰는 약 반 초 동안 기차 안에서는 앞뒤로 0m 이동해요. 땅에서는 시속 18km일 때 약 2.5m,
			시속 36km일 때 약 5m 앞으로 가요.
		</p>
	{/if}
	<details class="model-notes">
		<summary>이 체험은 어떤 모형인가요?</summary>
		<p>
			수평인 곧은 선로에서 기차와 함께 움직이던 사람이 위로 뛰어요. 공기 저항, 차량의 흔들림과 자세
			변화는 생략했어요. 객실과 사람은 보기 쉽게 그린 모식도예요.
		</p>
		<p>
			중력가속도는 9.8m/s², 최고 높이는 0.30m예요. 위로 뛰는 속도를 u, 점프 후 시간을 t라고 하면
			높이는 ut − ½gt²예요. 약 0.247초에 가장 높고, 약 0.495초에 원래 높이로 돌아와요.
		</p>
		<p>
			땅에서 본 수평 이동 거리는 기차 속도 × 시간이에요. 사람과 바닥이 같은 거리만큼 가므로 기차
			안에서 본 앞뒤 이동은 0m예요. <a href="#source-train-relative">두 기준의 계산 근거 ↗</a>
		</p>
	</details>
</figure>

<style>
	.lab {
		margin: 28px 0;
		padding: clamp(16px, 3vw, 28px);
		border-radius: 12px;
		background: #102e37;
		color: #f4f6ef;
	}
	figcaption {
		font-size: 21px;
		font-weight: 700;
	}
	.lab p,
	.controls span,
	.note,
	label {
		color: #d0e2de;
		font-size: 14px;
		line-height: 1.75;
	}
	.lab p {
		margin: 8px 0 14px;
	}
	.speeds,
	.presets,
	.controls,
	.reading,
	.scene p,
	label {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 7px 10px;
	}
	.speeds {
		margin-top: 16px;
	}
	.speeds span {
		font-size: 14px;
		font-weight: 650;
	}
	button {
		min-height: 44px;
		padding: 7px 12px;
		border: 1px solid #94b0b2;
		border-radius: 5px;
		background: transparent;
		color: inherit;
		font-size: 14px;
	}
	button[aria-pressed='true'],
	.play {
		background: #f1cea1;
		color: #16303a;
		border-color: #f1cea1;
	}
	.scenes {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 18px;
		margin-top: 19px;
	}
	h4 {
		font-size: 16px;
		margin: 0 0 7px;
	}
	.lab .scene p,
	.reading,
	label {
		justify-content: space-between;
		font-variant-numeric: tabular-nums;
	}
	.lab .scene p {
		font-size: 13px;
		margin: 4px 0 0;
	}
	.lab strong {
		color: #fff4df;
	}
	.lab .note,
	.controls span {
		font-size: 13px;
	}
	.reading {
		font-size: 14px;
		margin: 16px 0 10px;
	}
	.play {
		display: inline-flex;
		align-items: center;
		gap: 8px;
	}
	label {
		margin: 12px 0 0;
		gap: 0;
	}
	input {
		width: 100%;
		min-height: 44px;
		margin: 0;
		accent-color: #eaca99;
	}
	details {
		color: #cee0dd;
		font-size: 13px;
		border: 0;
		padding: 0;
		margin-top: 10px;
	}
	summary {
		min-height: 44px;
		cursor: pointer;
		align-content: center;
	}
	.lab details p {
		font-size: 13px;
	}
	a {
		color: inherit;
	}
	@media (max-width: 600px) {
		.scenes {
			grid-template-columns: 1fr;
			gap: 10px;
		}
		.speeds {
			gap: 5px;
		}
		.speeds span {
			width: 100%;
		}
		.speeds button {
			padding: 6px 9px;
		}
	}
</style>
