<script lang="ts">
	import { onMount } from 'svelte';
	import { orbitModel, stationDirections } from '$lib/data/free-fall';
	let position = $state(0),
		ready = $state(false);
	const earth = 115;
	const orbit =
		(earth * (orbitModel.earthRadiusMeters + orbitModel.altitudeMeters)) /
		orbitModel.earthRadiusMeters;
	const direction = $derived(stationDirections(position / 4));
	const sx = $derived(220 + orbit * direction.x),
		sy = $derived(205 + orbit * direction.y);
	const id = $props.id();
	onMount(() => {
		ready = true;
	});
</script>

<figure class="station-orbit" id="station-orbit">
	<figcaption><h3>지구 둘레로 계속 떨어지는 길</h3></figcaption>
	<svg
		viewBox="0 0 440 410"
		role="img"
		aria-label="고도 400km의 원형 궤도. 지구와 궤도는 같은 축척이며, 정거장의 이동 방향은 궤도의 접선, 중력 방향은 지구 중심을 향해요."
	>
		<defs
			><marker
				id={`${id}-travel`}
				markerWidth="7"
				markerHeight="7"
				refX="6"
				refY="3.5"
				orient="auto"><path d="M0 0L7 3.5L0 7" fill="#286875" /></marker
			><marker
				id={`${id}-gravity`}
				markerWidth="7"
				markerHeight="7"
				refX="6"
				refY="3.5"
				orient="auto"><path d="M0 0L7 3.5L0 7" fill="#ad622c" /></marker
			></defs
		>
		<circle cx="220" cy="205" r={earth} fill="#cee0df" stroke="#78a0a1" />
		<ellipse cx="220" cy="205" rx="48" ry={earth} fill="none" stroke="#98bcba" />
		<ellipse cx="220" cy="205" rx={earth} ry="44" fill="none" stroke="#98bcba" />
		<text x="220" y="211" text-anchor="middle" fill="#244c54" font-size="19">지구</text>
		<circle
			data-orbit
			cx="220"
			cy="205"
			r={orbit}
			fill="none"
			stroke="#507c84"
			stroke-dasharray="3 5"
		/>
		<g data-directions data-position={position}>
			<path
				data-travel
				d={`M${sx} ${sy}l${direction.travelX * 74} ${direction.travelY * 74}`}
				stroke="#286875"
				stroke-width="3"
				fill="none"
				marker-end={`url(#${id}-travel)`}
			/>
			<path
				data-gravity
				d={`M${sx} ${sy}l${direction.gravityX * 65} ${direction.gravityY * 65}`}
				stroke="#ad622c"
				stroke-width="3"
				stroke-dasharray="5 3"
				fill="none"
				marker-end={`url(#${id}-gravity)`}
			/>
			<circle data-station cx={sx} cy={sy} r="6" fill="#162a33" stroke="#f7f8f4" stroke-width="2" />
			<path d={`M${sx} ${sy}l${direction.x * 27} ${direction.y * 27}`} stroke="#586b74" />
			<text
				x={sx + direction.x * 37}
				y={sy + direction.y * 37 + 5}
				text-anchor={position === 1 ? 'start' : position === 3 ? 'end' : 'middle'}
				fill="#162a33"
				font-size="15">정거장</text
			>
		</g>
	</svg>
	<div class="legend">
		<span><b class="travel">→</b> 움직이는 방향</span><span
			><b class="gravity">⇢</b> 지구가 끄는 방향</span
		>
	</div>
	{#if ready}<div class="controls" aria-label="정거장 위치 선택">
			{#each ['위쪽', '오른쪽', '아래쪽', '왼쪽'] as label, i (label)}<button
					aria-pressed={position === i}
					onclick={() => (position = i)}>{label}</button
				>{/each}
		</div>{/if}
	<p class="caption">
		정거장은 옆으로 나아가고, 지구는 중심 쪽으로 끌어당겨요. 어디에 있든 길은 지구 둘레로 휘어져요.
	</p>
	<details class="model-notes">
		<summary>그림의 축척과 화살표 읽기</summary>
		<p>
			지구의 평균 반지름 6,371km와 고도 400km를 같은 축척으로 그렸어요. 점은 정거장의 위치를
			알아보기 쉽게 키웠어요. 원형 궤도를 가정한 모형이에요.
		</p>
		<p>
			실선 화살표는 그 순간 나아가는 방향, 점선 화살표는 중력이 작용하는 방향이에요. 두 화살표의
			길이로 속력과 힘의 크기를 비교할 수는 없어요. <a href="#source-float-earth"
				>지구 크기의 근거 ↗</a
			>
		</p>
	</details>
</figure>

<style>
	.station-orbit {
		margin: 32px 0;
		padding: 28px;
		background: var(--soft-teal);
		border-radius: 14px;
	}
	h3 {
		font-size: 21px;
		margin: 0;
	}
	svg {
		display: block;
		width: 100%;
		max-width: 480px;
		margin: auto;
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 8px 22px;
		font-size: 14px;
	}
	b {
		font-size: 24px;
		vertical-align: middle;
	}
	.travel {
		color: #286875;
	}
	.gravity {
		color: #ad622c;
	}
	.controls {
		display: flex;
		gap: 8px;
		flex-wrap: wrap;
		margin: 20px 0;
	}
	button {
		min-height: 44px;
		border: 1px solid var(--teal);
		border-radius: 5px;
		background: transparent;
		color: var(--ink);
		padding: 8px 12px;
	}
	button[aria-pressed='true'] {
		background: var(--teal);
		color: white;
	}
	figcaption,
	p {
		font-size: 14px;
		line-height: 1.9;
	}
	details {
		border: 0;
		padding: 0;
		margin-top: 12px;
		color: var(--muted);
		font-size: 13px;
	}
	summary {
		cursor: pointer;
		min-height: 44px;
		padding: 10px 0;
	}
	@media (max-width: 540px) {
		.station-orbit {
			padding: 20px 16px;
		}
	}
</style>
