<script lang="ts">
	import { onMount } from 'svelte';
	import {
		journey,
		tripTime,
		hoursPerScreenSecond,
		presetSpeeds,
		roadKm
	} from '$lib/data/moon-drive';
	import PlaybackIcon from './PlaybackIcon.svelte';
	import MoonRoad from './MoonRoad.svelte';

	let ready = $state(false);
	let speed = $state(100);
	let hours = $state(0);
	let playing = $state(false);
	let message = $state('');
	let trip = $derived(journey(speed, hours));
	const number = new Intl.NumberFormat('ko-KR');
	let frame = 0;
	let startedAt = 0;
	let startingHours = 0;

	function pause() {
		playing = false;
		cancelAnimationFrame(frame);
	}
	function goTo(value: number) {
		pause();
		const next = journey(speed, value);
		hours = next.elapsed;
		message = next.arrived
			? tripTime(next.totalHours) + ' 만에 도착했어요.'
			: value === 0
				? '출발점이에요.'
				: (value === 24 ? '하루 동안 ' : '30일 동안 ') + number.format(next.km) + 'km를 왔어요.';
	}
	function advance(now: number) {
		const next = journey(
			speed,
			startingHours + (Math.max(0, now - startedAt) / 1000) * hoursPerScreenSecond
		);
		hours = next.elapsed;
		if (next.arrived) goTo(next.totalHours);
	}
	function tick(now: number) {
		advance(now);
		if (playing) frame = requestAnimationFrame(tick);
	}
	function toggle() {
		if (playing) {
			advance(performance.now());
			pause();
			return;
		}
		if (trip.arrived) hours = 0;
		startingHours = hours;
		startedAt = performance.now();
		message = '';
		playing = true;
		frame = requestAnimationFrame(tick);
	}
	function changeSpeed(value: number) {
		if (value === speed) return;
		speed = value;
		goTo(0);
	}
	onMount(() => {
		ready = true;
		const hidden = () => {
			if (document.hidden && playing) toggle();
		};
		document.addEventListener('visibilitychange', hidden);
		return () => {
			document.removeEventListener('visibilitychange', hidden);
			pause();
		};
	});
</script>

<figure id="moon-drive" aria-labelledby="drive-title">
	<figcaption><h3 id="drive-title">달까지, 얼마나 오래 달려야 할까?</h3></figcaption>
	<p class="note">달까지의 거리만큼 만든 상상의 길이에요. 차 밑의 점이 지금 위치예요.</p>
	<MoonRoad fraction={trip.fraction} />
	<div class="ends"><span>지구 · 0km</span><span>달 · {number.format(roadKm)}km</span></div>
	<dl>
		<div class="total">
			<dt>끝까지 걸리는 시간</dt>
			<dd>
				<strong>약 {Math.round(trip.totalHours / 24)}일</strong>
				<small>({tripTime(trip.totalHours)})</small>
			</dd>
		</div>
		<div>
			<dt>출발한 뒤 지난 시간</dt>
			<dd>{tripTime(trip.arrived ? trip.totalHours : Math.floor(trip.elapsed))}</dd>
		</div>
		<div>
			<dt>지나온 거리</dt>
			<dd>{number.format(Math.floor(trip.km))}km</dd>
		</div>
	</dl>
	{#if ready}
		<div class="speed">
			<label for="drive-speed">자동차의 빠르기</label><span>한 시간에 {speed}km씩 가요.</span>
			<input
				id="drive-speed"
				type="range"
				min="50"
				max="200"
				step="10"
				value={speed}
				aria-valuetext={'시속 ' + speed + 'km'}
				oninput={(event) => changeSpeed(Number(event.currentTarget.value))}
			/>
		</div>
		<div class="buttons" role="group" aria-label="빠르기 고르기">
			{#each presetSpeeds as option (option)}<button
					aria-pressed={speed === option}
					onclick={() => changeSpeed(option)}>시속 {option}km</button
				>{/each}
		</div>
		<div class="buttons playback">
			<button class="primary-control" onclick={toggle}
				><PlaybackIcon {playing} />{playing
					? '멈추기'
					: trip.arrived
						? '다시 출발하기'
						: hours
							? '이어 보기'
							: '출발하기'}</button
			>
			<button onclick={() => goTo(0)}>처음으로</button>
		</div>
		<p class="note">화면의 1초가 여행의 10일이에요.</p>
		<div class="buttons" role="group" aria-label="원하는 시점 보기">
			<button onclick={() => goTo(24)}>하루 뒤 보기</button><button onclick={() => goTo(30 * 24)}
				>30일 뒤 보기</button
			><button onclick={() => goTo(trip.totalHours)}>도착했을 때 보기</button>
		</div>
		<p class="message" role="status">{message}</p>
	{:else}
		<p>
			시속 100km로 하루 달리면 2,400km, 30일 달리면 72,000km를 와요. 160일 4시간 뒤에 길 끝에
			닿아요.
		</p>
	{/if}
	<details class="model-notes">
		<summary>이 실험은 어떻게 만들었나요?</summary>
		<p>
			지구와 달의 중심 사이 거리로 쓰는 대표값 384,400km를 길의 길이로 정했어요. 이 거리를 자동차의
			빠르기로 나누면 걸리는 시간이 나와요.
		</p>
		<p>
			거리 눈금의 간격은 일정해요. 지구와 달, 자동차 그림은 알아보기 쉽게 키웠어요. 달의 움직임과
			중력, 차가 속도를 내거나 쉬는 시간은 생략했어요. <a href="#source-moon-ld"
				>달 거리의 기준 보기 ↗</a
			>
		</p>
	</details>
</figure>

<style>
	figure {
		margin: 24px 0;
		padding: clamp(16px, 3vw, 28px);
		border-radius: 12px;
		background: #102e36;
		color: #f1f4ec;
	}
	h3 {
		margin: 0;
		font-size: clamp(19px, 3vw, 24px);
	}
	figure .note,
	.model-notes,
	figure .message {
		font-size: 14px;
		line-height: 1.65;
		color: #c9dedb;
	}
	figure .note {
		margin: 8px 0 12px;
	}
	.ends,
	.speed {
		display: flex;
		justify-content: space-between;
		gap: 4px 12px;
		flex-wrap: wrap;
		font-size: 14px;
	}
	.ends {
		padding-top: 4px;
		color: #cbdfdc;
	}
	dl {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 10px 16px;
		margin: 18px 0;
	}
	dt {
		font-size: 13px;
		color: #cbdfdc;
	}
	dd {
		margin: 0;
		font-weight: 650;
		font-size: clamp(17px, 2.5vw, 21px);
		font-variant-numeric: tabular-nums;
		line-height: 1.45;
	}
	.total {
		grid-column: 1/-1;
	}
	.total strong {
		color: #ffcc94;
		font-size: clamp(24px, 4vw, 32px);
	}
	.total small {
		font-size: 15px;
		font-weight: 500;
		display: inline-block;
	}
	.speed label {
		font-weight: 650;
	}
	.speed span {
		color: #cbdfdc;
	}
	input {
		width: 100%;
		height: 32px;
		margin: 0;
		accent-color: #f0c89c;
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 7px;
	}
	.playback {
		margin-top: 16px;
	}
	button {
		min-height: 44px;
		font: inherit;
		font-size: 14px;
		border: 1px solid #8ca9ac;
		background: transparent;
		color: inherit;
		border-radius: 5px;
		padding: 7px 12px;
		cursor: pointer;
	}
	button[aria-pressed='true'] {
		background: #d0e3de;
		color: #15333b;
	}
	.primary-control {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		background: #f3cfa4;
		color: #172e33;
		border-color: #f3cfa4;
	}
	figure .message {
		min-height: 1.65em;
		margin: 6px 0;
		color: #ffdbb2;
	}
	.model-notes {
		margin: 4px 0 0;
	}
	.model-notes summary {
		padding: 8px 0;
	}
	.model-notes a,
	.model-notes p {
		color: inherit;
	}
	:is(button, input, a, summary):focus-visible {
		outline: 3px solid #ffcf96;
		outline-offset: 3px;
	}
</style>
