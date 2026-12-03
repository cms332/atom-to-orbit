<script lang="ts">
	import { onMount } from 'svelte';
	import PlaybackIcon from './PlaybackIcon.svelte';
	import IceCupDrawing from './IceCupDrawing.svelte';
	import type { IceExperiment } from './ice-experiment.svelte';
	let { experiment }: { experiment: IceExperiment } = $props();
	const choices = ['넘칠 것 같아요', '그대로일 것 같아요', '낮아질 것 같아요'];
	let prediction = $state('');
	let ready = $state(false);
	const status = $derived(
		experiment.percent === 0
			? '처음 물높이를 기억해 두세요.'
			: experiment.percent === 100
				? '얼음이 모두 녹었어요. 물높이는 처음과 같아요!'
				: experiment.percent === 50
					? '처음 얼음의 절반이 녹았어요.'
					: '얼음이 작아지고 있어요. 물높이도 달라졌나요?'
	);
	function reset() {
		experiment.seek(0);
		prediction = '';
	}
	onMount(() => {
		ready = true;
		const media = matchMedia('(prefers-reduced-motion: reduce)');
		const pause = () => experiment.pause();
		media.addEventListener('change', pause);
		return () => {
			media.removeEventListener('change', pause);
			pause();
		};
	});
</script>

<svelte:document
	onvisibilitychange={() => {
		if (document.hidden) experiment.pause();
	}}
/>
<figure class="ice-lab" id="ice-cup">
	<figcaption><h2>얼음이 다 녹으면 물높이는 어떻게 될까요?</h2></figcaption>
	{#if ready}
		<div class="choices" role="group" aria-label="내 예상">
			{#each choices as choice (choice)}
				<button aria-pressed={prediction === choice} onclick={() => (prediction = choice)}
					>{choice}</button
				>
			{/each}
		</div>
		<p class="hint">
			{prediction
				? experiment.percent === 0
					? '이제 얼음을 녹여서 확인해 보세요.'
					: '내 예상과 물높이를 비교해 보세요.'
				: '예상을 건너뛰고 바로 녹여도 돼요.'}
		</p>
	{/if}
	<div class="drawing">
		<IceCupDrawing percent={experiment.percent} showInitialIce={experiment.hasFinishedMelting} />
	</div>
	{#if ready}
		<label for="ice-melt-slider">얼음이 녹은 정도 <strong>{experiment.percent}%</strong></label>
		<input
			id="ice-melt-slider"
			type="range"
			min="0"
			max="100"
			step="1"
			value={experiment.percent}
			aria-valuetext={experiment.percent === 50
				? '50%, 처음 얼음의 절반이 녹았어요'
				: experiment.percent + '%'}
			oninput={(e) => experiment.seek(+e.currentTarget.value)}
		/>
		<div class="buttons">
			<button
				class="primary-action"
				onclick={() => (experiment.playing ? experiment.pause() : experiment.play())}
				><PlaybackIcon playing={experiment.playing} />{experiment.playing
					? '잠깐 멈춤'
					: '녹여 보기'}</button
			>
			<button onclick={reset}>처음으로</button>
		</div>
	{/if}
	<p class="observation" role="status" aria-atomic="true">{status}</p>
	{#if experiment.hasFinishedMelting}
		<p>컵 안의 점선 테두리는 처음 얼음의 크기예요. 슬라이더를 움직여 비교해 보세요.</p>
	{/if}
	{#if experiment.percent === 100}<p class="follow">
			<a href="#ice-volume">물속에서 얼음이 차지하던 자리 살펴보기 ↓</a>
		</p>{/if}
	<p class="caption">얼음이 녹은 정도를 살펴보는 모형이에요. 실제 녹는 시간은 나타내지 않아요.</p>
	<details class="model-notes">
		<summary>이 모형에서는 무엇을 단순하게 했나요?</summary>
		<p>
			맹물로 만든 얼음을 맹물에 띄웠어요. 얼음은 바닥과 옆면에 닿지 않아요. 녹는 동안 증발하거나
			튀는 물은 없고, 온도에 따른 부피 변화도 생략했어요.
		</p>
		<p>
			안쪽이 가로·세로·높이 각각 8cm인 컵에 물 412mL와 얼음 100g이 있어요. 물과 얼음의 밀도는 각각
			약 1g/mL와 0.917g/mL로 두었어요. 처음 얼음 전체는 약 109mL이고, 물속에 잠긴 부분은 100mL예요.
		</p>
		<p>
			얼음은 정육면체 모양을 유지하며 작아져요. 남은 얼음의 무게로 물속에 잠긴 부피를 구해요. 컵
			안의 액체 부피와 잠긴 부피를 더해 밑면 넓이 64cm²로 나누면 지금 물높이가 나와요. <a
				href="#source-ice-glass">물높이의 원리 ↗</a
			>
			· <a href="#source-ice-density-value">얼음 밀도의 근거 ↗</a>
		</p>
	</details>
</figure>

<style>
	.ice-lab {
		background: #102d35;
		color: #f4f6f2;
		border-radius: 12px;
		margin: 20px 0 36px;
		padding: clamp(16px, 3.5vw, 28px);
		scroll-margin-top: 16px;
	}
	.ice-lab h2 {
		font-size: clamp(19px, 3vw, 23px);
		line-height: 1.45;
		margin: 0 0 15px;
		color: inherit;
	}
	.choices,
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
	button {
		min-height: 44px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		background: none;
		color: inherit;
		border: 1px solid #85a5a9;
		border-radius: 5px;
		padding: 7px 12px;
		font: inherit;
		font-size: 14px;
		cursor: pointer;
	}
	button[aria-pressed='true'] {
		background: #31535b;
		border-color: #efd0aa;
		box-shadow: inset 0 0 0 1px #efd0aa;
	}
	.primary-action {
		background: #efd0aa;
		color: #152c33;
		border-color: #efd0aa;
	}
	.drawing {
		width: 100%;
		max-width: 450px;
		margin: 24px auto 8px;
	}
	label {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		font-size: 15px;
	}
	label strong {
		color: #f2d0a8;
		font-variant-numeric: tabular-nums;
	}
	input {
		display: block;
		width: 100%;
		margin: 0;
		min-height: 44px;
		accent-color: #efca9e;
	}
	.ice-lab p {
		color: #c4d8d9;
		line-height: 1.75;
		font-size: 14px;
		margin: 12px 0 0;
	}
	.ice-lab .observation {
		color: #f6d6ae;
		font-size: 16px;
		font-weight: 650;
	}
	.ice-lab .caption {
		margin-top: 18px;
	}
	.ice-lab .follow a,
	.ice-lab details a {
		color: #cce8e6;
	}
	summary {
		display: list-item;
		min-height: 44px;
		padding: 12px 0;
		cursor: pointer;
		font-size: 14px;
	}
	.ice-lab .model-notes {
		margin-top: 8px;
		border: 0;
	}
	input:focus-visible {
		outline: 2px solid #f5d1a8;
		outline-offset: -2px;
	}
	@media (max-width: 480px) {
		.choices {
			gap: 6px;
		}
		.choices button {
			padding: 7px 9px;
		}
	}
</style>
