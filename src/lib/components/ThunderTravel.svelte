<script lang="ts">
	import { onMount } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import PlaybackIcon from './PlaybackIcon.svelte';
	import { arrivalTimes, soundMetersPerSecond, thunderDistancePresetsKm } from '$lib/data/thunder';
	import { makeRumble } from '$lib/utils/thunder-audio';

	let distance = $state(1),
		elapsed = $state(0),
		ready = $state(false);
	let phase = $state<'idle' | 'preparing' | 'running' | 'stopped' | 'arrived' | 'unavailable'>(
		'idle'
	);
	let frame = 0,
		version = 0;
	let context = $state.raw<AudioContext>();
	let source: AudioBufferSourceNode | undefined;
	const timing = $derived(arrivalTimes(distance));
	const observerX = $derived(36 + distance * 104);
	const strikeVisible = $derived(phase === 'running' && elapsed < 0.2);
	const waveTime = $derived(
		prefersReducedMotion.current && phase !== 'arrived' ? Math.floor(elapsed * 6) / 6 : elapsed
	);
	const waveRadius = $derived(Math.min(distance * 1000, waveTime * soundMetersPerSecond) * 0.104);
	const lightVisible = $derived(elapsed >= timing.light);
	const result = $derived.by(() => {
		switch (phase) {
			case 'idle':
				return '거리를 고르고 시작해 보세요.';
			case 'preparing':
				return '소리를 준비하고 있어요.';
			case 'running':
				return lightVisible
					? '빛이 도착했어요. 소리가 오는 중이에요.'
					: '번쩍! 빛과 소리가 출발했어요.';
			case 'stopped':
				return '멈췄어요. 시작 버튼을 누르면 처음부터 볼 수 있어요.';
			case 'arrived':
				return '천둥이 도착했어요! 빛을 본 뒤 약 ' + timing.wait.toFixed(1) + '초를 기다렸어요.';
			case 'unavailable':
				return '소리를 켤 수 없어요. ‘소리 없이 시작’을 눌러 보세요.';
		}
	});
	function release() {
		version++;
		cancelAnimationFrame(frame);
		if (source) {
			source.onended = null;
			source.stop();
			source.disconnect();
			source = undefined;
		}
		if (context) {
			void context.close().catch(() => {});
			context = undefined;
		}
	}
	function stop() {
		release();
		phase = 'stopped';
	}
	function changeDistance(value: number) {
		release();
		distance = value;
		elapsed = 0;
		phase = 'idle';
	}
	async function start(audible: boolean) {
		release();
		const token = version;
		elapsed = 0;
		let now = () => performance.now() / 1000;
		if (audible) {
			phase = 'preparing';
			try {
				const audio = new AudioContext();
				context = audio;
				await audio.resume();
				if (token !== version) return;
				source = makeRumble(audio);
				now = () => audio.currentTime;
			} catch {
				if (token === version) {
					release();
					phase = 'unavailable';
				}
				return;
			}
		}
		const startedAt = now();
		phase = 'running';
		if (source) {
			source.start(startedAt + timing.sound);
			source.onended = () => {
				if (token !== version) return;
				// A delayed animation frame may still be pending when the sound ends.
				elapsed = timing.sound;
				phase = 'arrived';
				release();
			};
		}
		function update() {
			if (token !== version) return;
			elapsed = Math.min(timing.sound, Math.max(0, now() - startedAt));
			if (elapsed >= timing.sound) phase = 'arrived';
			else frame = requestAnimationFrame(update);
		}
		frame = requestAnimationFrame(update);
	}
	function leave() {
		if (phase === 'running' || phase === 'preparing') stop();
		else release();
	}
	onMount(() => {
		ready = true;
		return release;
	});
</script>

<svelte:document
	onvisibilitychange={() => {
		if (document.hidden) leave();
	}}
/>
<svelte:window onpagehide={leave} />
<figure id="thunder-travel" class="lab">
	<figcaption><h3>번개가 치면, 천둥은 언제 들릴까요?</h3></figcaption>
	<div class="panel-heading">
		<span>번개가 친 뒤</span><strong aria-live="off">{elapsed.toFixed(1)}<small>초</small></strong>
	</div>
	<div class="plot">
		<svg
			viewBox="-40 0 640 212"
			role="img"
			aria-label={'0~5km 눈금. 관찰 지점은 번개에서 ' + distance + 'km 떨어져 있어요.'}
		>
			<defs
				><clipPath id="thunder-wave-area"><rect x="-40" width="640" height="192" /></clipPath></defs
			>
			<g transform="translate(0 28)">
				<path
					d="M-40 158 Q60 137 104 147T213 141T345 139T477 126T600 138 V164H-40Z"
					fill="#214249"
				/>
				<path d="M-40 162 Q78 148 139 156T278 148T430 151T600 144V164H-40Z" fill="#2a5259" />
			</g>
			<g fill="none" stroke="#36565e" stroke-dasharray="2 6">
				{#each [1, 2, 3, 4, 5] as km (km)}<path d={'M' + (36 + 104 * km) + ' 65v127'} />{/each}
			</g>
			{#if strikeVisible && lightVisible}
				<path
					d={'M36 128H' + observerX}
					stroke="#efcc96"
					stroke-width="1.5"
					stroke-dasharray="5 4"
				/>
			{/if}
			{#if waveRadius > 0}
				<g clip-path="url(#thunder-wave-area)">
					<g data-wave={waveRadius} fill="none" stroke="#9eddda">
						{#each [0, 10, 20, 30] as offset, i (offset)}
							{#if waveRadius > offset}
								<circle
									cx="36"
									cy="128"
									r={waveRadius - offset}
									stroke-width={i === 0 ? 2.4 : 1.5}
									stroke-opacity={1 - i * 0.16}
									vector-effect="non-scaling-stroke"
								/>
							{/if}
						{/each}
					</g>
				</g>
			{/if}
			<path
				d="M13 63c-10-3-8-17 3-18 3-15 22-19 32-8 11-4 21 2 21 13 12 0 15 15 1 15H14Z"
				fill="#8cabad"
			/>
			{#if strikeVisible}
				<path data-lightning d="M39 65 26 92h13l-3 36 24-49H44l8-14Z" fill="#ffe4a8" />
			{/if}
			<path d={'M' + observerX + ' 93v99'} stroke="#e7eeea" stroke-width="1.6" />
			<path d={'M' + observerX + ' 95l16 5-16 6Z'} fill="#e7eeea" />
			<circle
				data-observer
				cx={observerX}
				cy="128"
				r="4"
				stroke="#e7eeea"
				fill={phase === 'arrived'
					? '#9eddda'
					: strikeVisible && lightVisible
						? '#f6ce88'
						: '#102e37'}
			/>
			<path d="M36 192H556" stroke="#90acac" />
			{#each [0, 1, 2, 3, 4, 5] as km (km)}<path
					d={'M' + (36 + km * 104) + ' 188v11'}
					stroke="#abc2c3"
				/>{/each}
		</svg>
		<div class="ticks" aria-hidden="true">
			{#each [0, 1, 2, 3, 4, 5] as km (km)}<span style:left={(km / 5) * 100 + '%'}>{km}km</span
				>{/each}
		</div>
	</div>
	<div class="legend">
		<span><i></i>빛</span><span><i></i>소리</span><span>⚑ 관찰 지점 · {distance}km</span>
	</div>
	<p class="status" role="status" aria-atomic="true">{result}</p>
	{#if ready}
		<label for="thunder-distance">번개가 생긴 곳까지의 거리 <b>{distance}km</b></label>
		<input
			id="thunder-distance"
			type="range"
			min="0.5"
			max="5"
			step="0.5"
			value={distance}
			aria-valuetext={distance + '킬로미터'}
			oninput={(event) => changeDistance(Number(event.currentTarget.value))}
		/>
		<div class="presets">
			{#each thunderDistancePresetsKm as km (km)}<button
					aria-pressed={distance === km}
					onclick={() => changeDistance(km)}>{km}km</button
				>{/each}
		</div>
		<div class="actions">
			<button class="sound" onclick={() => start(true)}
				><PlaybackIcon playing={false} />소리와 함께 시작</button
			><button onclick={() => start(false)}><PlaybackIcon playing={false} />소리 없이 시작</button>
			{#if phase === 'preparing' || phase === 'running' || (phase === 'arrived' && context)}<button
					onclick={stop}><PlaybackIcon playing={true} />정지</button
				>{/if}
		</div>
	{:else}<p>빛을 본 뒤 1km에서는 약 2.9초, 3km에서는 약 8.7초 뒤에 천둥이 도착해요.</p>{/if}
	<p class="caption">
		빛과 소리는 함께 출발해요. 번개가 친 자리에서 퍼지는 원을 보세요. 맨 바깥 원이 깃발에 닿으면
		천둥이 도착해요.
	</p>
	<details class="model-notes">
		<summary>이 모형은 어떻게 계산했나요?</summary>
		<p>
			번개의 한 지점에서 나온 빛과 소리가 같은 직선거리를 이동해요. 걸린 시간은 거리를 속력으로 나눈
			값이에요. 빛은 진공에서의 속력인 초속 299,792,458m를 쓰고, 공기에서 조금 느려지는 효과는
			생략했어요. 소리는 20℃의 건조한 공기에서 초속 약 343m로 계산했어요.
		</p>
		<p>
			{distance}km에서 빛이 오는 데는 약 {(timing.light * 1e6).toFixed(3)}μs, 소리는 약 {timing.sound.toFixed(
				3
			)}초가 걸려요. μs는 100만 분의 1초예요. 두 시간의 차이만큼 실제로 기다려요. 번개는 보이기 쉽게
			약 0.2초 동안 표시해요. 여러 겹의 원은 한 번의 천둥 소리가 사방으로 퍼지는 모습을 나타내요. 원
			사이의 간격은 보기 쉽게 벌렸어요.
		</p>
		<p>
			실제 번개는 길게 뻗고, 공기의 상태도 달라져요. 여기서는 소리가 처음 닿는 때만 비교해요. 짧은
			우르릉 소리는 모든 거리에서 같은 효과음이에요. <a href="#source-thunder-speed"
				>음속의 근거 ↗</a
			>
			· <a href="#source-moon-light-speed">광속의 근거 ↗</a>
		</p>
	</details>
</figure>

<style>
	.lab {
		margin: 32px 0;
		padding: clamp(16px, 4vw, 28px);
		background: #102e37;
		color: #f2f6f3;
		border-radius: 14px;
	}
	h3 {
		margin: 0 0 22px;
		font-size: 21px;
		line-height: 1.5;
	}
	.panel-heading,
	label,
	.legend,
	.presets,
	.actions {
		display: flex;
		align-items: center;
		gap: 8px;
		flex-wrap: wrap;
	}
	.panel-heading,
	label {
		justify-content: space-between;
		font-size: 14px;
	}
	.panel-heading strong {
		font: 600 30px/1.3 monospace;
		color: #efc99b;
		font-variant-numeric: tabular-nums;
	}
	small {
		font: 500 15px sans-serif;
		margin-left: 5px;
	}
	.plot svg {
		display: block;
		width: 100%;
		height: auto;
	}
	.ticks {
		position: relative;
		height: 22px;
		margin: 0 6.875% 0 11.875%;
		color: #c2d2d5;
		font: 12px monospace;
	}
	.ticks span {
		position: absolute;
		transform: translateX(-50%);
	}
	.legend {
		color: #cfdddd;
		gap: 16px;
		font-size: 13px;
		margin-top: 6px;
	}
	.legend span {
		display: inline-flex;
		gap: 6px;
		align-items: center;
	}
	.legend i {
		width: 16px;
		border-top: 2px dashed #efcc96;
	}
	.legend span:nth-child(2) i {
		border-top: 3px solid #9eddda;
	}
	.status {
		font-weight: 650;
		color: #f4d6ad;
		min-height: 1.7em;
		line-height: 1.7;
		margin: 16px 0 24px;
	}
	label b {
		color: #f4d6ad;
	}
	input {
		width: 100%;
		min-height: 44px;
		margin: 0;
		accent-color: #edcda2;
	}
	button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 7px;
		min-height: 44px;
		border-radius: 5px;
		border: 1px solid #82a4a8;
		background: transparent;
		color: inherit;
		padding: 8px 12px;
	}
	button[aria-pressed='true'] {
		background: #30525b;
		border-color: #e4c6a3;
	}
	.sound {
		background: #efc99b;
		color: #162a33;
		border-color: #efc99b;
	}
	.actions {
		margin-top: 16px;
	}
	.caption,
	details {
		color: #c2d2d5;
		font-size: 14px;
		line-height: 1.8;
	}
	.lab p:not(.status) {
		color: #c2d2d5;
	}
	.caption {
		margin: 22px 0 6px;
	}
	summary {
		cursor: pointer;
		padding: 10px 0;
		min-height: 44px;
	}
	details {
		border: 0;
		padding: 0;
	}
	a {
		color: inherit;
	}
	@media (max-width: 480px) {
		.status {
			min-height: 3.4em;
		}
		.legend {
			gap: 10px;
		}
		.actions button {
			flex: 1 1 auto;
		}
	}
</style>
