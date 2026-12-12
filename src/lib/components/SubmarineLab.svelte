<script lang="ts">
	import { onMount } from 'svelte';
	import PlaybackIcon from './PlaybackIcon.svelte';
	import { diveForces, floorDepth, initialDive, stepDive, subModel } from '$lib/data/submarine';

	let dive = $state.raw({ ...initialDive });
	let targetL = $state(initialDive.waterL);
	let playing = $state(false);
	let canResume = $state(false);
	let ready = $state(false);
	const forces = $derived(diveForces(dive));
	const imbalance = $derived(forces.weightN - forces.buoyancyN);
	const waterFlow = $derived(Math.sign(targetL - dive.waterL));
	const motion = $derived(
		dive.velocityMS > 0.002
			? '내려가는 중'
			: dive.velocityMS < -0.002
				? '올라가는 중'
				: '거의 멈췄어요'
	);
	const place = $derived(
		dive.depthM >= floorDepth
			? '바닥에 닿았어요'
			: dive.depthM < subModel.heightRadiusM
				? '몸체 일부가 물 위에 있어요'
				: '물속에 있어요'
	);
	const comparison = $derived(
		Math.abs(imbalance) < 0.05
			? '두 힘이 같아요'
			: imbalance > 0
				? '무게가 더 커요'
				: '부력이 더 커요'
	);
	const fillHeight = $derived((68 * dive.waterL) / subModel.capacityL);
	const upLength = $derived(forces.buoyancyN * 0.047);
	const downLength = $derived(forces.weightN * 0.047);
	const pixelsPerMeter = 44;
	const surfaceY = 27;
	let frame = 0;
	let lastTime: number | undefined;
	let remainder = 0;

	function pause() {
		cancelAnimationFrame(frame);
		playing = false;
		lastTime = undefined;
	}
	function tick(now: number) {
		if (!playing) return;
		if (lastTime !== undefined) remainder += Math.min((now - lastTime) / 1000, 0.2);
		lastTime = now;
		let next = dive;
		while (remainder >= subModel.stepS) {
			next = stepDive(next, targetL);
			remainder -= subModel.stepS;
		}
		dive = next;
		if (
			dive.waterL === targetL &&
			Math.abs(dive.velocityMS) < 0.00001 &&
			(Math.abs(imbalance) < 0.001 || (dive.depthM >= floorDepth && imbalance >= 0))
		) {
			pause();
			canResume = false;
			return;
		}
		frame = requestAnimationFrame(tick);
	}
	function run() {
		if (playing) return;
		playing = true;
		canResume = true;
		frame = requestAnimationFrame(tick);
	}
	function adjust(liters: number) {
		targetL = liters;
		run();
	}
	function reset() {
		pause();
		remainder = 0;
		dive = { ...initialDive };
		targetL = initialDive.waterL;
		canResume = false;
	}
	onMount(() => {
		ready = true;
		const visibility = () => {
			if (document.hidden) pause();
		};
		document.addEventListener('visibilitychange', visibility);
		return () => {
			pause();
			document.removeEventListener('visibilitychange', visibility);
		};
	});
</script>

<figure class="lab" id="submarine-lab">
	<figcaption>물속 실험 <span>작은 무인 잠수함</span></figcaption>
	<div class="panels">
		<div class="ocean">
			<svg
				viewBox="0 0 176 222"
				role="img"
				aria-label={`잠수함 중심은 수면 아래 ${dive.depthM.toFixed(2)}m. ${place}. ${motion}.`}
			>
				<rect x="-176" y="0" width="528" height="222" fill="#dce9e4" />
				<rect x="-176" y={surfaceY} width="528" height={4 * pixelsPerMeter} fill="#285b66" />
				{#each [0, 1, 2, 3, 4] as depth (depth)}
					{@const y = surfaceY + depth * pixelsPerMeter}
					<path
						d={`M-176 ${y}H352`}
						stroke={depth === 0 ? '#a8e0d9' : '#699197'}
						stroke-dasharray={depth === 0 ? 'none' : '2 5'}
					/>
					{#if depth > 0 && depth < 4}<text x="9" y={y - 4} fill="#deeeeb">{depth}m</text>{/if}
				{/each}
				<text x="10" y="19" fill="#193d47">수면</text>
				<rect x="-176" y="203" width="528" height="19" fill="#ad9579" />
				<text x="9" y="218" fill="#172e35">바닥 · 4m</text>
				<g data-craft transform={`translate(100 ${surfaceY + dive.depthM * pixelsPerMeter})`}>
					<ellipse
						rx={subModel.lengthRadiusM * pixelsPerMeter}
						ry={subModel.heightRadiusM * pixelsPerMeter}
						fill="#efbf80"
						stroke="#193a43"
					/>
					<path d="M-17 3h32" stroke="#8a6647" stroke-width="1" />
					<circle cx="8" cy="-2" r="4.5" fill="#285562" stroke="#fff0cd" stroke-width="1.3" />
					<path d="M-13 -3h7m-7 3h7" stroke="#8a6647" stroke-width="1.5" />
				</g>
				<path d="M-176 27H352" stroke="#bee8e1" stroke-dasharray="4 3" fill="none" />
			</svg>
			<p>
				중심 깊이 <strong>{dive.depthM.toFixed(2)} m</strong>
				<small
					>{place}{#if dive.depthM >= floorDepth && imbalance > 0}. 바닥이 몸체를 받쳐 줘요.{/if}</small
				>
			</p>
		</div>
		<div class="instrument">
			<p>
				탱크 속 물
				<span><strong>현재 {dive.waterL.toFixed(1)} L</strong> · 목표 {targetL} L</span>
			</p>
			<svg
				viewBox="0 0 264 158"
				role="img"
				aria-label={`탱크 물 ${dive.waterL.toFixed(1)}리터. ${comparison}. ${waterFlow > 0 ? '물이 들어가고 공기가 빠져나와요.' : waterFlow < 0 ? '저장 통의 공기가 들어가고 물이 빠져나와요.' : '물이 드나들지 않아요.'}`}
			>
				<defs
					><clipPath id="tank-inside"><rect x="69" y="44" width="84" height="68" rx="6" /></clipPath
					></defs
				>
				<!-- Separate passages for stored air, vented air and water. -->
				<g stroke="#a1babc" fill="none" stroke-width="3">
					<path d="M30 77V29H84V44" /><path d="M133 44V23h25" /><path d="M110 112v20h35" />
				</g>
				<rect
					x="17"
					y="65"
					width="26"
					height="46"
					rx="11"
					stroke="#bda27d"
					stroke-width="2"
					fill="#5c513e"
				/>
				<path d="M19 80h22m-22 16h22" stroke="#cfb896" stroke-width="2" />
				<text x="29" y="130" text-anchor="middle">공기 통</text>
				<g clip-path="url(#tank-inside)">
					<rect x="69" y="44" width="84" height="68" fill="#f1dfbd" />
					<rect
						data-water
						x="69"
						y={112 - fillHeight}
						width="84"
						height={fillHeight}
						fill="#56a8b3"
					/>
					{#if dive.waterL > 0 && dive.waterL < 20}<path
							d={`M69 ${112 - fillHeight}h84`}
							stroke="#c8f6ee"
							stroke-width="2"
						/>{/if}
					{#if fillHeight < 46}<text x="111" y="60" class="inside">공기</text>{/if}
					{#if fillHeight > 20}<text x="111" y="105" class="inside">물</text>{/if}
				</g>
				<rect
					x="68"
					y="43"
					width="86"
					height="70"
					rx="7"
					fill="none"
					stroke="#d3e1de"
					stroke-width="2"
				/>
				{#if waterFlow > 0}
					<path d="M149 132h-39v-14m-4 5 4-5 4 5" class="water-arrow" />
					<path d="M133 40V23h24m-5-4 5 4-5 4" class="air-arrow" />
				{:else if waterFlow < 0}
					<path d="M30 64V29h54v12m-4-5 4 5 4-5" class="air-arrow" />
					<path d="M110 115v17h39m-5-4 5 4-5 4" class="water-arrow" />
				{/if}
				<g transform="translate(213 79)">
					<path d={`M0 0V${-upLength}m-5 6 5-6 5 6`} class="water-arrow" />
					<path d={`M0 0V${downLength}m-5 -6 5 6 5 -6`} class="air-arrow" />
					<circle r="3" fill="#fff6e6" />
					<text text-anchor="middle" y="-58">부력 ↑</text><text text-anchor="middle" y="71"
						>무게 ↓</text
					>
				</g>
			</svg>
			<p class="flow">
				{waterFlow > 0
					? '물이 들어가고 공기가 나가요.'
					: waterFlow < 0
						? '공기 통에서 온 공기가 물을 밀어내요.'
						: '탱크 안의 물이 그대로예요.'}
			</p>
		</div>
	</div>
	<div class="readings" aria-live="polite" aria-atomic="true">
		<p>두 힘의 비교 <strong>{comparison}</strong></p>
		<p>지금 움직임 <strong>{motion}</strong></p>
	</div>
	{#if ready}
		<div class="actions" aria-label="물탱크 조절" role="group">
			{#each [{ liters: 20, label: '물 채우기' }, { liters: 10, label: '균형 맞추기' }, { liters: 0, label: '공기로 물 밀어내기' }] as action (action.liters)}
				<button aria-pressed={targetL === action.liters} onclick={() => adjust(action.liters)}
					>{action.label}</button
				>
			{/each}
		</div>
		<div class="playback">
			<button disabled={!canResume} onclick={() => (playing ? pause() : run())}
				><PlaybackIcon {playing} />{playing ? '잠깐 멈춤' : '계속 보기'}</button
			>
			<button onclick={reset}>처음으로</button>
		</div>
	{:else}
		<p class="fallback">
			처음에는 탱크에 물이 10L 있고 두 힘이 같아요. 물을 더 담으면 내려가고, 물을 밀어내면 다시
			올라와요.
		</p>
	{/if}
	<details class="model-notes">
		<summary>계산과 모형 설명</summary>
		<p>
			지금 질량은 {forces.massKg.toFixed(1)}kg, 물에 잠긴 부피는 {(forces.volumeM3 * 1000).toFixed(
				1
			)}L예요. 부력은 {forces.buoyancyN.toFixed(1)}N, 무게는 {forces.weightN.toFixed(1)}N이에요.
			N(뉴턴)은 힘의 단위예요.
		</p>
		<p>
			잔잔한 민물에서 바깥 부피 100L, 빈 질량 90kg인 타원체를 가정했어요. 20L 탱크에 물은 1초에 1L씩
			드나들어요. 완전히 잠긴 이 모형은 물 10L에서 균형을 이뤄요. 바닥에 닿으면 바닥도 몸체를 받쳐
			줘요.
		</p>
		<p>
			무게는 전체 질량 × 9.8, 부력은 물의 밀도(1,000kg/m³) × 9.8 × 잠긴 부피(m³)로 계산해요. 몸체
			중심 깊이를 높이 반지름(0.25m)으로 나눈 값을 −1과 1 사이로 제한해 s라고 하면, 잠긴 비율은 (2 +
			3s − s³) / 4예요.
		</p>
		<p>
			물의 저항은 속도에 비례하며 반대 방향으로 작용해요(계수 120kg/s). 들어오는 물은 처음에 정지해
			있고, 나가는 물은 몸체와 같은 수직 속도를 갖는다고 두었어요. 공기의 질량 변화는 생략했어요.
			실제 잠수함은 여러 탱크와 방향을 조절하는 날개도 써요. 이 체험의 이동 시간은 모형에서 계산한
			값이에요.
		</p>
		<p><a href="#source-sub-buoyancy">잠긴 부피와 부력의 관계 ↗</a></p>
	</details>
</figure>

<style>
	.lab {
		margin: 24px 0;
		padding: clamp(15px, 3vw, 28px);
		border-radius: 12px;
		background: #102e37;
		color: #f4f5ee;
	}
	figcaption {
		font-size: 20px;
		font-weight: 700;
		margin-bottom: 17px;
	}
	figcaption span {
		margin-left: 8px;
		color: #c0d3d2;
		font-size: 14px;
		font-weight: 400;
	}
	.panels {
		display: grid;
		grid-template-columns: minmax(0, 0.82fr) minmax(0, 1fr);
		gap: 18px;
		align-items: center;
	}
	.ocean,
	.instrument {
		min-width: 0;
	}
	svg {
		display: block;
		width: 100%;
		height: auto;
	}
	.ocean svg {
		max-height: 240px;
		background: #254f5b;
		border-radius: 6px;
	}
	svg text {
		font-family: inherit;
		font-size: 13px;
	}
	.instrument text {
		fill: #e0eeec;
	}

	.instrument .inside {
		fill: #153944;
		text-anchor: middle;
		font-weight: 650;
	}
	.water-arrow,
	.air-arrow {
		fill: none;
		stroke-width: 3;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.water-arrow {
		stroke: #8bd9e2;
	}
	.air-arrow {
		stroke: #f1bf81;
	}
	.lab p {
		color: #cde1e0;
		font-size: 14px;
		line-height: 1.65;
		margin: 0;
	}
	.ocean p,
	.instrument p:first-child,
	.readings p {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 2px 5px;
	}
	.ocean p {
		padding-top: 5px;
	}
	.ocean small {
		width: 100%;
		font-size: 12px;
		color: #c2d8d7;
	}
	.lab strong {
		color: #f4f5ee;
		font-variant-numeric: tabular-nums;
	}
	.instrument p:first-child strong {
		color: #f2c992;
	}
	.instrument p.flow {
		color: #c2d8d7;
		font-size: 13px;
	}
	.readings {
		margin: 18px 0 13px;
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 6px 20px;
	}
	.readings p {
		display: block;
		color: #c3d5d3;
		font-size: 12px;
	}
	.readings strong {
		display: block;
		color: #f4f6ef;
		font-size: 16px;
	}
	.actions,
	.playback {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}
	.playback {
		margin: 7px 0;
	}
	button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 7px;
		min-height: 44px;
		padding: 7px 11px;
		border: 1px solid #96acae;
		border-radius: 5px;
		color: inherit;
		background: transparent;
		font-size: 14px;
	}
	button[aria-pressed='true'] {
		background: #f0cfa4;
		color: #182f38;
		border-color: #f0cfa4;
	}
	button:disabled {
		opacity: 0.5;
	}
	details {
		border: 0;
		padding: 0;
		margin-top: 12px;
		color: #cee0dd;
		font-size: 13px;
	}
	summary {
		min-height: 44px;
		align-content: center;
		cursor: pointer;
	}
	.lab details p {
		font-size: 13px;
		margin: 8px 0;
	}
	details a {
		color: inherit;
	}
	@media (max-width: 580px) {
		.panels {
			grid-template-columns: 1fr;
			gap: 10px;
		}
		.ocean {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(76px, 34%);
			align-items: center;
			gap: 12px;
		}
		.ocean svg {
			height: 160px;
		}
		svg text {
			font-size: 16px;
		}
		.ocean p {
			display: grid;
			align-content: center;
			padding: 0;
		}
		.instrument svg {
			height: 128px;
		}
		.readings {
			margin: 12px 0 10px;
			gap: 8px;
		}
		button {
			font-size: 13px;
			padding: 6px 8px;
		}
	}
</style>
