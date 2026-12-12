<script lang="ts">
	import { onMount, tick } from 'svelte';
	import PlaybackIcon from './PlaybackIcon.svelte';
	import DriveRoad from './DriveRoad.svelte';
	import DriveChart from './DriveChart.svelte';
	import {
		changeSpeed,
		checkPlan,
		duration,
		elapsed,
		example,
		firstTry,
		interval,
		planned,
		readingAt,
		rounded,
		steady,
		times,
		type Command,
		type Plan
	} from '$lib/data/motion-graphs';

	let { prompt }: { prompt: string } = $props();
	const stages = ['내가 운전하기', '기록에서 찾기', '그래프로 운전하기', '목표에 맞추기'];
	const speeds = [
		{ label: '느리게', value: 1 },
		{ label: '보통', value: 2 },
		{ label: '빠르게', value: 4 },
		{ label: '차 멈추기', value: 0 }
	];
	const sample = planned(example);
	type Phase = 'ready' | 'playing' | 'paused' | 'stepping' | 'complete';
	interface Run {
		phase: Phase;
		end: number;
		cursor: number | null;
		plan: Plan;
		commands: Command[];
		next: number;
		changed: boolean;
	}
	function fresh(plan: Plan): Run {
		return { phase: 'ready', end: 0, cursor: null, plan, commands: [], next: 2, changed: false };
	}
	let ready = $state(false);
	let dashboard = $state<HTMLDivElement>();
	let stage = $state(0);
	let runs = $state([fresh(steady), fresh(example), fresh(steady), fresh(firstTry)]);
	let slow = $state(false);
	let reduce = $state(false);
	let selected = $state(-1);
	let compare = $state(false);
	let choosingTime = $state(false);
	let hint = $state(0);
	let solved = $state<Plan[]>([]);
	let frame = 0;
	let anchor = 0;
	let started = 0;

	const run = $derived(runs[stage]);
	const direct = $derived(stage === 0);
	const inspect = $derived(stage === 1);
	const planning = $derived(stage >= 2);
	const final = $derived(stage === 3);
	const running = $derived(run.phase === 'playing');
	const paused = $derived(run.phase === 'paused');
	const done = $derived(run.phase === 'complete');
	const reviewing = $derived(run.cursor !== null);
	const commands = $derived(direct ? run.commands : planned(run.plan));
	const shown = $derived(readingAt(commands, run.cursor ?? run.end));
	const speed = $derived(run.phase === 'ready' ? 0 : shown.speed);
	const result = $derived(planning ? checkPlan(run.plan, run.end, final) : null);
	const active = $derived(running || reviewing || done ? speed : run.next);
	const hadStop = $derived(run.commands.some((c) => c.speed === 0 && c.time < run.end));
	const task = $derived.by(() => {
		if (direct) {
			if (run.phase === 'stepping') return '다음 1초의 빠르기를 고르고 한 칸씩 진행해 보세요.';
			if (done) return '선만 보고 차가 어떻게 달렸는지 떠올려 보세요.';
			if (running && speed === 0) return '시계와 기록선을 보세요. ‘보통’을 누르면 다시 달려요.';
			return prompt;
		}
		if (inspect) {
			if (!done) return '예시 기록을 보며 차가 어디서 멈추는지 살펴보세요.';
			if (choosingTime) return '2초와 6초의 점을 번갈아 보세요. 언제 더 빨랐나요?';
			return compare
				? '처음과 마지막 4초 중 더 빠른 구간을 그래프에서 눌러 보세요.'
				: '차가 멈춰 있던 구간을 그래프에서 눌러 보세요.';
		}
		if (final) return '가운데 4초는 꼭 쉬고, 12초가 됐을 때 24m 표지에 있어야 해요.';
		if (!run.changed && !done) return '속력 선이 평평해요. 그대로 출발하면 차가 움직일까요?';
		return '처음에는 달리고, 가운데는 쉬고, 마지막에는 처음보다 빠르게 달려 보세요.';
	});
	const status = $derived.by(() => {
		if (paused && !reviewing) return '차와 시계, 기록을 함께 멈췄어요. 이어서 볼 수 있어요.';
		if (reviewing && !done)
			return '지난 기록을 보고 있어요. 기록 끝으로 가면 이어서 달릴 수 있어요.';
		if (direct) {
			if (done)
				return hadStop
					? '12초 기록을 마쳤어요. 같은 높이로 이어진 부분을 찾아보세요.'
					: '12초 기록을 마쳤어요. 다음에는 ‘차 멈추기’도 눌러 보세요.';
			if (running && speed === 0) return '차는 멈췄어요. 시간은 계속 흐르고 있어요.';
			if (run.phase === 'stepping' && speed === 0)
				return '차는 같은 자리에 있고 시간만 지났어요. 선이 옆으로 이어졌어요.';
			if (hadStop && speed > 0) return '다시 달리니 선이 올라가요. 기다렸던 기록도 남아 있어요.';
			if (running || run.phase === 'stepping') return '차가 달리면 지금까지 간 거리가 늘어요.';
			return '차는 평평한 길에서 오른쪽으로만 가요.';
		}
		if (inspect) {
			if (!done) return '내가 운전한 기록은 첫 장면에 따로 남아 있어요.';
			if (choosingTime)
				return '2초에는 4m에서 달리고, 6초에는 8m에서 멈춰 있어요. 더 높은 점이 더 빠른 건 아니에요.';
			if (selected < 0)
				return compare
					? '처음에는 8m, 마지막에는 16m를 더 갔어요. 어느 선이 가파른가요?'
					: '12초 기록을 마쳤어요. 가로로 이어진 선을 찾아보세요.';
			if (compare)
				return selected === 2
					? '맞아요! 같은 4초에 16m를 간 마지막이 더 빨라요. 선이 가파른 정도를 기울기라고 해요.'
					: selected === 1
						? '이때는 쉬고 있어요. 처음과 마지막을 비교해 보세요.'
						: '처음에는 8m를 갔어요. 마지막에는 얼마나 더 갔나요?';
			return selected === 1
				? '맞아요! 4~8초에는 8m → 8m, 줄곧 같은 자리에 있었어요.'
				: '이 구간에서는 시간이 지날수록 간 거리가 늘어요. 선이 옆으로만 가는 곳을 찾아보세요.';
		}
		if (result) {
			if (!final && !run.changed)
				return '2m/s로 계속 달려서 24m를 갔어요. 속력 선은 평평해도 이동 거리 선은 올라가요.';
			return result.message;
		}
		if (run.phase === 'ready')
			return run.changed
				? '계획을 바꿨어요. 처음부터 다시 출발해요.'
				: '선의 동그라미를 위아래로 끌거나 ＋, −로 조절해 보세요.';
		if (final) return '24m 표지를 지나도 계속 달려요. 두 조건은 12초에 확인해요.';
		return speed === 0
			? '속력이 0일 때는 이동 거리 선이 옆으로 이어져요.'
			: '속력 선이 0보다 높으면 차는 계속 달려요.';
	});
	const playLabel = $derived(
		running
			? '관찰 일시정지'
			: run.phase === 'ready'
				? direct
					? '출발'
					: inspect
						? '예시 달려보기'
						: '내 계획대로 출발'
				: direct
					? '이어서 운전하기'
					: '이어서 보기'
	);

	function advanceTo(seconds: number) {
		run.end = Math.min(duration, seconds);
		if (run.end < duration) return;
		run.phase = 'complete';
		if (
			final &&
			checkPlan(run.plan, run.end, true)?.success &&
			!solved.some((p) => p.every((v, i) => v === run.plan[i]))
		)
			solved.push([...run.plan]);
	}
	function sync(now: number) {
		advanceTo(elapsed(anchor, started, now, slow ? 0.5 : 1));
	}
	function draw() {
		sync(performance.now());
		if (running) frame = requestAnimationFrame(draw);
	}
	function pause() {
		if (!running) return;
		cancelAnimationFrame(frame);
		sync(performance.now());
		if (!done) run.phase = 'paused';
	}
	function beginPiece() {
		if (run.end === 0) void showTrack();
		if (direct) run.commands = changeSpeed(run.commands, run.end, run.next);
	}
	async function showTrack() {
		await tick();
		if (!dashboard) return;
		const { top, bottom } = dashboard.getBoundingClientRect();
		if (bottom > innerHeight - 16 && top > 85)
			dashboard.scrollIntoView({ block: 'start', behavior: 'instant' });
	}
	function play() {
		if (running) {
			pause();
			return;
		}
		if (done || reviewing) return;
		beginPiece();
		anchor = run.end;
		started = performance.now();
		run.phase = 'playing';
		frame = requestAnimationFrame(draw);
	}
	function step() {
		if (running || done || reviewing) return;
		beginPiece();
		run.phase = 'stepping';
		advanceTo(run.end + 1);
	}
	function drive(value: number) {
		if (paused || done || reviewing) return;
		if (running) {
			sync(performance.now());
			if (done) return;
			run.commands = changeSpeed(run.commands, run.end, value);
		}
		run.next = value;
	}
	function setRate(value: boolean) {
		if (running) {
			const now = performance.now();
			sync(now);
			anchor = run.end;
			started = now;
		}
		slow = value;
	}
	function switchStage(index: number) {
		if (index === stage) return;
		pause();
		stage = index;
	}
	function reset(plan = run.plan, changed = false) {
		cancelAnimationFrame(frame);
		runs[stage] = { ...fresh(plan), changed };
		if (inspect) {
			selected = -1;
			compare = false;
			choosingTime = false;
		}
	}
	function edit(index: number, value: number) {
		if (value === run.plan[index]) return;
		const next: [number, number, number] = [...run.plan];
		next[index] = value;
		reset(next, true);
	}
	function seek(seconds: number) {
		run.cursor = seconds < run.end ? seconds : null;
		if (inspect) {
			selected = -1;
			choosingTime = false;
		}
	}
	function pick(index: number) {
		seek(index * interval + interval / 2);
		selected = index;
	}
	function compareAt(time: number) {
		pick(time < 4 ? 0 : 1);
		compare = false;
		choosingTime = true;
	}
	onMount(() => {
		ready = true;
		const preference = matchMedia('(prefers-reduced-motion: reduce)');
		const motion = () => {
			reduce = preference.matches;
			if (reduce) pause();
		};
		motion();
		const hide = () => {
			if (document.hidden) pause();
		};
		preference.addEventListener('change', motion);
		document.addEventListener('visibilitychange', hide);
		window.addEventListener('pagehide', pause);
		return () => {
			cancelAnimationFrame(frame);
			preference.removeEventListener('change', motion);
			document.removeEventListener('visibilitychange', hide);
			window.removeEventListener('pagehide', pause);
		};
	});
</script>

<figure class="lab" id="motion-graphs" aria-label="자동차와 두 그래프">
	{#if !ready}
		<div class="print">
			<strong>예시 기록 · 12초 동안 달린 거리</strong>
			<DriveRoad distance={24} commands={sample} end={12} showTrail mark />
			<DriveChart commands={sample} reading={readingAt(sample, 12)} end={12} />
			<DriveChart commands={sample} reading={readingAt(sample, 12)} end={12} plan={example} />
			<p>
				처음 4초는 8m, 다음 4초는 같은 자리, 마지막 4초는 16m를 더 갔어요. 두 선에서 차가 쉬는
				구간을 찾아보세요.
			</p>
		</div>
	{/if}
	<div class:pending={!ready} inert={!ready}>
		<div class="stages" role="group" aria-label="실험 장면">
			{#each stages as label, i (label)}
				<button aria-pressed={stage === i} onclick={() => switchStage(i)}>{label}</button>
			{/each}
		</div>
		<div class="dashboard" bind:this={dashboard}>
			<p class="task">{task}</p>
			<DriveRoad
				distance={shown.distance}
				{commands}
				end={run.end}
				goal={final}
				showTrail={inspect}
				mark={inspect && selected === 1}
			/>
			<div class="meters" class:waiting={running && speed === 0}>
				<div>
					<span>{reviewing ? '다시보기' : inspect ? '예시 기록' : '지난 시간'}</span><strong
						class="time">{rounded(shown.time)}초</strong
					>
				</div>
				<div><span>지금까지</span><strong class="distance">{rounded(shown.distance)}m</strong></div>
				<div>
					<span>{done && !reviewing ? '마지막 속력' : '속력'}</span><strong class="speed"
						>{speed}m/s</strong
					>
				</div>
			</div>
			{#if direct}
				<div class="drive" role="group" aria-label="운전할 빠르기">
					{#each speeds as option (option.value)}
						<button
							disabled={done || paused || reviewing}
							aria-pressed={active === option.value}
							onclick={() => drive(option.value)}>{option.label}</button
						>
					{/each}
				</div>
			{/if}
			<div class="transport">
				{#if !done && !reviewing}
					<button disabled={!ready} class:primary={!reduce || running} onclick={play}
						><PlaybackIcon playing={running} />{ready ? playLabel : '준비 중'}</button
					>
					{#if !running}
						<button class:primary={reduce} onclick={step}>1초씩 진행</button>
					{/if}
					{#if inspect && !running}
						<button
							onclick={() => {
								advanceTo(duration);
								void showTrack();
							}}>완성 기록 보기</button
						>
					{/if}
				{:else if reviewing}
					<button class="primary" onclick={() => seek(run.end)}>기록 끝으로</button>
				{/if}
				{#if run.phase !== 'ready'}
					<button onclick={() => reset(run.plan, run.changed)}
						>{direct ? '새로 운전하기' : inspect ? '예시 다시 보기' : '처음으로'}</button
					>
				{/if}
				{#if !done && !reviewing}
					<label class="rate"
						><input
							type="checkbox"
							checked={slow}
							onchange={(e) => setRate(e.currentTarget.checked)}
						/>천천히 보기</label
					>
				{/if}
			</div>
			{#if !planning}
				<p class="status" role="status">{status}</p>
			{/if}
			{#if planning}
				<DriveChart {commands} reading={shown} end={run.end} plan={run.plan} {edit} compact />
			{/if}
			<DriveChart
				{commands}
				reading={shown}
				end={run.end}
				compact={planning}
				choose={inspect && done ? pick : undefined}
				selected={inspect ? selected : -1}
				compare={inspect && compare}
			/>
		</div>
		{#if planning}
			<div class="status" role="status" class:success={result?.success}>
				{#if result && final}
					<b
						>12초 결과 · {result.stopped ? '4초 기다림' : '가운데도 달림'} · {result.distance}m {result.onTarget
							? '목표 일치'
							: ''}</b
					>
				{/if}
				<p>{status}</p>
			</div>
			{#if final}
				{#if result?.success}
					<button class="primary" onclick={() => reset(firstTry)}>다른 계획으로도 해보기</button>
				{:else}
					<button aria-expanded={hint > 0} onclick={() => (hint = hint === 2 ? 0 : hint + 1)}
						>{hint === 0 ? '힌트 보기' : hint === 1 ? '두 번째 힌트' : '힌트 접기'}</button
					>
					{#if hint >= 1}<p>가운데 4초 동안 기다리려면 속력 선을 어디까지 내려야 할까요?</p>{/if}
					{#if hint === 2}<p>
							처음 4초에 간 거리와 마지막 4초에 간 거리를 더해 보세요. 둘을 합해 24m가 되면 돼요.
						</p>{/if}
				{/if}
				{#if solved.length}
					<p class="note">내가 찾은 방법 · 구간별 속력(m/s)</p>
					{#each solved as plan (plan.join(','))}
						<p class="method">{plan.join(' → ')} · 24m</p>
					{/each}
				{/if}
			{/if}
		{:else if inspect && done}
			<div class="actions">
				<button
					aria-pressed={compare}
					onclick={() => {
						compare = !compare;
						seek(run.end);
					}}>{compare ? '멈춘 구간 찾기' : '빠른 구간 찾기'}</button
				>
				<button aria-pressed={choosingTime && shown.time === 2} onclick={() => compareAt(2)}
					>2초 보기</button
				>
				<button aria-pressed={choosingTime && shown.time === 6} onclick={() => compareAt(6)}
					>6초 보기</button
				>
			</div>
			<p class="note">도로의 점은 1초마다 찍었어요. 4~8초의 점은 모두 8m에 겹쳐요.</p>
		{/if}
		{#if !running && run.end > 0}
			<div class="replay">
				<label
					>기록 다시보기
					<input
						aria-label="기록 다시보기"
						type="range"
						min="0"
						max={Math.ceil(2 * run.end) / 2}
						step="0.5"
						value={run.cursor ?? Math.ceil(2 * run.end) / 2}
						aria-valuetext={rounded(shown.time) +
							'초, ' +
							rounded(shown.distance) +
							'미터, 초속 ' +
							shown.speed +
							'미터'}
						oninput={(e) => seek(e.currentTarget.valueAsNumber)}
					/>
				</label>
				<div class="actions">
					{#each times as time (time)}
						<button
							disabled={time > run.end}
							aria-pressed={shown.time === time}
							onclick={() => seek(time)}>{time}초</button
						>
					{/each}
				</div>
			</div>
		{/if}
		{#if direct && !done}
			<p class="note">
				{run.phase === 'ready'
					? '출발할 빠르기 ' + run.next + 'm/s. '
					: run.phase === 'stepping' && !reviewing
						? '다음 1초의 빠르기 ' + run.next + 'm/s. '
						: ''}‘관찰 일시정지’는 차와 시계, 기록을 모두 멈춰요.
			</p>
		{/if}
	</div>
	<details class="model-notes">
		<summary>실제 자동차도 속력이 바로 바뀌나요?</summary>
		<p>
			실제 차는 속력을 바꾸는 데 시간이 걸려요. 여기서는 버튼을 누르거나 구간이 바뀌면 곧바로 새
			속력으로 움직여요.
		</p>
		<p>
			차의 한가운데를 기준으로 도로의 거리를 읽어요. 12초가 되면 기록을 마쳐요. 그때 보이는 숫자는
			마지막 순간의 속력이에요.
		</p>
		<p>
			‘천천히 보기’를 켜면 1초 동안의 움직임을 2초에 걸쳐 보여 줘요. 실제로 간 거리는 같아요. <a
				href="#source-graph-speed">속력과 이동 거리 자료 보기</a
			>
		</p>
	</details>
</figure>

<style>
	.dashboard {
		scroll-margin-top: 86px;
		padding-bottom: 1px;
	}
	.pending {
		display: none;
	}
	@media (scripting: enabled) {
		.pending {
			display: block;
		}
		.print {
			display: none;
		}
	}
	.lab {
		margin: 24px 0;
		padding: clamp(16px, 3vw, 28px);
		border-radius: 12px;
		background: #102e36;
		color: #eff6f3;
		font-size: 15px;
		line-height: 1.55;
		word-break: keep-all;
		font-variant-numeric: tabular-nums;
	}
	.lab p {
		margin: 9px 0;
		font-size: 15px;
		line-height: 1.55;
		color: inherit;
	}
	.lab p.task {
		font-size: 17px;
		font-weight: 650;
		min-height: 1.6em;
		margin: 14px 0 6px;
	}
	.lab p.note,
	.lab .model-notes,
	.lab .model-notes p {
		color: #c3d9da;
		font-size: 14px;
	}
	button {
		cursor: pointer;
		min-height: 44px;
		padding: 8px 13px;
		border: 1px solid #819ea3;
		border-radius: 5px;
		color: inherit;
		font-size: 15px;
		background: transparent;
	}
	button:disabled {
		opacity: 0.48;
		cursor: default;
	}
	button[aria-pressed='true'] {
		color: #102e36;
		background: #bde5df;
		border-color: #bde5df;
	}
	button.primary {
		background: #ffd19e;
		color: #142e36;
		border-color: #ffd19e;
		font-weight: 700;
	}
	button:focus-visible,
	input:focus-visible,
	summary:focus-visible {
		outline: 3px solid #ffe0b1;
		outline-offset: 3px;
	}
	.stages,
	.drive,
	.meters {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
	}
	.stages {
		margin-top: -6px;
	}
	.stages button {
		padding: 6px 2px;
		color: #c1dddd;
		background: transparent;
		border: 0;
		border-bottom: 1px solid #53747a;
		border-radius: 0;
	}
	.stages button[aria-pressed='true'] {
		color: #ffd19e;
		border-bottom: 3px solid;
		padding-bottom: 4px;
		font-weight: 700;
	}
	.meters {
		grid-template-columns: repeat(3, 1fr);
		margin: 12px 0 14px;
	}
	.meters div {
		display: flex;
		align-items: baseline;
		justify-content: center;
		gap: 8px;
	}
	.meters div + div {
		border-left: 1px solid #4c6f76;
	}
	.meters strong {
		font-size: 21px;
		line-height: 1.3;
		color: #ffd19e;
		min-width: 5ch;
	}
	.meters span {
		font-size: 14px;
		color: #c7deda;
	}
	.waiting .time {
		color: #9eeedc;
	}
	.drive,
	.actions,
	.transport {
		gap: 8px;
	}
	.drive {
		margin-bottom: 10px;
	}
	.drive button {
		padding: 6px 2px;
	}
	.transport,
	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
	}
	.transport button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 7px;
	}
	.rate,
	.replay label {
		cursor: pointer;
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: 14px;
		min-height: 44px;
	}
	.rate {
		margin-left: auto;
	}
	input {
		cursor: pointer;
		accent-color: #ffd19e;
		margin: 0;
	}
	input[type='range'] {
		flex: 1;
		min-width: 0;
		width: 0;
		height: 40px;
	}
	input[type='checkbox'] {
		width: 17px;
		height: 17px;
	}
	.replay {
		margin: 10px 0 16px;
		border-top: 1px solid #395e67;
	}
	.actions button {
		flex: 1;
		padding: 6px;
	}
	.status {
		margin: 10px 0;
	}
	.lab .success,
	.method {
		color: #ffdaab;
	}
	.model-notes {
		margin: 6px 0 0;
	}
	.model-notes summary {
		min-height: 44px;
		cursor: pointer;
		padding: 10px 0;
	}
	.model-notes a {
		color: #99ebdc;
		text-underline-offset: 4px;
	}
	@media (hover: hover) {
		button:enabled:hover {
			border-color: #ffd19e;
		}
		.stages button:hover {
			color: #ffe2b9;
		}
	}
	@media (max-width: 680px) {
		.stages button {
			font-size: 14px;
		}
		.meters div {
			flex-direction: column;
			align-items: center;
			gap: 0;
		}
		.meters strong {
			font-size: 18px;
			min-width: 0;
		}
		.meters span {
			font-size: 12px;
		}
		.drive,
		.actions,
		.transport {
			gap: 5px;
		}
		.lab p,
		.rate,
		.replay label {
			font-size: 14px;
		}
		.lab p.task {
			font-size: 15px;
			min-height: 3em;
		}
		button {
			padding: 6px 9px;
			font-size: 14px;
		}
		.transport button {
			gap: 5px;
		}
		.transport .rate {
			font-size: 13px;
			gap: 4px;
		}
	}
	@media (max-width: 555px) {
		.lab {
			padding: 14px;
		}
		.stages button {
			font-size: 13px;
			padding-inline: 5px;
			text-wrap: balance;
		}
		.actions button,
		.drive button {
			font-size: 13px;
			padding: 4px 1px;
		}
		.lab p.note {
			font-size: 13px;
		}
	}
	@media (max-width: 369px) {
		.stages button {
			padding-inline: 0;
		}
		.transport button {
			font-size: 13px;
			padding: 6px;
		}
		.drive button {
			font-size: 12px;
		}
		.rate {
			margin-left: 0;
		}
	}
</style>
