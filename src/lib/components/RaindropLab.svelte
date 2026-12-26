<script lang="ts">
	import RainShape from './RainShape.svelte';
	import PlaybackIcon from './PlaybackIcon.svelte';
	import { rainMotion } from './rain-motion.svelte';
	import './rain-instrument.css';
	const motion = rainMotion(4400);
	const presets = [
		{ name: '작은 방울', d: 0.5 },
		{ name: '중간 방울', d: 2 },
		{ name: '큰 방울', d: 4 }
	];
	let diameter = $state(2),
		air = $state(false),
		compare = $state(false);
	let observation = $derived(
		diameter < 1.2
			? '작은 공처럼 거의 둥글어요.'
			: diameter < 3
				? '가로로 조금 넓어요.'
				: '아랫면이 납작하고 윗면이 둥글어요.'
	);
	let stretch = $derived(1 + 0.015 * Math.sin(motion.progress * 4 * Math.PI));
	function choose(value: number) {
		motion.reset();
		diameter = value;
	}
	function reset() {
		choose(2);
		air = false;
		compare = false;
	}
</script>

<figure class="rain-instrument experiment" id="rain-shape" aria-labelledby="rain-title">
	<figcaption><h3 id="rain-title">빗방울 모양 관찰하기</h3></figcaption>
	<p class="note">빗방울을 따라 내려가며 옆에서 크게 본 모습이에요.</p>
	<RainShape {diameter} {air} {compare} {stretch} />
	<div class="reading">
		<strong>{diameter.toFixed(1)}<small> mm</small></strong><span role="status">{observation}</span>
	</div>
	{#if motion.ready}
		<label for="rain-diameter">빗방울의 크기</label>
		<input
			id="rain-diameter"
			type="range"
			min=".5"
			max="5"
			step=".1"
			value={diameter}
			aria-valuetext={diameter.toFixed(1) + '밀리미터. ' + observation}
			oninput={(e) => choose(Number(e.currentTarget.value))}
		/>
		<div class="buttons preset-row" role="group" aria-label="크기가 다른 방울 고르기">
			{#each presets as preset (preset.d)}
				<button aria-pressed={diameter === preset.d} onclick={() => choose(preset.d)}>
					{preset.name} <span class="size">· {preset.d.toFixed(1)}mm</span>
				</button>
			{/each}
		</div>
	{/if}
	<p class="note">
		이 방울에 든 물을 동그란 공 모양으로 모았을 때의 지름을 크기로 써요. 그림의 1mm 눈금은
		그대로예요.
	</p>
	{#if motion.ready}
		<div class="options">
			<label><input type="checkbox" bind:checked={air} /> 공기의 흐름 보기</label><label
				><input type="checkbox" bind:checked={compare} /> 동그란 모양과 비교</label
			>
		</div>
		{#if air}<p class="note">
				방울과 함께 내려가며 보면 공기는 아래에서 위로 지나가요. 화살표는 그 방향을 보여 줘요.
			</p>{/if}
		{#if compare}<p class="note">점선은 같은 양의 물을 동그랗게 모았을 때의 모습이에요.</p>{/if}
		<div class="buttons">
			{#if !motion.reduced}<button class="play" onclick={motion.toggle}
					><PlaybackIcon playing={motion.playing} />{motion.playing
						? '멈추기'
						: motion.progress > 0 && motion.progress < 1
							? '이어 보기'
							: '흔들리는 모습 보기'}</button
				>{/if}
			<button onclick={reset}>처음으로</button>
		</div>
		{#if motion.progress > 0}<p class="note">
				같은 방울이 잠깐씩 넓어졌다 오므라드는 모습을 천천히 보여 줘요.
			</p>{/if}
	{:else}
		<p>
			0.5mm 방울은 거의 둥글고, 위의 2mm 방울은 가로로 조금 넓어요. 4mm 방울은 밑이 더 납작해져요.
		</p>
	{/if}
	<details class="model-notes">
		<summary>같은 크기의 방울은 모두 이 모양일까요?</summary>
		<p>
			실제 방울은 흔들리거나 기울어지기도 해요. 그림은 일정한 빠르기로 떨어질 때의 대표 모양이에요.
			논문의 윤곽선 자료에서 크기 사이의 값을 이어 구하고 물의 양을 맞췄어요.
		</p>
		<p>
			흐름선과 흔들림은 관찰을 돕는 설명용 표시예요. <a href="#source-rain-outline"
				>윤곽선 자료 보기 ↗</a
			>
		</p>
	</details>
</figure>

<style>
	.reading {
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		gap: 2px 16px;
		margin: 10px 0 14px;
	}
	.reading strong {
		color: #ffcb94;
		font: 600 28px var(--font-mono, monospace);
	}
	.reading small {
		font-size: 15px;
	}
	.reading span {
		font-size: 16px;
	}
	@media (max-width: 600px) {
		.size {
			display: block;
		}
	}
	input[type='range'] {
		display: block;
		width: 100%;
		height: 36px;
		margin: 0;
	}
	.options {
		display: flex;
		flex-wrap: wrap;
		gap: 0 18px;
		margin-bottom: 8px;
	}
	.options label {
		display: flex;
		align-items: center;
		gap: 6px;
		min-height: 44px;
	}
</style>
