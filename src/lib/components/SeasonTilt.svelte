<script lang="ts">
	import { daylightModel } from '$lib/data/winter-days';
	const angle = (daylightModel.tiltDegrees * Math.PI) / 180;
	const axisX = 80 * Math.sin(angle),
		axisY = 80 * Math.cos(angle);
	const equatorX = 56 * Math.cos(angle),
		equatorY = 56 * Math.sin(angle);
</script>

{#snippet earth(x: number, y: number, summer: boolean, largeLabels = false)}
	<g data-earth data-season={summer ? 'summer' : 'winter'} transform={`translate(${x} ${y})`}>
		<circle r="56" fill="#183944" stroke="#286875" stroke-width="1.5" />
		<path
			data-lit-half={summer ? 'right' : 'left'}
			d={summer ? 'M0 -56A56 56 0 0 1 0 56Z' : 'M0 -56A56 56 0 0 0 0 56Z'}
			fill="#8bbfba"
		/>
		<path
			d={`M${-equatorX} ${-equatorY}L${equatorX} ${equatorY}`}
			stroke="#e6efeb"
			stroke-width="1.5"
			stroke-dasharray="4 4"
		/>
		<line
			data-axis
			x1={-axisX}
			y1={axisY}
			x2={axisX}
			y2={-axisY}
			stroke="#a76132"
			stroke-width="2.5"
		/>
		<text x={axisX + 8} y={-axisY + 5} font-size={largeLabels ? 18 : 16}>북극</text>
		<text x={-axisX - 8} y={axisY + 5} text-anchor="end" font-size={largeLabels ? 18 : 16}
			>남극</text
		>
		<circle cx="-19" cy="-26" r="3" fill="#f4e0b9" />
		<path d={`M-22 -27L${largeLabels ? -50 : -63} -45`} fill="none" stroke="#507c84" />
		<text x={largeLabels ? -50 : -63} y="-51" text-anchor="middle" font-size={largeLabels ? 18 : 15}
			>북반구</text
		>
	</g>
{/snippet}

{#snippet sun(x: number, y: number)}
	<g transform={`translate(${x} ${y})`}>
		<circle data-sun cx="0" cy="0" r="26" fill="#e8bd80" stroke="#a76132" stroke-width="1.5" />
		{#each [0, 45, 90, 135, 180, 225, 270, 315] as rotation (rotation)}
			<path d="M0 -34V-41" transform={`rotate(${rotation})`} stroke="#a76132" stroke-width="2" />
		{/each}
		<text y="65" text-anchor="middle" font-size="18">태양</text>
	</g>
{/snippet}

<figure class="season-tilt" id="season-tilt">
	<figcaption><h3>기울기는 그대로, 태양을 향한 쪽은 달라져요</h3></figcaption>
	<p>반년 차이가 나는 지구의 두 모습을 한 그림에 놓았어요.</p>
	<svg
		class="wide-scene"
		viewBox="0 0 660 300"
		role="img"
		aria-label="가운데 태양, 왼쪽 여름의 지구, 오른쪽 겨울의 지구. 두 자전축은 모두 오른쪽 위를 향해 평행해요. 왼쪽 지구는 오른쪽이 밝고, 오른쪽 지구는 왼쪽이 밝아요."
	>
		<text x="150" y="28" text-anchor="middle" font-size="18" font-weight="700">우리나라의 여름</text
		>
		<text x="150" y="51" text-anchor="middle" font-size="14">6월 무렵</text>
		<text x="510" y="28" text-anchor="middle" font-size="18" font-weight="700">우리나라의 겨울</text
		>
		<text x="510" y="51" text-anchor="middle" font-size="14">12월 무렵</text>
		<path d="M286 160H222M374 160H438" stroke="#a76132" stroke-width="2" />
		<path
			d="M231 154L222 160L231 166M429 154L438 160L429 166"
			fill="none"
			stroke="#a76132"
			stroke-width="2"
		/>
		{@render earth(150, 160, true)}
		{@render sun(330, 160)}
		{@render earth(510, 160, false)}
		<text x="150" y="277" text-anchor="middle" font-size="15">북극 쪽이 태양을 향해요</text>
		<text x="510" y="277" text-anchor="middle" font-size="15">북극 쪽이 태양 반대쪽을 향해요</text>
	</svg>
	<div class="small-scenes">
		{#each [true, false] as summer (summer)}
			<figure>
				<figcaption>
					<strong>우리나라의 {summer ? '여름' : '겨울'}</strong>
					<span>{summer ? '6월 무렵' : '12월 무렵'}</span>
				</figcaption>
				<svg
					viewBox="0 0 320 225"
					role="img"
					aria-label={summer
						? '여름. 지구의 북극 쪽이 오른쪽 태양을 향해 기울어져요. 지구의 오른쪽 절반이 밝아요.'
						: '겨울. 자전축은 그대로 오른쪽 위를 향해요. 북극 쪽은 왼쪽 태양의 반대쪽으로 기울어져요. 지구의 왼쪽 절반이 밝아요.'}
				>
					<path
						d={summer
							? 'M208 110H153M162 104L153 110L162 116'
							: 'M112 110H167M158 104L167 110L158 116'}
						fill="none"
						stroke="#a76132"
						stroke-width="2"
					/>
					{@render earth(summer ? 85 : 235, 110, summer, true)}
					{@render sun(summer ? 250 : 70, 110)}
				</svg>
				<p>{summer ? '북극 쪽이 태양을 향해요.' : '북극 쪽이 태양 반대쪽을 향해요.'}</p>
			</figure>
		{/each}
	</div>
	<p class="key">두 자전축은 같은 방향을 가리켜요.</p>
	<p>북극과 적도 사이가 우리나라가 있는 북쪽 절반, 북반구예요.</p>
	<p class="caption">지구와 태양의 크기, 두 천체 사이의 거리는 설명하기 쉽게 조절했어요.</p>
	<details class="model-notes">
		<summary>자전축의 기울기는 어떻게 읽나요?</summary>
		<p>
			지구의 자전축은 공전하는 평면에 수직인 방향에서 약 23.4° 기울어져 있어요. 이 그림에서는 위아래
			방향을 그 기준으로 삼았어요. 지구가 태양 둘레를 도는 1년 동안 자전축은 거의 같은 방향을
			유지해요. 두 지구는 반년 차이가 나는 위치를 함께 그린 것이에요.
			<a href="#source-winter-axis">설명의 근거 ↗</a>
		</p>
	</details>
</figure>

<style>
	.season-tilt {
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
		line-height: 1.9;
	}
	svg {
		display: block;
		width: 100%;
		fill: var(--ink);
	}
	.wide-scene {
		margin: 28px 0 8px;
	}
	.small-scenes {
		display: none;
	}
	.key {
		font-weight: 700;
		margin-bottom: 0;
		color: var(--teal);
	}
	.caption,
	details {
		color: var(--muted);
		font-size: 13px;
	}
	details {
		margin-top: 12px;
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
		.wide-scene {
			display: none;
		}
		.small-scenes {
			display: grid;
			gap: 30px;
			margin: 26px 0;
		}
		.small-scenes figure {
			margin: 0;
		}
		.small-scenes figcaption {
			display: flex;
			justify-content: space-between;
			align-items: baseline;
			gap: 10px;
			font-size: 16px;
		}
		.small-scenes figcaption span {
			font-size: 13px;
			color: var(--muted);
		}
		.small-scenes svg {
			max-width: 380px;
			margin: auto;
		}
		.small-scenes p {
			margin: 0;
			text-align: center;
		}
	}
</style>
