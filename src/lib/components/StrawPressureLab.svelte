<script lang="ts">
	import { onMount } from 'svelte';
	import { Tween } from 'svelte/motion';
	import StrawDiagram from './StrawDiagram.svelte';

	const waterDensityKgM3 = 1000;
	const gravityMs2 = 9.8;
	const maxDifferencePa = 1960;
	const settings = [
		{ label: '조금 낮추기', pa: 980 },
		{ label: '더 낮추기', pa: maxDifferencePa },
		{ label: '입 떼기', pa: 0 }
	];
	const pressure = new Tween(0);
	let ready = $state(false);
	function waterHeightCm(differencePa: number) {
		return Number(((differencePa / (waterDensityKgM3 * gravityMs2)) * 100).toFixed(1));
	}
	let heightCm = $derived(waterHeightCm(pressure.current));
	function setDifference(pa: number, animate: boolean) {
		const duration = animate && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 260 : 0;
		void pressure.set(pa, { duration });
	}
	onMount(() => {
		ready = true;
	});
</script>

<figure class="lab" id="straw-pressure" aria-labelledby="straw-lab-title">
	<figcaption><h3 id="straw-lab-title">공기의 압력으로 물 높이 바꾸기</h3></figcaption>
	<div class="measurement">
		<span>컵 수면 위 물 높이</span><strong>{heightCm} <small>cm</small></strong>
	</div>
	<StrawDiagram {heightCm} />
	{#if ready}
		<div class="presets" role="group" aria-label="빨대 위쪽의 압력 고르기">
			{#each settings as setting (setting.pa)}
				<button
					type="button"
					aria-pressed={pressure.target === setting.pa}
					onclick={() => setDifference(setting.pa, true)}>{setting.label}</button
				>
			{/each}
		</div>
		<label for="straw-slider">빨대 위쪽의 압력 낮추기</label>
		<input
			id="straw-slider"
			type="range"
			min="0"
			max={maxDifferencePa}
			step="49"
			value={pressure.target}
			aria-valuetext={`컵 수면 위 ${waterHeightCm(pressure.target)}cm, 압력 차이 ${pressure.target}Pa`}
			oninput={(event) => setDifference(event.currentTarget.valueAsNumber, false)}
		/>
		<div class="ends" aria-hidden="true"><span>바깥과 같게</span><span>더 낮게</span></div>
		<p class="result" role="status">
			{pressure.target === 0
				? '양쪽의 공기 압력이 같아요. 두 물 표면의 높이도 같아요.'
				: pressure.target === maxDifferencePa
					? '입 높이까지 물기둥을 받칠 수 있어요.'
					: '빨대 위쪽에서 덜 누르니 물이 컵 수면보다 높이 올라와요.'}
		</p>
	{:else}
		<p>
			빨대 위쪽의 압력을 조금 낮추면 물이 컵 수면 위 10cm까지, 더 낮추면 20cm까지 올라와요. 입을
			떼면 다시 0cm가 돼요.
		</p>
	{/if}
	<p class="scope">
		눈금은 물이 올라와 멈출 수 있는 높이를 보여줘요. 실제로 마시는 빠르기와 양은 계산하지 않아요.
	</p>
	<details class="model-notes">
		<summary>물 높이는 어떻게 계산했나요?</summary>
		<p>
			컵 표면의 공기 압력에서 빨대 위쪽의 공기 압력을 뺀 값이 압력 차이(Δp)예요. 차이가 0Pa이면 양쪽
			공기가 같은 세기로 눌러요.
		</p>
		<p>
			정지한 물기둥의 높이는 h = Δp / (ρg)로 계산해요. 물의 밀도(ρ)는 1,000kg/m³, 중력가속도(g)는
			9.8m/s²로 두었어요. 차이가 980Pa이면 0.10m, 1,960Pa이면 0.20m예요.
		</p>
		<p>
			컵은 바깥 공기에 열려 있고 빨대의 아래쪽 끝은 잠겨 있어요. 넓은 컵에서 물이 조금 줄어드는
			효과는 생략했어요. 빨대의 좁은 틈에서 표면장력이 물 높이에 주는 영향도 생략했어요. <a
				href="#source-straw-height">물기둥 계산의 근거 ↗</a
			>
		</p>
	</details>
</figure>

<style>
	.lab {
		margin: 24px 0;
		padding: clamp(16px, 4vw, 32px);
		background: #102e36;
		color: #f0f4f2;
		border-radius: 12px;
	}
	h3 {
		margin: 0;
		font-size: clamp(19px, 3vw, 24px);
		line-height: 1.45;
	}
	.measurement,
	.ends {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 8px;
	}
	.measurement {
		margin-top: 22px;
		font-size: 14px;
	}
	.measurement strong {
		font: 600 28px/1.2 var(--font-mono);
		color: #ffce94;
	}
	.measurement small {
		font-size: 15px;
	}
	.lab :global(svg) {
		max-width: 480px;
		margin: 14px auto;
	}
	.presets {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin: 12px 0 18px;
	}
	button {
		font: inherit;
		font-size: 15px;
		min-height: 44px;
		padding: 8px 14px;
		color: inherit;
		background: transparent;
		border: 1px solid #91abae;
		border-radius: 5px;
		cursor: pointer;
	}
	button[aria-pressed='true'] {
		background: #f3d0a5;
		border-color: #f3d0a5;
		color: #152c32;
	}
	button:focus-visible,
	input:focus-visible,
	summary:focus-visible,
	a:focus-visible {
		outline: 3px solid #ffce94;
		outline-offset: 3px;
	}
	label {
		font-size: 15px;
	}
	input {
		display: block;
		accent-color: #b0dbdb;
		width: 100%;
		min-height: 32px;
		margin: 0;
	}
	.ends,
	.lab .scope,
	details {
		font-size: 14px;
		color: #c5d9d9;
	}
	.lab p {
		color: inherit;
	}
	.result {
		margin: 18px 0 10px;
		font-weight: 650;
	}
	.scope,
	details {
		line-height: 1.65;
	}
	details {
		margin-top: 8px;
		border: 0;
	}
	summary {
		width: fit-content;
		min-height: 44px;
		padding-block: 8px;
		align-content: center;
		cursor: pointer;
	}
	a {
		color: #c6eeed;
	}
</style>
