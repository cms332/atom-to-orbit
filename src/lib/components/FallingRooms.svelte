<script lang="ts">
	import { onMount } from 'svelte';
	import PlaybackIcon from './PlaybackIcon.svelte';
	import { fallingRoom, fallModel } from '$lib/data/free-fall';
	let progress = $state(1),
		ready = $state(false),
		playing = $state(false);
	let frame = 0;
	const motion = $derived(fallingRoom(progress));
	const pixelsPerMeter = 70,
		ballBottom = 110,
		floor = 180,
		radius = 10;
	function stop() {
		cancelAnimationFrame(frame);
		playing = false;
	}
	function seek(value: number) {
		stop();
		progress = value;
	}
	function toggle() {
		if (playing) {
			stop();
			return;
		}
		if (progress >= 1) progress = 0;
		const start = performance.now() - progress * fallModel.playbackMs;
		playing = true;
		function tick(now: number) {
			progress = Math.min(1, (now - start) / fallModel.playbackMs);
			if (progress < 1) frame = requestAnimationFrame(tick);
			else stop();
		}
		frame = requestAnimationFrame(tick);
	}
	onMount(() => {
		progress = 0;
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
<figure class="fall-lab experiment" id="falling-rooms">
	<figcaption><h3>방도 함께 떨어지면, 공은 어떻게 될까요?</h3></figcaption>
	<p>
		두 공을 놓는 순간, 두 번째 방도 함께 떨어져요. <span class="ruler-note"
			>바깥 눈금은 움직이지 않아요.</span
		>
	</p>
	<div class="rooms">
		{#each [false, true] as falling (falling)}
			{@const shift = falling ? motion.distance * pixelsPerMeter : 0}
			{@const bottom =
				ballBottom + (falling ? motion.fallingBallBottom : motion.fixedBallBottom) * pixelsPerMeter}
			<figure data-room={falling ? 'falling' : 'fixed'}>
				<figcaption>{falling ? '함께 떨어지는 상상 속 방' : '제자리에 있는 방'}</figcaption>
				<svg
					viewBox="0 0 300 350"
					role="img"
					aria-label={falling
						? '바깥 눈금은 고정되고, 공과 방이 함께 내려가요. 공과 바닥 사이 간격은 1m예요.'
						: '고정된 방에서 공만 내려가 바닥에 닿아요.'}
				>
					<text x="34" y="22" fill="#b9cdd0" font-size="13">바깥 눈금 · 고정</text>
					<path d="M40 40V325" stroke="#78989e" />
					{#each [40, 75, 110, 145, 180, 215, 250, 285, 320] as y (y)}<path
							d={`M34 ${y}h12`}
							stroke="#78989e"
						/>{/each}
					<g transform={`translate(0 ${shift})`} data-room-body>
						<path d="M70 180V45H230V180" fill="#173d46" stroke="#82a6ac" stroke-width="2" />
						<path data-floor d="M70 180H230" stroke="#ecf1ef" stroke-width="4" />
						<path d="M70 188H230" stroke="#82a6ac" />
					</g>
					<circle data-ball cx="150" cy={bottom - radius} r={radius} fill="#efc99b" />
					<path
						d={`M248 ${bottom}h10M253 ${bottom}V${floor + shift}M248 ${floor + shift}h10`}
						stroke="#efc99b"
						stroke-width="2"
					/>
				</svg>
				<p class="gap">
					공과 바닥 사이 <strong
						>{falling ? '1.00' : (1 - motion.fixedBallBottom).toFixed(2)}m</strong
					>
				</p>
				<p class="result">
					{falling
						? '공과 바닥의 간격이 그대로예요.'
						: motion.fixedBallBottom >= 1
							? '바닥이 공을 받쳐 줘요.'
							: '공이 바닥에 가까워져요.'}
				</p>
			</figure>
		{/each}
	</div>
	{#if ready}
		<div class="controls">
			<button class="play" onclick={toggle}
				><PlaybackIcon {playing} />{playing
					? '일시정지'
					: progress === 0
						? '공 놓기'
						: progress === 1
							? '다시 보기'
							: '계속 보기'}</button
			>
			<button onclick={() => seek(0)}>처음으로</button>
		</div>
		<label
			>장면 진행 <span>모형 시간 {motion.time.toFixed(2)}초 / 0.60초</span><input
				type="range"
				min="0"
				max="1"
				step="0.001"
				value={progress}
				oninput={(e) => seek(+e.currentTarget.value)}
			/></label
		>
		<div class="controls steps" role="group" aria-label="장면 직접 선택">
			{#each ['처음', '중간', '마지막'] as name, i (name)}<button
					aria-pressed={progress === i / 2}
					onclick={() => seek(i / 2)}>{name}</button
				>{/each}
		</div>
	{/if}
	<p>0.6초 동안의 움직임을 천천히 보여줘요.</p>
	<p class="caption">
		고정된 방에서는 공이 바닥에 닿아요. 함께 떨어지는 방에서는 공이 방 안에 떠 보이지요.
	</p>
	<details class="model-notes">
		<summary>모형 설명과 계산</summary>
		<p>
			지표 근처의 짧은 자유낙하를 상상한 그림이에요. 실제 모형 시간 0.6초를 4초 동안 천천히 보여
			줘요. 공기의 방해와 바닥에 닿은 뒤 튀는 움직임은 생략했어요. 실제 우주정거장 실내에는 공기가
			있어요.
		</p>
		<p>
			처음 간격은 공의 아랫면부터 바닥까지 1m예요. 중력가속도를 9.8m/s²로 두고, 낙하 거리를 ½ × 9.8
			× 시간²으로 계산했어요. 왼쪽 공은 약 0.452초에 바닥에 닿아요. <a href="#source-float-fall"
				>계산 근거 ↗</a
			>
		</p>
	</details>
</figure>

<style>
	.fall-lab {
		margin: 32px 0;
		padding: 28px;
	}
	h3 {
		margin: 0 0 10px;
		font-size: 21px;
	}
	.fall-lab p {
		color: #c2d2d5;
		font-size: 14px;
		line-height: 1.8;
	}
	.ruler-note {
		display: none;
	}
	.rooms {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 16px;
		margin: 26px 0;
	}
	.rooms figure {
		margin: 0;
		min-width: 0;
	}
	.rooms figcaption {
		font-size: 15px;
		font-weight: 700;
		text-align: center;
	}
	svg {
		display: block;
		width: 100%;
	}
	.gap {
		display: flex;
		justify-content: space-between;
		gap: 8px;
		margin: 0;
	}
	strong {
		color: #efc99b;
		font-variant-numeric: tabular-nums;
	}
	.result {
		margin: 4px 0 0;
		color: #b9cdd0;
		font-size: 13px;
	}
	.controls {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
	button {
		display: inline-flex;
		align-items: center;
		gap: 8px;
	}
	label {
		display: block;
		margin: 20px 0 8px;
		font-size: 13px;
	}
	label span {
		float: right;
		font-variant-numeric: tabular-nums;
	}
	input {
		display: block;
		width: 100%;
		min-height: 44px;
		margin: 0;
	}
	.steps {
		margin-bottom: 22px;
	}
	.caption {
		font-size: 14px;
		line-height: 1.9;
	}
	details {
		border: 0;
		padding: 0;
		margin-top: 14px;
		font-size: 13px;
		color: #c2d2d5;
	}
	summary {
		cursor: pointer;
		padding: 10px 0;
		min-height: 44px;
	}
	a {
		color: inherit;
	}
	@media (max-width: 540px) {
		.fall-lab {
			padding: 20px 16px;
		}
		.ruler-note {
			display: inline;
		}
		svg text {
			display: none;
		}
		.rooms {
			column-gap: 12px;
			row-gap: 0;
			margin: 18px 0;
		}
		.rooms figure {
			display: grid;
			grid-row: span 4;
			grid-template-rows: subgrid;
		}
		.rooms figcaption {
			align-self: center;
			line-height: 1.5;
			word-break: keep-all;
			text-wrap: balance;
			font-size: 0.875rem;
		}
		.rooms svg {
			align-self: start;
		}
		.rooms .gap,
		.rooms .result {
			display: block;
			font-size: 0.8125rem;
			line-height: 1.55;
			text-align: center;
			text-wrap: balance;
		}
		.rooms strong {
			display: block;
			font-size: 1.125rem;
		}
		.steps button {
			flex: 1 1 auto;
		}
		label {
			margin: 16px 0 4px;
		}
		label span {
			float: none;
			display: block;
			margin-top: 6px;
		}
	}
</style>
