<script lang="ts">
	import { onMount } from 'svelte';
	import {
		daylightModel,
		daylightSeasons,
		daylightPhase,
		formatNoonOffset
	} from '$lib/data/winter-days';
	let noonOffset = $state(0),
		ready = $state(false);
	const position = $derived((noonOffset + 12) / 24);
	const timeLabel = $derived(formatNoonOffset(noonOffset));
	const phaseLabels = {
		'before-sunrise': '해가 뜨기 전이에요',
		day: '아직 낮이에요',
		'after-sunset': '해가 진 뒤예요'
	};
	onMount(() => {
		ready = true;
	});
</script>

<figure class="daylight-lab" id="daylight-comparison">
	<figcaption><h3>같은 하루, 다른 낮의 길이</h3></figcaption>
	<p id="daylight-instructions">표시선을 움직여 같은 때의 낮과 밤을 비교해 보세요.</p>
	<p class="selected-time">지금 비교하는 때 <strong>{timeLabel}</strong></p>
	<div class="comparison" style:--time-position={`${position * 100}%`}>
		<div class="time-axis" aria-hidden="true">
			<span>한밤</span><span>한낮</span><span>한밤</span>
		</div>
		<div class="shared-marker" aria-hidden="true"></div>
		{#each daylightSeasons as season (season.id)}
			{@const phase = daylightPhase(season.daylightHours, noonOffset)}
			<article class="season-row" data-season={season.id} aria-label={`${season.label}의 낮 길이`}>
				<header class="row-heading">
					<h4>{season.label} <small>{season.detail}</small></h4>
					<p class="duration">낮 <strong>{season.daylightLabel}</strong></p>
				</header>
				<div
					class="bar"
					data-daylight-bar
					role="img"
					aria-label={`${season.label}: 24시간 중 낮 ${season.daylightLabel}. ${timeLabel}, ${phaseLabels[phase]}.`}
				>
					<div
						class="day-span"
						data-daylight-span
						style:left={`${season.sunriseFraction * 100}%`}
						style:width={`${(season.daylightHours / 24) * 100}%`}
					>
						<span>낮</span>
					</div>
					<span class="night-label" style:left={`${(season.sunriseFraction / 2) * 100}%`}>밤</span>
					<span class="night-label" style:left={`${((1 + season.sunsetFraction) / 2) * 100}%`}
						>밤</span
					>
					<span class="time-marker" data-time-marker aria-hidden="true"></span>
				</div>
				<div class="boundaries" aria-hidden="true">
					<span style:left={`${season.sunriseFraction * 100}%`}>해 뜸</span>
					<span style:left={`${season.sunsetFraction * 100}%`}>해 짐</span>
				</div>
				<p class="daylight-status" data-daylight-status data-phase={phase}>{phaseLabels[phase]}</p>
			</article>
		{/each}
	</div>
	{#if ready}
		<div class="controls" aria-label="비교할 때 선택">
			<button aria-pressed={noonOffset === 0} onclick={() => (noonOffset = 0)}>한낮</button>
			<button aria-pressed={noonOffset === 5} onclick={() => (noonOffset = 5)}
				>한낮에서 5시간 뒤</button
			>
		</div>
		<label class="slider-label"
			>하루 중 언제일까요?
			<input
				type="range"
				min="-12"
				max="12"
				step="0.25"
				value={noonOffset}
				aria-valuetext={timeLabel}
				aria-describedby="daylight-instructions daylight-clock-note"
				oninput={(event) => (noonOffset = Number(event.currentTarget.value))}
			/>
		</label>
	{/if}
	<p class="caption" id="daylight-clock-note">
		계절마다 한낮을 가운데에 맞춘 비교 모형이에요. 실제 시계 시각을 나타내지는 않아요.
	</p>
	<p>
		하루는 모두 24시간이지만, 겨울에는 해가 떠 있는 구간이 짧아요. 한낮에서 5시간 뒤에는 여름과
		봄·가을은 아직 낮이고, 겨울은 해가 진 뒤예요.
	</p>
	<details class="model-notes">
		<summary>낮의 길이는 어떻게 계산했나요?</summary>
		<p>
			북위 {daylightModel.latitudeDegrees}°에서 여름의 하지, 봄·가을의 춘분·추분, 겨울의 동지 무렵을
			단순화한 모형이에요. 특정 도시의 관측 기록이나 계절 평균값은 아니에요.
		</p>
		<p>
			태양이 가장 높이 뜨는 때를 가운데에 맞췄어요. 실제 시계의 12시를 뜻하지는 않아요. 산이나
			건물이 없는 평평한 지평선을 가정하고, 태양의 중심이 지평선 위에 있는 시간을 계산했어요.
		</p>
		<p>
			위도를 φ, 태양의 적위를 δ라고 하면 낮의 길이 D는 다음과 같아요. δ는 여름 +23.44°, 봄·가을 0°,
			겨울 −23.44°로 두었어요.
		</p>
		<p class="formula">D = (24 ÷ π) × arccos(−tan φ × tan δ)</p>
		<p>
			각도를 라디안으로 바꿔 계산하면 D의 단위는 시간이에요. 막대의 길이와 낮·밤의 판단에는
			반올림하지 않은 값을 사용해요. <a href="#source-winter-daylight">계산 근거 ↗</a>
		</p>
		<p>
			실제 해돋이와 해넘이에는 태양의 크기와 공기에서 빛이 휘는 현상도 영향을 줘요. 이 효과를
			고려하면 관측되는 낮은 이 모형보다 조금 길어요. 그래서 춘분·추분에도 실제 낮과 밤이 정확히
			12시간씩은 아니에요. <a href="#source-winter-equinox">모형과 실제의 차이 ↗</a>
		</p>
	</details>
</figure>

<style>
	.daylight-lab {
		margin: 32px 0;
		padding: 28px;
		border-radius: 14px;
		background: #102e37;
		color: #f2f6f3;
	}
	h3 {
		margin: 0 0 10px;
		font-size: 21px;
		line-height: 1.5;
	}
	p {
		font-size: 14px;
		line-height: 1.9;
		color: #c2d2d5;
	}
	.selected-time {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 6px 16px;
		margin: 24px 0 20px;
	}
	.selected-time strong {
		color: #f1d1a2;
		font-size: 17px;
	}
	.comparison {
		position: relative;
		isolation: isolate;
	}
	.time-axis {
		display: flex;
		justify-content: space-between;
		color: #c2d2d5;
		font-size: 13px;
		padding-bottom: 15px;
	}
	.time-axis span:nth-child(2) {
		position: absolute;
		left: 50%;
		transform: translateX(-50%);
	}
	.shared-marker {
		position: absolute;
		z-index: -1;
		left: var(--time-position);
		top: 28px;
		bottom: 22px;
		border-left: 1px dashed #78979d;
	}
	.season-row {
		margin-bottom: 22px;
	}
	.row-heading {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 4px 12px;
		padding: 8px 0 10px;
		background: #102e37;
	}
	h4 {
		margin: 0;
		font-size: 17px;
	}
	h4 small {
		margin-left: 7px;
		font-size: 12px;
		font-weight: 400;
		color: #c2d2d5;
	}
	.duration {
		margin: 0;
		font-size: 13px;
	}
	.duration strong {
		color: #f2f6f3;
		font-variant-numeric: tabular-nums;
	}
	.bar {
		position: relative;
		height: 47px;
		border-radius: 4px;
		background: #244750;
		box-shadow: inset 0 0 0 1px #78979d;
		overflow: hidden;
	}
	.day-span {
		position: absolute;
		top: 0;
		bottom: 0;
		display: grid;
		place-items: center;
		background: #edcda2;
		color: #162a33;
		font-size: 14px;
		font-weight: 700;
	}
	.night-label {
		position: absolute;
		top: 50%;
		transform: translate(-50%, -50%);
		font-size: 13px;
		color: #eef4f2;
		z-index: 1;
		background: #244750;
		padding: 2px 4px;
	}
	.day-span > span {
		position: relative;
		z-index: 1;
		background: #edcda2;
		padding: 2px 4px;
	}
	.time-marker {
		position: absolute;
		left: var(--time-position);
		top: 0;
		bottom: 0;
		width: 3px;
		transform: translateX(-50%);
		background: #f7f8f4;
		box-shadow: 0 0 0 1px #162a33;
	}
	.boundaries {
		height: 27px;
		position: relative;
		font-size: 12px;
		color: #e7ecea;
	}
	.boundaries span {
		position: absolute;
		top: 5px;
		transform: translateX(-50%);
		background: #102e37;
		padding: 0 3px;
		white-space: nowrap;
	}
	.daylight-status {
		margin: 0;
		padding: 2px 0;
		background: #102e37;
		font-size: 14px;
		font-weight: 600;
	}
	.daylight-status[data-phase='after-sunset'] {
		color: #f1d1a2;
	}
	.controls {
		display: flex;
		gap: 8px;
		flex-wrap: wrap;
		margin: 26px 0 16px;
	}
	button {
		min-height: 44px;
		padding: 8px 12px;
		border: 1px solid #84a4a8;
		border-radius: 5px;
		background: transparent;
		color: inherit;
	}
	button[aria-pressed='true'] {
		background: #edcda2;
		color: #162a33;
	}
	.slider-label {
		display: block;
		margin-top: 16px;
		font-size: 14px;
	}
	input {
		display: block;
		width: 100%;
		margin: 6px 0;
		min-height: 44px;
		accent-color: #edcda2;
	}
	.caption,
	details {
		font-size: 13px;
		color: #c2d2d5;
	}
	details {
		border: 0;
		padding: 0;
		margin-top: 14px;
	}
	summary {
		min-height: 44px;
		padding: 10px 0;
		cursor: pointer;
	}
	a {
		color: inherit;
	}
	.formula {
		overflow-wrap: anywhere;
		font-family: monospace;
	}
	@media (max-width: 540px) {
		.daylight-lab {
			padding: 20px 16px;
		}
		.row-heading {
			display: block;
		}
		.duration {
			margin-top: 4px;
		}
		.selected-time {
			display: block;
		}
		.selected-time strong {
			display: block;
			margin-top: 4px;
		}
	}
</style>
