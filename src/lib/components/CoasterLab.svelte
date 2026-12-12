<script lang="ts">
	import { onMount } from 'svelte';
	import { firstTrack, jouleScale, runCoaster, speedScale, type Track } from '$lib/data/coaster';
	import CoasterRail from './CoasterRail.svelte';
	import PlaybackIcon from './PlaybackIcon.svelte';

	const stages = ['달려보기', '언덕 바꾸기', '에너지 보기', '마찰 비교', '출발 높이'] as const;
	let { prompt }: { prompt: string } = $props();
	let stageButtons = $state<HTMLDivElement>();
	type Stage = (typeof stages)[number];
	const hints: Record<Exclude<Stage, '달려보기'>, string> = {
		'언덕 바꾸기':
			'‘4.5m 언덕’을 고르고 ‘차를 놓아보기’를 눌러 보세요. 차가 깃발보다 높이 올라갈까요?',
		'에너지 보기': '‘출발’과 ‘바닥’을 번갈아 눌러 보세요. 막대의 색과 길이를 비교해 봐요.',
		'마찰 비교': '출발은 4m, 언덕은 3m로 맞췄어요. 마찰만 바꿔 두 번 달려 보세요.',
		'출발 높이':
			'출발 높이를 바꿔 보세요. 마찰이 있을 때 차가 어디까지 올라가는지 비교할 수 있어요.'
	};
	let ready = $state(false);
	let stage = $state<Stage>(stages[0]);
	let track = $state.raw<Track>(firstTrack);
	let slow = $state(false);
	let numbers = $state(false);
	let elapsed = $state(0);
	let playing = $state(false);
	let frame = 0;
	let previousTime = 0;
	type RecordPoint = { x: number; label: string };
	let records = $state<Partial<Record<'smooth' | 'rough', RecordPoint>>>({});
	const run = $derived(runCoaster(track));
	const point = $derived(run.at(elapsed));
	const ended = $derived(elapsed >= run.duration);
	const showEnergy = $derived(stage !== '달려보기' && stage !== '언덕 바꾸기');
	const adjustingStart = $derived(stage === '출발 높이');
	const comparison = $derived(stage === '마찰 비교');
	const previous = $derived(comparison ? records[track.friction ? 'smooth' : 'rough'] : undefined);
	const sections = $derived([
		{ name: '위치 에너지', key: 'position', value: point.potential },
		{ name: '운동 에너지', key: 'motion', value: point.kinetic },
		...(track.friction ? [{ name: '열로 바뀐 에너지', key: 'heat', value: point.heat }] : [])
	]);
	const snapshots = $derived([
		{ name: '출발', time: 0 },
		{ name: '바닥', time: run.floor.time },
		{ name: '다음 언덕', time: Math.min(run.duration, run.hill.time) }
	]);
	const feedback = $derived.by(() => {
		if (ended) {
			if (run.limit)
				return '차는 점점 느려지면서 꼭대기에 한없이 가까워져요. 아주 오랜 시간이 지나도 언덕을 넘어가지는 못해요.';
			if (run.passed) {
				if (adjustingStart)
					return '언덕을 넘었어요. 에너지 일부가 열로 바뀌고도 꼭대기에서 달릴 만큼 남았어요.';
				if (comparison)
					return '마찰 없이 3m 언덕을 넘었어요. ‘마찰 있음’을 고르고 같은 곳에서 다시 놓아 보세요.';
				if (stage === '달려보기')
					return '언덕을 넘었어요! 마찰이 없을 때는 바닥에서 가장 빨라져요. 이번에는 언덕을 더 높여 볼까요?';
				return '꼭대기에서도 달릴 만큼 빠르기가 남아 있었어요. 언덕을 넘어가는 순간을 보려고 그림을 멈췄어요.';
			}
			const reached = '여기까지 올라왔어요. ' + point.y.toFixed(2) + 'm에서 잠깐 멈춘 순간이에요. ';
			if (adjustingStart || comparison)
				return reached + '열로 바뀐 만큼 올라가는 데 쓸 수 있는 에너지가 줄었어요.';
			return reached + '출발 깃발과 높이가 같지요?';
		}
		if (playing) return '차가 움직이는 동안 높이와 빠르기를 비교해 보세요.';
		if (elapsed === run.floor.time)
			return (
				'바닥을 높이 0으로 정해서 위치 에너지가 0이에요. ' +
				(track.friction
					? '운동 에너지와 열로 바뀐 부분을 더해 보세요.'
					: '지금 운동 에너지가 가장 커요!')
			);
		if (elapsed === run.hill.time)
			return '꼭대기에 왔어요. 아직 달리고 있어요. ‘이어보기’를 눌러 어디로 가는지 살펴보세요.';
		if (elapsed > 0) return '시간만 멈췄어요. 차가 그 순간에 얼마나 빨랐는지 살펴보세요.';
		if (comparison && previous)
			return '같은 높이에서 마찰만 바꿨어요. 빈 동그라미는 앞서 달린 기록이에요.';
		return stage === '달려보기' ? prompt : hints[stage];
	});

	function pause() {
		cancelAnimationFrame(frame);
		playing = false;
	}

	function seek(time: number) {
		pause();
		elapsed = time;
		if (comparison && time >= run.duration) {
			records[track.friction ? 'rough' : 'smooth'] = {
				x: run.hill.x,
				label: run.passed ? track.hill + 'm 정상 통과' : '약 ' + run.end.y.toFixed(2) + 'm 도달'
			};
		}
	}

	function tick(now: number) {
		const dt = Math.max(0, now - previousTime) / 1000;
		previousTime = now;
		const next = elapsed + (slow ? dt / 2 : dt);
		if (next >= run.duration) {
			seek(run.duration);
			return;
		}
		elapsed = next;
		frame = requestAnimationFrame(tick);
	}

	function toggle() {
		if (playing) return pause();
		if (ended) elapsed = 0;
		playing = true;
		previousTime = performance.now();
		frame = requestAnimationFrame(tick);
	}

	function configure(next: Track) {
		seek(0);
		track = next;
	}

	function changeStage(next: Stage) {
		if (next === stage) return;
		const reuseHill =
			(next === '에너지 보기' || next === '언덕 바꾸기') &&
			(stage === '에너지 보기' || stage === '언덕 바꾸기');
		stage = next;
		records = {};
		configure(reuseHill ? track : { ...firstTrack, friction: next === '출발 높이' });
	}

	function adjustHill(value: number) {
		const hill = Math.min(5.5, Math.max(1, Math.round(value * 10) / 10));
		if (track.hill !== hill) configure({ ...track, hill });
	}

	onMount(() => {
		ready = true;
		const hide = () => {
			if (document.hidden) pause();
		};
		document.addEventListener('visibilitychange', hide);
		return () => {
			document.removeEventListener('visibilitychange', hide);
			cancelAnimationFrame(frame);
		};
	});
</script>

<figure id="coaster" class="coaster" aria-label="롤러코스터 실험">
	{#if ready}
		<div class="stages" role="group" aria-label="실험 장면" bind:this={stageButtons}>
			{#each stages as name (name)}
				{@const split = name.includes(' ') ? name.indexOf(' ') : 2}
				<button aria-label={name} aria-pressed={stage === name} onclick={() => changeStage(name)}
					>{name.slice(0, split)}<span>{name.slice(split)}</span></button
				>
			{/each}
		</div>
	{/if}
	<div class="conditions">
		<strong>출발 {track.start}m · 언덕 {track.hill}m</strong><span
			>모터 없음 · 마찰 {track.friction ? '있음' : '없음'}</span
		>
	</div>
	<div class="track">
		<CoasterRail
			{track}
			x={point.x}
			previousX={previous?.x}
			resultX={ended ? run.hill.x : undefined}
			setHill={stage === '언덕 바꾸기' && !playing && elapsed === 0 ? adjustHill : undefined}
		/>
	</div>
	<div class="readings">
		<div>높이 <strong data-height>{point.y.toFixed(2)}<small> m</small></strong></div>
		<div>빠르기 <strong data-speed>{point.speed.toFixed(2)}<small> m/s</small></strong></div>
		<div class="speed-track" aria-hidden="true">
			<span style:width={(100 * point.speed) / speedScale + '%'}></span>
		</div>
	</div>
	{#if ready}
		{#if showEnergy}
			<div class="energy">
				<div
					class="bar"
					role="img"
					aria-label={sections
						.map((part) => part.name + ' ' + part.value.toFixed(2) + 'J')
						.join(', ')}
				>
					{#each sections as part (part.key)}
						<span class={part.key} style:width={(100 * part.value) / jouleScale + '%'}></span>
					{/each}
				</div>
				<div class="legend">
					{#each sections as part (part.key)}
						<div>
							<i class={part.key}></i>{part.name}{#if numbers}<strong
									>{part.value.toFixed(2)}J</strong
								>{/if}
						</div>
					{/each}
				</div>
				<div class="options">
					<label><input type="checkbox" bind:checked={numbers} />숫자로 보기</label>
					{#if numbers}<span>합계 {(point.potential + point.kinetic + point.heat).toFixed(2)}J</span
						>{/if}
				</div>
			</div>
		{/if}

		{#if stage === '언덕 바꾸기' || adjustingStart}
			<div class="adjust">
				<label for="coaster-height">{adjustingStart ? '출발 높이' : '다음 언덕 높이'}</label>
				<input
					id="coaster-height"
					type="range"
					min={adjustingStart ? 2 : 1}
					max={adjustingStart ? 6 : 5.5}
					step="0.1"
					value={adjustingStart ? track.start : track.hill}
					aria-valuetext={(adjustingStart ? track.start : track.hill) + 'm'}
					oninput={(e) =>
						adjustingStart
							? configure({ ...track, start: e.currentTarget.valueAsNumber })
							: adjustHill(e.currentTarget.valueAsNumber)}
				/>
				<b>{(adjustingStart ? track.start : track.hill).toFixed(1)}m</b>
			</div>
			{#if !adjustingStart}
				<div class="choices" role="group" aria-label="언덕 높이 선택">
					{#each [3, 4, 4.5] as height (height)}
						<button aria-pressed={track.hill === height} onclick={() => adjustHill(height)}
							>{height}m 언덕</button
						>
					{/each}
				</div>
			{/if}
		{:else if comparison}
			<div class="choices" role="group" aria-label="마찰 선택">
				{#each [false, true] as friction (friction)}
					<button
						aria-pressed={track.friction === friction}
						onclick={() => {
							if (friction !== track.friction) configure({ ...track, friction });
						}}>마찰 {friction ? '있음' : '없음'}</button
					>
				{/each}
			</div>
		{/if}
		<div class="transport">
			<button class="play" onclick={toggle}
				><PlaybackIcon {playing} />{playing
					? '일시정지'
					: ended
						? '다시 놓아보기'
						: elapsed > 0
							? '이어보기'
							: '차를 놓아보기'}</button
			>
			<button onclick={() => seek(0)}>처음으로</button>
			<label><input type="checkbox" bind:checked={slow} />천천히 보기</label>
		</div>
		{#if showEnergy}
			<div class="choices" role="group" aria-label="관찰할 순간">
				{#each snapshots as snapshot (snapshot.name)}
					<button
						aria-pressed={!playing && elapsed === snapshot.time}
						onclick={() => seek(snapshot.time)}>{snapshot.name}</button
					>
				{/each}
			</div>
		{/if}
		{#if comparison && (records.smooth || records.rough)}
			<div class="records">
				{#if records.smooth}<span class:current={ended && !track.friction}
						>마찰 없음 · {records.smooth.label}</span
					>{/if}
				{#if records.rough}<span class:current={ended && track.friction}
						>마찰 있음 · {records.rough.label}</span
					>{/if}
			</div>
		{/if}
		<div class="feedback" role="status">{feedback}</div>
		{#if ended && stage !== stages.at(-1)}
			{@const next = stages[stages.indexOf(stage) + 1]}
			<button
				class="next-stage"
				onclick={() => {
					changeStage(next);
					const buttons = stageButtons?.querySelectorAll('button');
					buttons?.[stages.indexOf(next)].focus({ preventScroll: true });
					stageButtons?.scrollIntoView({ block: 'start' });
				}}>{next} →</button
			>
		{/if}
	{:else}
		<p>
			4m에서 출발한 차는 마찰이 없으면 3m 언덕을 넘어요. 마찰을 켜면 약 2.82m까지 올라가요. 아래에서
			두 경우를 비교해 보세요.
		</p>
	{/if}
	<details class="model-notes">
		<summary>차의 빠르기와 에너지는 어떻게 구했나요?</summary>
		<p>
			질량 1kg인 작은 차를 밀지 않고 놓아요. 중력 가속도는 9.81m/s²로 잡았어요. 차의 높이는 바퀴
			사이의 점을 기준으로 읽어요. 빠르기 막대는 0~12m/s, 에너지 막대는 0~60J로 눈금을 고정했어요.
			m/s는 1초에 몇 m를 가는 빠르기인지 알려 줘요. J(줄)은 에너지를 나타내는 단위예요.
		</p>
		<p>
			위치 에너지는 질량 × 중력 가속도 × 높이예요. 마찰을 켜면 차 무게의 10%인 힘이 움직임을
			방해해요. 이 힘에 레일을 따라 달린 거리를 곱하면 출발 뒤 열로 바뀐 에너지를 알 수 있어요.
		</p>
		<p>
			처음 에너지에서 지금의 위치 에너지와 열로 바뀐 양을 빼면 운동 에너지가 남아요. 이 값은 질량 ×
			빠르기² ÷ 2와 같아요. ‘천천히 보기’는 움직임을 두 배 긴 시간에 보여 줘요.
		</p>
		<p>
			차가 처음 멈추거나 꼭대기를 넘어 짧은 내리막이 끝나면 관찰을 마쳐요. 같은 높이의 매끄러운
			꼭대기에는 한없이 가까워져요. 이때만 마지막에 한계 모습을 따로 보여 줘요. <a
				href="#source-coaster-energy">계산 근거 보기</a
			>
		</p>
	</details>
</figure>

<style>
	.coaster {
		background: #102e36;
		color: #f2f7f1;
		border-radius: 12px;
		margin: 24px 0;
		padding: clamp(16px, 3vw, 28px);
		font-size: 15px;
		line-height: 1.6;
		font-variant-numeric: tabular-nums;
		word-break: keep-all;
	}
	button {
		font: inherit;
		font-weight: 600;
		border-radius: 5px;
		border: 1px solid #80a5a7;
		background: transparent;
		color: inherit;
		min-height: 44px;
		padding: 6px 13px;
		cursor: pointer;
		line-height: 1.45;
	}
	.coaster :is(button, input, a, summary):focus-visible {
		outline: 3px solid #ffcc96;
		outline-offset: 3px;
	}
	.stages {
		scroll-margin-top: 100px;
		display: grid;
		grid-template-columns: repeat(5, 1fr);
		margin: -6px 0 20px;
	}
	.stages button {
		border-radius: 0;
		padding: 6px 0;
		border: 0;
		border-bottom: 1px solid #46666a;
		color: #c2dcdc;
	}
	.stages button[aria-pressed='true'] {
		color: #ffd39c;
		border-bottom: 3px solid;
		font-weight: 750;
		padding-bottom: 4px;
	}
	.conditions,
	.options,
	.adjust,
	.transport,
	.choices,
	.records,
	.legend {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.conditions,
	.options {
		justify-content: space-between;
		color: #c2dbdb;
		font-size: 14px;
		flex-wrap: wrap;
	}
	.conditions strong {
		font-size: 16px;
		color: #f2f7f1;
	}
	.track {
		aspect-ratio: 600/334;
		width: 100%;
		margin: 4px 0;
	}
	.readings {
		display: grid;
		grid-template-columns: 106px 145px 1fr;
		align-items: center;
		gap: clamp(12px, 4vw, 36px);
		font-size: 14px;
		color: #d7e9e7;
	}
	.readings strong {
		display: inline-block;
		margin-left: 6px;
		font-size: 21px;
		color: #ffce97;
		min-width: 4.5ch;
	}
	.readings small {
		font-size: 14px;
	}
	.speed-track,
	.bar {
		background: #294c54;
		overflow: hidden;
	}
	.speed-track {
		height: 8px;
		border-radius: 5px;
	}
	.speed-track span {
		display: block;
		height: 100%;
		background: #ffcb8d;
	}
	.energy {
		margin-top: 18px;
	}
	.bar {
		display: flex;
		height: 24px;
		border-radius: 3px;
	}
	.position {
		background: #85ded0;
	}
	.motion {
		background: repeating-linear-gradient(120deg, #f9c787 0 6px, #c0834b 6px 8px);
	}
	.heat {
		background:
			radial-gradient(#743d47 1.3px, transparent 1.5px) 0 0/6px 6px,
			#f7a89d;
	}
	.legend {
		margin-top: 9px;
		flex-wrap: wrap;
		column-gap: 18px;
		font-size: 14px;
	}
	.legend i {
		display: inline-block;
		margin-right: 6px;
		width: 12px;
		height: 12px;
		vertical-align: -1px;
	}
	.legend strong {
		margin-left: 5px;
	}
	.options {
		font-size: 14px;
	}
	label {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		min-height: 44px;
		cursor: pointer;
	}
	input {
		accent-color: #ffcb8d;
		cursor: pointer;
		margin: 0;
	}
	input[type='checkbox'] {
		width: 17px;
		height: 17px;
	}
	.adjust {
		margin: 12px 0 4px;
		gap: 12px;
		font-size: 14px;
	}
	.adjust b {
		color: #ffd198;
		min-width: 5ch;
		text-align: right;
		font-size: 16px;
	}
	input[type='range'] {
		min-width: 0;
		flex: 1;
		height: 44px;
	}
	.choices {
		margin: 6px 0;
	}
	.choices button {
		font-size: 14px;
	}
	.choices [aria-pressed='true'] {
		background: #c0dfdc;
		color: #102e36;
		border-color: #c0dfdc;
	}
	.transport {
		flex-wrap: wrap;
		margin: 16px 0 8px;
	}
	.transport label {
		margin-left: auto;
		font-size: 14px;
	}
	.play {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 7px;
		background: #ffcf98;
		border-color: #ffcf98;
		color: #102e36;
		font-weight: 750;
		padding: 10px 18px;
	}
	.feedback,
	.coaster p {
		font-size: 15px;
		line-height: 1.65;
		margin: 14px 0 0;
		color: #e0eeec;
	}
	.next-stage {
		border: 0;
		padding: 0;
		color: #f6cd9c;
	}
	.records {
		font-size: 14px;
		color: #c4dedd;
		flex-wrap: wrap;
		column-gap: 16px;
		margin-top: 14px;
	}
	.records span::before {
		content: '';
		display: inline-block;
		width: 10px;
		height: 10px;
		margin-right: 6px;
		border: 1.5px solid;
		border-radius: 50%;
	}
	.records .current {
		color: #ffca8f;
	}
	.records .current::before {
		background: currentColor;
	}
	.model-notes {
		border: 0;
		margin: 10px 0 0;
		font-size: 14px;
		color: #bedad9;
	}
	.model-notes summary {
		padding: 8px 42px 8px 0;
		cursor: pointer;
	}
	.model-notes p,
	.model-notes a {
		color: inherit;
		font-size: inherit;
	}
	@media (hover: hover) {
		button:hover {
			border-color: #ffd39c;
		}
		.stages button:hover {
			color: #ffd39c;
		}
	}
	@media (max-width: 600px) {
		.coaster {
			font-size: 14px;
			padding: 15px;
		}
		.stages {
			margin-bottom: 14px;
			gap: 1px;
		}
		.stages button {
			font-size: 13px;
		}
		.conditions,
		.conditions strong {
			font-size: 13px;
			gap: 5px;
		}
		.readings {
			grid-template-columns: 1fr 1fr;
			gap: 7px;
			font-size: 13px;
		}
		.readings strong {
			font-size: 18px;
			margin-left: 3px;
		}
		.readings div:nth-child(2) {
			text-align: right;
		}
		.speed-track {
			grid-column: 1/-1;
			height: 6px;
		}
		.transport {
			display: grid;
			grid-template-columns: 1.5fr 1fr;
			gap: 5px;
		}
		.transport label {
			margin: 0;
			grid-column: 1/-1;
			min-height: 38px;
		}
		.choices button {
			font-size: 13px;
			padding: 6px 3px;
			flex: 1;
		}
		.legend {
			font-size: 13px;
			column-gap: 10px;
		}
		.adjust {
			gap: 6px;
		}
		.adjust b {
			font-size: 14px;
		}
		.play {
			padding-inline: 5px;
		}
	}
	@media (max-width: 450px) {
		.stages button span {
			display: block;
		}
	}
</style>
