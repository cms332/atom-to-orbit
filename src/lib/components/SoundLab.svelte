<script lang="ts">
	import { onMount, tick } from 'svelte';
	import SoundAir from './SoundAir.svelte';
	import SoundTrace from './SoundTrace.svelte';
	import PlaybackIcon from './PlaybackIcon.svelte';
	import {
		amplitudeChange,
		baseTone,
		challengeResult,
		high,
		loud,
		low,
		quiet,
		slowFactor,
		slowSeconds,
		windowSeconds,
		type Tone
	} from '$lib/data/sound-wave';
	import { createTonePlayer, defaultOutput } from '$lib/utils/tone-player';

	let { prompt }: { prompt: string } = $props();
	const stages = [
		'소리 만들기',
		'크기 바꾸기',
		'높낮이 바꾸기',
		'바뀐 설정 찾기',
		'마지막 도전'
	] as const;
	type Stage = (typeof stages)[number];
	type Playback = 'idle' | 'reference' | 'current' | 'air';
	const player = createTonePlayer();
	const sizes = [
		{ label: '작게', value: 0.25 },
		{ label: '보통', value: 0.5 },
		{ label: '크게', value: 0.75 }
	];
	const pitches = [
		{ label: '낮은 음', value: 200 },
		{ label: '중간 음', value: 400 },
		{ label: '높은 음', value: 800 }
	];

	let stage = $state<Stage>('소리 만들기');
	let task = $state(1);
	let answer = $state<'amplitude' | 'period'>();
	let current = $state.raw<Tone>(baseTone);
	let ready = $state(false);
	let muted = $state(false);
	let volume = $state(defaultOutput);
	let numbers = $state(false);
	let hidden = $state(false);
	let playback = $state<Playback>('idle');
	let notice = $state('');
	let time = $state(0);
	let observing = $state(false);
	let airPanel = $state<HTMLDivElement>();
	let reduce = $state(false);
	let frame = 0;
	const air = $derived(stage === '소리 만들기');
	const size = $derived(stage === '크기 바꾸기');
	const pitch = $derived(stage === '높낮이 바꾸기');
	const quiz = $derived(stage === '바뀐 설정 찾기');
	const challenge = $derived(stage === '마지막 도전');
	const reference = $derived(size || (quiz && task === 1) ? quiet : pitch || quiz ? low : baseTone);
	const solved = $derived(quiz && answer === (task === 1 ? 'amplitude' : 'period'));
	const result = $derived(challengeResult(task, current));
	const highlight = $derived(
		size
			? 'amplitude'
			: pitch
				? 'period'
				: solved || (challenge && result.success)
					? task === 1
						? 'amplitude'
						: 'period'
					: undefined
	);
	const instruction = $derived(
		air
			? prompt
			: size
				? '같은 음을 작게, 크게 들어 보세요. 산꼭대기의 자리가 어떻게 달라지나요?'
				: pitch
					? '진폭은 같게 두었어요. 낮은 음과 높은 음 중 어느 쪽의 산이 더 촘촘할까요?'
					: quiz
						? '어느 조절기를 바꿨을까요? 두 소리를 차례로 듣거나 기록선만 보고 찾아보세요.'
						: task === 1
							? '높낮이는 그대로 두고 기준 소리보다 더 작은 소리를 만들어 보세요.'
							: '진폭은 그대로 두고 기준 소리보다 높은 음을 만들어 보세요.'
	);
	const feedback = $derived.by(() => {
		if (air)
			return observing
				? '주황색 점은 제자리 근처를 오가요. 점들이 모였다 벌어지는 무늬는 오른쪽으로 가요.'
				: '';
		if (size) return amplitudeChange(current.amplitude);
		if (pitch)
			return current.hz === reference.hz
				? '두 기록선이 같아요. 더 높은 음도 골라 보세요.'
				: '산의 높이는 같은데, 높은 음에서 더 촘촘하게 반복돼요.';
		if (challenge) return result.message;
		if (!answer) return '';
		if (!solved)
			return task === 1
				? '산과 산 사이의 간격은 같아요. 가운데선에서 얼마나 멀리 벌어졌나요?'
				: '산의 높이는 같아요. 같은 시간 안에서 몇 번 반복되나요?';
		return task === 1
			? '맞아요! 반복 간격은 같고, 가운데선에서 꼭대기까지의 높이인 진폭이 커졌어요.'
			: '맞아요! 진폭은 같고, 같은 시간에 두 번에서 여덟 번으로 더 많이 반복돼요. 진동수가 커졌어요.';
	});

	function stop(immediate = false) {
		cancelAnimationFrame(frame);
		player.stop(immediate);
		playback = 'idle';
		notice = '';
	}

	function resetObservation() {
		stop();
		time = 0;
		observing = false;
	}

	function select(next: Stage, which = 1) {
		resetObservation();
		stage = next;
		task = which;
		answer = undefined;
		hidden = false;
		numbers = false;
		current = size || (quiz && task === 1) ? loud : pitch || quiz ? high : baseTone;
	}

	function adjust(tone: Tone) {
		resetObservation();
		current = tone;
	}

	function listen(which: 'reference' | 'current') {
		const tone = which === 'reference' ? reference : current;
		if (playback === which) {
			stop();
			notice = '소리를 멈췄어요.';
			return;
		}
		if (muted || volume === 0 || !tone.amplitude) return;
		resetObservation();
		playback = which;
		notice = (air ? '소리' : which === 'reference' ? '기준 소리' : '바꾼 소리') + '를 듣고 있어요.';
		void player.play(
			tone,
			() => volume,
			() => {
				playback = 'idle';
				notice = air
					? '소리가 끝났어요. 이번에는 공기 점을 살펴보세요.'
					: '소리는 끝났어요. 기록선은 그대로예요.';
			},
			() => {
				playback = 'idle';
				notice = '소리를 재생하지 못했어요. 다시 눌러 보거나 그림으로 비교해 보세요.';
			}
		);
	}

	function observe() {
		if (playback === 'air') {
			stop();
			notice = '공기 움직임을 멈췄어요. 아래 시간 눈금으로 한 장면씩 살펴보세요.';
			return;
		}
		stop();
		observing = true;
		time = 0;
		void tick().then(() => airPanel?.scrollIntoView({ block: 'nearest' }));
		if (reduce) {
			notice = '움직임 줄이기가 켜져 있어요. 시간 눈금을 옮겨 한 장면씩 살펴보세요.';
			return;
		}
		playback = 'air';
		notice = '소리 없이 실제보다 400배 느리게 보고 있어요.';
		const start = performance.now() + 25;
		function draw(now: number) {
			const elapsed = Math.max(0, (now - start) / 1000);
			time = Math.min(elapsed / slowFactor, windowSeconds);
			if (elapsed < slowSeconds) frame = requestAnimationFrame(draw);
			else {
				playback = 'idle';
				notice = '0.01초 동안의 움직임을 다 봤어요. 시간 눈금을 옮겨 다시 살펴보세요.';
			}
		}
		frame = requestAnimationFrame(draw);
	}

	function setMute(value: boolean) {
		if (playback !== 'air') stop();
		muted = value;
		hidden = false;
	}

	function setVolume(value: number) {
		volume = value;
		if (!volume) hidden = false;
		if (!volume && playback !== 'air') stop();
		else player.volume(volume);
	}

	onMount(() => {
		ready = true;
		const preference = matchMedia('(prefers-reduced-motion: reduce)');
		const motion = () => {
			reduce = preference.matches;
			if (reduce && playback === 'air') stop();
		};
		motion();
		const leave = () => stop(true);
		const hide = () => {
			if (document.hidden) leave();
		};
		preference.addEventListener('change', motion);
		document.addEventListener('visibilitychange', hide);
		window.addEventListener('pagehide', leave);
		return () => {
			leave();
			player.dispose();
			preference.removeEventListener('change', motion);
			document.removeEventListener('visibilitychange', hide);
			window.removeEventListener('pagehide', leave);
		};
	});
</script>

{#snippet soundButton(which: 'reference' | 'current', name: string)}
	{@const active = which === playback}
	<button
		class:primary-sound={which === 'current'}
		disabled={muted || volume === 0 || (which === 'current' && !current.amplitude)}
		onclick={() => listen(which)}
	>
		<PlaybackIcon playing={active} />{active ? '정지' : name}
	</button>
{/snippet}
{#snippet airButton()}
	<button onclick={observe}
		><PlaybackIcon playing={playback === 'air'} />{playback === 'air'
			? '정지'
			: '공기 움직임 보기'}</button
	>
{/snippet}
{#snippet timeline()}
	<label class="range"
		><span>관찰 시간</span>
		<input
			type="range"
			min="0"
			max="10"
			step="0.125"
			value={time * 1000}
			aria-label="관찰 시간"
			aria-valuetext={Number((time * 1000).toFixed(3)) + 'ms'}
			oninput={(e) => {
				stop();
				time = e.currentTarget.valueAsNumber / 1000;
			}}
		/>
		<b>{Number((time * 1000).toFixed(3))}ms</b>
	</label>
{/snippet}
{#snippet graphPair(a: Tone, b: Tone, staticPair = false)}
	<div class="axis">세로는 압력 변화, 가로는 시간이에요. <span>0.01초 = 10ms</span></div>
	<div class="pair">
		<SoundTrace
			tone={a}
			label="기준 소리"
			reference
			highlight={staticPair ? undefined : highlight}
			numbers={numbers || staticPair}
		/>
		<SoundTrace
			tone={b}
			label="바꾼 소리"
			highlight={staticPair ? undefined : highlight}
			numbers={numbers || staticPair}
			seconds={observing ? time : undefined}
		/>
	</div>
{/snippet}

<figure class="sound-lab" id="sound-lab" aria-label="소리의 크기와 높낮이 실험">
	{#if !ready}
		<SoundAir />
		<h3>같은 음을 작게, 크게</h3>
		{@render graphPair(quiet, loud, true)}
		<h3>같은 진폭으로 낮게, 높게</h3>
		{@render graphPair(low, high, true)}
		<table aria-label="순음의 비교 조건">
			<thead><tr><th>소리</th><th>진폭</th><th>진동수</th><th>0.01초 동안</th></tr></thead>
			<tbody
				>{#each [quiet, loud, low, high] as tone, i (i)}
					<tr
						><td>{['작게', '크게', '낮은 음', '높은 음'][i]}</td><td>{tone.amplitude}</td><td
							>{tone.hz}Hz</td
						><td>{tone.hz * windowSeconds}번</td></tr
					>
				{/each}</tbody
			>
		</table>
	{:else}
		<div class="stages" role="group" aria-label="실험 장면">
			{#each stages as label (label)}
				{@const words = label.split(' ')}
				<button aria-pressed={stage === label} aria-label={label} onclick={() => select(label)}>
					{#if words.length === 3}<span class="long">{words[0] + ' '}</span>{/if}{words.at(-2)}<span
						class="last">{' ' + words.at(-1)}</span
					>
				</button>
			{/each}
		</div>
		{#if quiz || challenge}
			<div role="group" class="choice tasks" aria-label={quiz ? '문제 고르기' : '도전 고르기'}>
				{#each [1, 2] as i (i)}
					<button aria-pressed={task === i} onclick={() => select(stage, i)}
						>{quiz ? '문제' : '도전'} {i}</button
					>
				{/each}
			</div>
		{/if}
		<p class="instruction">{instruction}</p>
		{#if air || observing}
			<div class="air" bind:this={airPanel}><SoundAir tone={current} seconds={time} /></div>
		{/if}
		{#if air}
			<div class="buttons">
				{@render soundButton('current', '소리 듣기 · 1.2초')}
				{@render airButton()}
			</div>
			{#if observing}
				<div class="air-trace">
					<SoundTrace tone={current} label="한곳의 압력 변화" seconds={time} />
				</div>
				{@render timeline()}
			{/if}
		{:else}
			{#if !hidden}
				{@render graphPair(reference, current)}
			{/if}
			{#if observing}{@render timeline()}{/if}
			{#if size || challenge}
				<div class="control">
					<label class="range">
						<span>크게·작게</span>
						<input
							type="range"
							min="0"
							max="1"
							step="0.05"
							value={current.amplitude}
							aria-label="크게·작게"
							aria-valuetext={'상대 진폭 ' + current.amplitude.toFixed(2)}
							oninput={(e) => adjust({ ...current, amplitude: e.currentTarget.valueAsNumber })}
						/>
						<b
							>{numbers
								? current.amplitude.toFixed(2)
								: current.amplitude === 0
									? '무음'
									: current.amplitude < 0.5
										? '작게'
										: current.amplitude === 0.5
											? '보통'
											: '크게'}</b
						>
					</label>
					{#if size}
						<div class="choice" role="group" aria-label="소리 크기 선택">
							{#each sizes as preset (preset.value)}
								<button
									aria-pressed={current.amplitude === preset.value}
									onclick={() => adjust({ ...current, amplitude: preset.value })}
									>{preset.label}</button
								>
							{/each}
						</div>
					{/if}
				</div>
			{/if}
			{#if pitch || challenge}
				<div class="control">
					<label class="range"
						><span>낮은 음·높은 음</span>
						<input
							type="range"
							min="200"
							max="800"
							step="20"
							value={current.hz}
							aria-label="낮은 음·높은 음"
							aria-valuetext={current.hz + 'Hz'}
							oninput={(e) => adjust({ ...current, hz: e.currentTarget.valueAsNumber })}
						/>
						<b>{current.hz}Hz</b>
					</label>
					{#if pitch}
						<div class="choice" role="group" aria-label="음높이 선택">
							{#each pitches as preset (preset.value)}
								<button
									aria-pressed={current.hz === preset.value}
									onclick={() => adjust({ ...current, hz: preset.value })}
									>{preset.label}<span>{' ' + preset.value}Hz</span></button
								>
							{/each}
						</div>
					{/if}
				</div>
			{/if}
			<div class="buttons">
				{@render soundButton('reference', '기준 소리 듣기')}
				{@render soundButton('current', quiz ? '바꾼 소리 듣기' : '현재 소리 듣기')}
			</div>
			{#if quiz}
				<div class="choice answers" role="group" aria-label="바꾼 조절기 선택">
					<button
						onclick={() => {
							answer = 'amplitude';
							hidden = false;
						}}
						aria-pressed={answer === 'amplitude'}>크게·작게</button
					>
					<button
						onclick={() => {
							answer = 'period';
							hidden = false;
						}}
						aria-pressed={answer === 'period'}>낮은 음·높은 음</button
					>
				</div>
			{/if}
		{/if}
		<div class="feedback" role="status">
			{#if notice}<p>{notice}</p>{/if}
			{#if feedback}<p class:success={solved || (challenge && result.success)}>{feedback}</p>{/if}
			{#if volume === 0 && !muted}<p>
					들을 음량이 0이에요. 아래 음량 설정에서 키울 수 있어요.
				</p>{/if}
		</div>
		{#if size}<p class="note">가운데선에서 산꼭대기까지의 높이를 ‘진폭’이라고 해요.</p>{/if}
		{#if pitch}<p class="note">
				1초에 진동하는 횟수가 ‘진동수’예요. 기기에 따라 크기는 조금 다르게 들릴 수 있어요.
			</p>{/if}
		{#if !air && !quiz}
			<div class="extras">
				<label><input type="checkbox" bind:checked={numbers} />숫자로 보기</label>
				{#if current.amplitude}{@render airButton()}{/if}
			</div>
		{/if}
		{#if !muted && air}<p class="note">
				처음에는 기기 음량을 작게 두고 들어 보세요. 공기 그림은 소리 없이 천천히 움직여요.
			</p>{/if}
		<div class="extras">
			<label
				><input
					type="checkbox"
					checked={muted}
					onchange={(e) => setMute(e.currentTarget.checked)}
				/>소리 없이 그림으로 보기</label
			>
			{#if quiz && !muted && volume > 0}<label
					><input type="checkbox" bind:checked={hidden} />기록선 잠시 숨기기</label
				>{/if}
			<a href="#question-1">설명 읽기 ↓</a>
		</div>
	{/if}
	<details class="model-notes">
		<summary>음량 설정과 모형 설명</summary>
		{#if ready}
			<label class="range"
				><span>기기에서 들을 음량</span>
				<input
					type="range"
					min="0"
					max="0.15"
					step="0.01"
					value={volume}
					aria-label="기기에서 들을 음량"
					aria-valuetext={'출력 배율 ' + volume.toFixed(2)}
					oninput={(e) => setVolume(e.currentTarget.valueAsNumber)}
				/>
				<b>×{volume.toFixed(2)}</b>
			</label>
		{/if}
		<p>
			여기서 음량을 바꾸면 스피커로 보내는 소리만 달라져요. 기록선은 그대로예요. 두 소리를 비교할
			때는 이 음량을 같게 두세요.
		</p>
		<p>
			한 번에 1.2초 동안 한 가지 음을 들려줘요. 기록선은 그중 0.01초를 설정에 맞춰 그렸어요. ms는
			밀리초로, 1초의 1,000분의 1이에요. 세로 눈금은 평소와 비교한 공기의 압력 변화예요. 기기로 실제
			음압을 재지는 않아요.
		</p>
		<p>
			공기 그림은 소리가 이미 전해지고 있는 2m 구간이에요. 소리가 1초에 343m를 간다고 보고,
			한가운데에 관찰선을 그었어요. 점의 움직임은 크게 확대하고 0.01초를 4초에 걸쳐 400배 느리게
			보여 줘요. <a href="#source-tone-air">공기 진동 자료 보기</a>
		</p>
	</details>
</figure>

<style>
	.sound-lab {
		margin: 24px 0;
		padding: clamp(16px, 3vw, 28px);
		border-radius: 12px;
		background: #102e36;
		color: #eff6f3;
		font-size: 15px;
		line-height: 1.6;
		word-break: keep-all;
		font-variant-numeric: tabular-nums;
	}
	.sound-lab p {
		margin: 8px 0;
		font-size: 15px;
		line-height: 1.65;
		color: inherit;
	}
	.sound-lab .instruction {
		font-weight: 650;
		font-size: 17px;
		line-height: 1.6;
		margin: 0 0 14px;
	}
	.sound-lab .note,
	.model-notes,
	.sound-lab .model-notes p,
	.axis {
		font-size: 14px;
		color: #bfd8d8;
	}
	.sound-lab a {
		color: #a6e7de;
		text-underline-offset: 4px;
	}
	button {
		cursor: pointer;
		min-height: 44px;
		background: transparent;
		border: 1px solid #8aa9ac;
		padding: 7px 12px;
		border-radius: 5px;
		color: inherit;
		line-height: 1.45;
		font-size: 14px;
		font-weight: 650;
	}
	.sound-lab :is(button, input, a, summary):focus-visible {
		outline: 3px solid #ffca92;
		outline-offset: 3px;
	}
	button:disabled {
		cursor: default;
		opacity: 0.55;
	}
	.stages {
		display: grid;
		grid-template-columns: repeat(5, 1fr);
		margin: -6px 0 20px;
	}
	.stages button {
		padding: 6px 0;
		border: none;
		border-radius: 0;
		border-bottom: 1px solid #45676b;
		color: #c0dcdb;
		font-size: 15px;
	}
	.stages button[aria-pressed='true'] {
		color: #ffd19c;
		border-bottom: 3px solid;
		padding-bottom: 4px;
	}
	.air {
		scroll-margin-top: 80px;
	}
	.pair {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 20px;
	}
	.axis {
		display: flex;
		gap: 5px 15px;
		justify-content: space-between;
		flex-wrap: wrap;
		margin-bottom: 10px;
		font-size: 13px;
	}
	.air-trace {
		max-width: 410px;
		margin: 14px auto 0;
	}
	.control {
		margin-block: 8px;
	}
	.range,
	.extras,
	.buttons,
	.choice,
	label {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	label,
	.extras a {
		font-size: 14px;
		min-height: 44px;
		cursor: pointer;
	}
	.extras a {
		display: inline-flex;
		align-items: center;
	}
	.range {
		gap: 14px;
		font-weight: 650;
	}
	.range b {
		width: 6ch;
		color: #ffce99;
		text-align: right;
	}
	input {
		margin: 0;
		cursor: pointer;
		accent-color: #ffcb93;
	}
	input[type='range'] {
		flex: 1;
		width: 0;
		min-width: 0;
		height: 44px;
	}
	input[type='checkbox'] {
		width: 17px;
		height: 17px;
	}
	.choice button {
		flex: 1;
	}
	.choice button[aria-pressed='true'] {
		color: #102e36;
		background: #bde5df;
		border-color: #bde5df;
	}
	.tasks {
		margin-bottom: 12px;
		max-width: 290px;
	}
	.buttons {
		margin: 14px 0 10px;
		flex-wrap: wrap;
	}
	.buttons button,
	.extras button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 7px;
	}
	.buttons button {
		min-width: 158px;
		padding: 10px 16px;
		font-size: 15px;
	}
	.primary-sound {
		color: #142e36;
		background: #ffd19e;
		border-color: #ffd19e;
	}
	.extras {
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 0 12px;
	}
	.feedback .success {
		color: #ffce98;
		font-weight: 700;
	}
	.model-notes {
		border: 0;
		margin: 6px 0 0;
	}
	.model-notes summary {
		padding: 9px 0;
		cursor: pointer;
		min-height: 44px;
	}
	table {
		font-size: 14px;
		background: transparent;
		color: inherit;
	}
	th {
		color: var(--ink);
	}
	th,
	td {
		padding: 6px 3px;
	}
	@media (hover: hover) {
		button:enabled:hover {
			border-color: #ffcf93;
		}
		.stages button:hover {
			color: #ffcf93;
		}
	}
	@media (max-width: 680px) {
		.pair {
			grid-template-columns: 1fr;
			gap: 12px;
		}
		.stages button {
			font-size: 14px;
		}
		.buttons button {
			flex: 1;
			min-width: 0;
			padding: 9px 4px;
			font-size: 14px;
		}
		.choice button {
			padding: 6px 3px;
		}
		.range {
			gap: 7px;
		}
		.sound-lab .instruction {
			font-size: 15px;
			margin-bottom: 10px;
		}
		.sound-lab {
			padding: 15px;
		}
	}
	@media (max-width: 555px) {
		.stages .long {
			display: none;
		}
		.stages .last,
		.choice button span {
			display: block;
		}
		.stages {
			margin-bottom: 14px;
		}
		.stages button {
			font-size: 13px;
		}
		.axis {
			font-size: 12px;
		}
		.extras button {
			padding: 6px;
			font-size: 13px;
		}
	}
	@media (max-width: 370px) {
		.buttons button {
			font-size: 13px;
			gap: 4px;
		}
		.extras,
		label {
			font-size: 13px;
		}
		.range {
			gap: 5px;
		}
		.model-notes .range {
			flex-wrap: wrap;
		}
	}
</style>
