<script lang="ts">
	import {
		daylightModel,
		daylightPhase,
		daylightSeasons,
		formatNoonOffset,
		latitudePosition,
		projectedNorth
	} from '$lib/data/winter-days';
	import DaylightTimeControls from './DaylightTimeControls.svelte';

	let { noonOffset = $bindable() }: { noonOffset: number } = $props();
	const radius = 56;
	const axisX = 76 * projectedNorth.x;
	const axisY = 76 * projectedNorth.y;

	function trackSegment(summer: boolean, from: number, to: number) {
		return Array.from({ length: 49 }, (_, i) => {
			const { x, y } = latitudePosition(summer, from + ((to - from) * i) / 48);
			return `${i ? 'L' : 'M'}${(x * radius).toFixed(2)} ${(y * radius).toFixed(2)}`;
		}).join(' ');
	}

	const globes = daylightSeasons
		.filter((season) => season.id !== 'equinox')
		.map((season) => {
			const summer = season.id === 'summer';
			const sunset = season.daylightHours / 2;
			return {
				...season,
				summer,
				dayPath: trackSegment(summer, -sunset, sunset),
				nightPath: trackSegment(summer, sunset, 24 - sunset)
			};
		});
</script>

<figure class="season-tilt" id="season-tilt">
	<figcaption><h3>우리나라가 하루 동안 지나가는 길</h3></figcaption>
	<p>
		반년 차이가 나는 두 지구예요. 점은 우리나라의 한 곳(북위 {daylightModel.latitudeDegrees}°)이에요.
		지구가 한 바퀴 돌면 점도 선을 따라 한 바퀴 돌아요.
	</p>
	<div class="season-labels">
		{#each globes as globe (globe.id)}
			<div><strong>{globe.label}</strong><span>{globe.summer ? '하지' : '동지'} 무렵</span></div>
		{/each}
	</div>
	<svg viewBox="0 0 404 163" role="img" aria-labelledby="tilt-title tilt-description">
		<title id="tilt-title">태양 양쪽에 있는 여름과 겨울의 지구</title>
		<desc id="tilt-description"
			>두 자전축이 오른쪽 위로 나란히 기울어져 있어요. 여름 지구는 오른쪽, 겨울 지구는 왼쪽이 햇빛을
			받아요. {formatNoonOffset(noonOffset)}에
			{#each globes as globe (globe.id)}{globe.label}의 점은 {daylightPhase(
					globe.daylightHours,
					noonOffset
				) === 'day'
					? '밝은 쪽'
					: '어두운 쪽'}에 있어요.
			{/each}
		</desc>
		<g transform="translate(202 84)">
			<circle data-sun cx="0" cy="0" r="15" fill="#e8bd80" stroke="#a76132" stroke-width="1.5" />
			{#each [0, 45, 90, 135, 180, 225, 270, 315] as rotation (rotation)}
				<path
					d="M0 -19V-24"
					transform={`rotate(${rotation})`}
					stroke="#a76132"
					stroke-width="1.6"
				/>
			{/each}
			<path
				d="M-29 0h-23l5 -4m-5 4l5 4 M29 0h23l-5 -4m5 4l-5 4"
				fill="none"
				stroke="#985726"
				stroke-width="1.6"
			/>
			<text y="46" text-anchor="middle">태양</text>
		</g>
		{#each globes as globe (globe.id)}
			{@const point = latitudePosition(globe.summer, noonOffset)}
			<g data-earth data-season={globe.id} transform={`translate(${globe.summer ? 85 : 319} 84)`}>
				<circle r={radius} fill="#183944" stroke="#286875" stroke-width="1.5" />
				<path
					data-lit-half={globe.summer ? 'right' : 'left'}
					d={globe.summer ? 'M0 -56A56 56 0 0 1 0 56Z' : 'M0 -56A56 56 0 0 0 0 56Z'}
					fill="#a6cac3"
				/>
				<line
					data-axis
					x1={-axisX}
					y1={-axisY}
					x2={axisX}
					y2={axisY}
					stroke="#a76132"
					stroke-width="1.8"
				/>
				<text x={axisX + 4} y={axisY + 2}>북극</text>
				<text x={-axisX - 4} y={-axisY + 8} text-anchor="end">남극</text>
				<path data-track="day" d={globe.dayPath} fill="none" stroke="#85431d" stroke-width="3" />
				<path
					data-track="night"
					d={globe.nightPath}
					fill="none"
					stroke="#d6e9ea"
					stroke-width="2.5"
					stroke-dasharray="3 2.5"
				/>
				<circle
					data-location
					cx={point.x * radius}
					cy={point.y * radius}
					r="4.6"
					fill="#fffaf0"
					stroke="#162a33"
					stroke-width="2.3"
				/>
			</g>
		{/each}
	</svg>
	<div class="season-labels status">
		{#each globes as globe (globe.id)}
			<span data-globe-phase={daylightPhase(globe.daylightHours, noonOffset)}>
				{globe.label} · {daylightPhase(globe.daylightHours, noonOffset) === 'day' ? '낮' : '밤'}
			</span>
		{/each}
	</div>
	<p id="tilt-track-guide">
		실선은 햇빛을 받는 길, 점선은 밤에 지나는 길이에요. 지구 뒤쪽의 길도 비쳐 보이게 그렸어요.
	</p>
	<DaylightTimeControls bind:noonOffset describedBy="tilt-track-guide tilt-time-note" />
	<p class="caption" id="tilt-time-note">
		비스듬히 보면 길의 일부가 짧아 보여요. 낮이 몇 시간인지는 아래의 <a href="#daylight-comparison"
			>24시간 막대</a
		>에서 비교해 보세요.
	</p>
	<details class="model-notes">
		<summary>자전축의 기울기는 어떻게 읽나요?</summary>
		<p>
			지구의 자전축은 공전하는 평면에 수직인 방향에서 약 23.4° 기울어져 있어요. 두 지구의 자전축은
			같은 방향을 가리켜요. 북극 쪽이 태양을 향해 기울면 우리나라의 여름, 반대쪽으로 기울면
			겨울이에요. 지구와 태양의 크기와 거리는 보기 쉽게 조절했어요. <a href="#source-winter-axis"
				>설명의 근거 ↗</a
			>
		</p>
	</details>
</figure>

<style>
	.season-tilt {
		--control-accent: var(--teal);
		--control-on-accent: white;
		margin: 32px 0;
		padding: 28px;
		border-radius: 14px;
		background: var(--soft-teal);
	}
	h3 {
		margin: 0;
		font-size: 21px;
		line-height: 1.5;
	}
	p {
		font-size: 14px;
		line-height: 1.85;
	}
	.season-labels {
		display: grid;
		grid-template-columns: 42% 42%;
		justify-content: space-between;
		text-align: center;
		margin-top: 24px;
	}
	.season-labels strong {
		display: block;
		font-size: 18px;
	}
	.season-labels div span {
		font-size: 13px;
		color: var(--muted);
	}
	svg {
		display: block;
		width: 100%;
		fill: var(--ink);
	}
	svg text {
		font-size: 12px;
	}
	.status {
		margin: 0;
		font-size: 14px;
		font-weight: 700;
		color: var(--ink);
	}
	.caption,
	details {
		color: var(--muted);
		font-size: 13px;
	}
	details {
		margin: 12px 0 0;
		border: 0;
		padding: 0;
	}
	summary {
		min-height: 44px;
		padding: 10px 0;
		cursor: pointer;
	}
	a {
		color: inherit;
	}
	@media (max-width: 600px) {
		.season-tilt {
			padding: 20px 16px;
		}
		svg text {
			font-size: 18px;
		}
	}
</style>
