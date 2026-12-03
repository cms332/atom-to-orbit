<script lang="ts">
	import { onMount } from 'svelte';
	import PlaybackIcon from './PlaybackIcon.svelte';
	import JumpScene from './JumpScene.svelte';
	import { jumpTrajectories } from '$lib/data/gravity-jump';
	let earthCm = $state(30),
		seconds = $state(0),
		playbackRate = $state(1),
		playing = $state(false),
		ready = $state(false);
	let frame = 0;
	let modelStart = 0;
	let clockStart = 0;
	const paths = $derived(jumpTrajectories(earthCm));
	const end = $derived(Math.max(...paths.map((path) => path.flightSeconds)));
	const lastTick = $derived(Math.round(end * 100));
	const atEnd = $derived(seconds >= end);
	const action = $derived(
		playing ? '일시정지' : seconds > 0 && !atEnd ? '계속 보기' : '동시에 점프!'
	);
	const status = $derived(
		atEnd
			? '세 사람 모두 착지했어요.'
			: playing
				? '세 사람이 함께 출발했어요.'
				: seconds > 0
					? '멈춘 장면이에요.'
					: '같은 빠르기로 위를 향해 출발해요.'
	);
	function stop() {
		cancelAnimationFrame(frame);
		playing = false;
	}
	function seek(value: number) {
		stop();
		seconds = value;
	}
	function selectHeight(value: number) {
		seek(0);
		earthCm = value;
	}
	function modelTime(now: number) {
		return modelStart + (Math.max(0, now - clockStart) / 1000) * playbackRate;
	}
	function changeRate(rate: number) {
		if (playing) {
			const now = performance.now();
			modelStart = modelTime(now);
			clockStart = now;
		}
		playbackRate = rate;
	}
	function toggle() {
		if (playing) {
			stop();
			return;
		}
		if (atEnd) seconds = 0;
		const from = seconds;
		modelStart = from;
		clockStart = performance.now();
		const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
		playing = true;
		function update(now: number) {
			const time = modelTime(now);
			if (time >= end) {
				seconds = end;
				stop();
				return;
			}
			seconds = reduced ? Math.max(from, Math.floor(time * 4) / 4) : time;
			frame = requestAnimationFrame(update);
		}
		frame = requestAnimationFrame(update);
	}
	onMount(() => {
		ready = true;
		const media = matchMedia('(prefers-reduced-motion: reduce)');
		media.addEventListener('change', stop);
		return () => {
			stop();
			media.removeEventListener('change', stop);
		};
	});
</script>

<svelte:document
	onvisibilitychange={() => {
		if (document.hidden) stop();
	}}
/>
<figure class="jump-lab" id="gravity-jump">
	<figcaption><h3>지구 · 달 · 화성 점프 비교</h3></figcaption>
	<p class="guide">발밑을 따라가 보세요. 세 곳의 1m 눈금은 간격이 같아요.</p>
	<JumpScene {paths} time={seconds} />
	{#if ready}
		<div class="controls">
			<label for="jump-height">지구에서 뛰는 높이 <b>{earthCm}cm</b></label>
			<input
				id="jump-height"
				type="range"
				min="10"
				max="60"
				step="5"
				value={earthCm}
				aria-valuetext={earthCm + '센티미터'}
				oninput={(e) => selectHeight(+e.currentTarget.value)}
			/>
			<div class="actions">
				<button class="play" onclick={toggle}><PlaybackIcon {playing} />{action}</button>
				<button
					onclick={() => {
						selectHeight(30);
						changeRate(1);
					}}>처음으로</button
				>
				<label class="speed-picker">
					재생 속도
					<select value={playbackRate} onchange={(e) => changeRate(Number(e.currentTarget.value))}>
						<option value={1}>실제 속도 (1배속)</option>
						<option value={0.25}>천천히 (0.25배속)</option>
					</select>
				</label>
			</div>
			<label for="jump-clock">점프한 뒤 지난 시간 <b>{seconds.toFixed(2)}초</b></label>
			<input
				id="jump-clock"
				type="range"
				min="0"
				max={lastTick}
				step="1"
				value={Math.round(seconds * 100)}
				aria-valuetext={seconds.toFixed(2) + '초'}
				oninput={(e) => {
					const tick = +e.currentTarget.value;
					seek(tick === lastTick ? end : tick / 100);
				}}
			/>
			<div class="time-ends"><span>출발</span><span>마지막 착지 · {end.toFixed(2)}초</span></div>
			<div class="scene-link"><button onclick={() => seek(1.2)}>1.2초 장면 보기</button></div>
		</div>
	{/if}
	<p class="observation" role="status">{status}</p>
	<table>
		<caption>지구에서 {earthCm}cm 뛸 때의 비교</caption>
		<thead
			><tr
				><th scope="col">장소</th><th scope="col">최고 높이</th><th scope="col">공중에 머문 시간</th
				></tr
			></thead
		>
		<tbody
			>{#each paths as path (path.id)}<tr
					><th scope="row">{path.name}</th><td
						>{path.peakMeters >= 1
							? path.peakMeters.toFixed(2) + 'm'
							: Math.round(path.peakMeters * 100) + 'cm'}</td
					><td>{path.flightSeconds.toFixed(2)}초</td></tr
				>{/each}</tbody
		>
	</table>
	<details class="model-notes">
		<summary>점프 높이와 시간은 어떻게 계산했나요?</summary>
		<p>
			공기의 저항은 생략하고, 땅을 떠난 자리와 착지한 자리의 높이는 같게 두었어요. 발밑의 0m 선부터
			얼마나 올라갔는지 재요. 우주복을 입은 사람 그림은 세 곳 모두 같은 자세예요.
		</p>
		<p>
			중력가속도 g는 지구 9.8, 달 1.62, 화성 3.71m/s²예요. 지구의 최고 높이 H를 미터로 바꿔 출발
			속도 v = √(2 × 9.8 × H)를 구해요. 이 속도가 세 곳에서 같아요.
		</p>
		<p>
			t초 뒤 높이는 vt − gt²/2, 최고 높이는 v²/(2g), 착지까지 걸리는 시간은 2v/g예요. 천천히
			보기에서는 점프의 1초를 화면에서 4초에 걸쳐 보여줘요. 어느 쪽으로 보아도 표의 높이와 시간은
			같아요. 숫자는 보여줄 때만 반올림해요. <a href="#source-jump-physics">계산의 근거 ↗</a>
		</p>
	</details>
</figure>

<style>
	.jump-lab {
		background: #102d35;
		color: #f4f6f2;
		padding: clamp(15px, 3.5vw, 28px);
		border-radius: 12px;
		margin: 24px 0;
		scroll-margin-top: 18px;
	}
	h3 {
		font-size: clamp(20px, 3vw, 24px);
		margin: 0;
		line-height: 1.4;
	}
	.jump-lab p {
		font-size: 14px;
		line-height: 1.7;
		color: #c7dbdc;
		margin: 12px 0;
	}
	.jump-lab .guide {
		margin: 6px 0 18px;
	}
	.controls {
		margin-top: 24px;
	}
	label {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 8px;
		font-size: 15px;
	}
	label b {
		color: #f3d3ac;
		font-variant-numeric: tabular-nums;
	}
	input {
		width: 100%;
		display: block;
		margin: 0;
		min-height: 44px;
		accent-color: #f0cda3;
	}
	input:focus-visible {
		outline: 2px solid #eecb9e;
		outline-offset: -2px;
	}
	.actions {
		display: flex;
		gap: 8px;
		flex-wrap: wrap;
		margin: 0 0 20px;
	}
	.speed-picker {
		align-items: center;
		font-size: 14px;
	}
	.speed-picker select {
		min-height: 44px;
		padding-inline: 8px;
		border: 1px solid #84a5a7;
		border-radius: 5px;
		background: #102d35;
		color: #eef5f1;
		font: inherit;
	}
	button {
		color: #eef5f1;
		background: none;
		border: 1px solid #84a5a7;
		min-height: 44px;
		border-radius: 5px;
		padding: 7px 13px;
		font: inherit;
		font-size: 14px;
		cursor: pointer;
	}
	.play {
		background: #edcda8;
		color: #172e36;
		border-color: #edcda8;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		min-width: 130px;
	}
	.time-ends {
		display: flex;
		justify-content: space-between;
		font-size: 12px;
		color: #cadada;
	}
	.scene-link button {
		padding: 0;
		color: #d0e7e5;
		border: 0;
		text-decoration: underline;
		text-underline-offset: 4px;
	}
	.jump-lab .observation {
		color: #f4d7ae;
		margin: 8px 0 20px;
	}
	table {
		width: 100%;
		background: #102d35;
		color: #f4f6f2;
		border-spacing: 0;
		font-variant-numeric: tabular-nums;
		font-size: 14px;
	}
	caption {
		color: #f4f6f2;
		text-align: left;
		font-weight: 650;
		padding: 0 0 8px;
	}
	th,
	td {
		background: transparent;
		text-align: right;
		padding: 6px 2px;
		border: 0;
	}
	th:first-child {
		text-align: left;
	}
	thead th {
		font-size: 13px;
		font-weight: 500;
		color: #c9dada;
		border-bottom: 1px solid #526b70;
	}
	.jump-lab .model-notes {
		border: 0;
		margin: 14px 0 0;
	}
	summary {
		cursor: pointer;
		min-height: 44px;
		padding: 10px 0;
		font-size: 14px;
	}
	.jump-lab details a {
		color: #d1e8e6;
	}
</style>
