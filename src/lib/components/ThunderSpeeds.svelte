<script lang="ts">
	import { lightSpeed } from '$lib/data/earth-moon-sources';
	import { orbitModel } from '$lib/data/free-fall';
	import { soundMetersPerSecond } from '$lib/data/thunder';

	const lightMeters = lightSpeed.metersPerSecond;
	const earthLaps = Number((lightMeters / (2 * Math.PI * orbitModel.earthRadiusMeters)).toFixed(1));
	const trackMeters = 400;
	const track = 'M52 9h110a18 18 0 0 1 0 36H52a18 18 0 0 1 0-36Z';
</script>

<figure id="thunder-speeds">
	<figcaption><h3>똑같은 1초 동안 얼마나 멀리 갈까요?</h3></figcaption>
	<div class="pair">
		<div>
			<b>빛</b>
			<strong>약 {Math.round(lightMeters / 10_000_000)}만 km</strong>
			<svg viewBox="0 0 216 54" aria-hidden="true">
				{#each Array(Math.ceil(earthLaps)).keys() as index (index)}
					<g transform={'translate(' + (14 + 27 * index) + ' 27)'}>
						<circle r="11" fill="#f7f8f4" stroke="#adbfbc" stroke-width="2" />
						<g stroke="#adbfbc" fill="none">
							<ellipse rx="5" ry="10" />
							<path d="M-10 0h20" />
						</g>
						<circle
							r="11"
							fill="none"
							stroke="#216572"
							stroke-width="2.7"
							pathLength="1"
							stroke-dasharray={Math.min(1, earthLaps - index) + ' 1'}
							transform="rotate(-90)"
						/>
					</g>
				{/each}
			</svg>
			<p>지구 둘레의 약 {earthLaps}배에 해당하는 거리예요.</p>
		</div>
		<div>
			<b>소리</b>
			<strong>약 {soundMetersPerSecond}m</strong>
			<svg viewBox="0 0 216 54" aria-hidden="true">
				<path d={track} fill="#f7f8f4" stroke="#adbfbc" stroke-width="8" />
				<path
					d={track}
					fill="none"
					stroke="#216572"
					stroke-width="5"
					pathLength={trackMeters}
					stroke-dasharray={soundMetersPerSecond + ' ' + trackMeters}
				/>
				<path d="M52 3v12" stroke="#162a33" stroke-width="2" />
			</svg>
			<p>400m 달리기 트랙 한 바퀴보다 조금 짧아요.</p>
		</div>
	</div>
	<p class="ratio">
		빛은 20℃ 공기 속의 소리보다 약 <b
			>{Math.round(lightMeters / soundMetersPerSecond / 10_000)}만 배</b
		> 빨라요.
	</p>
	<p class="note">
		빛이 1초 동안 곧게 나아간 거리를 지구 둘레와 비교했어요. 두 그림의 축척은 서로 달라요.
	</p>
</figure>

<style>
	figure {
		margin: 24px 0;
		padding: clamp(16px, 3.5vw, 28px);
		background: var(--soft-teal);
		border-radius: 10px;
	}
	h3 {
		margin: 0 0 18px;
		font-size: clamp(18px, 3vw, 22px);
		line-height: 1.45;
	}
	.pair {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 24px;
	}
	.pair strong {
		display: block;
		font: 650 clamp(23px, 3.5vw, 32px)/1.4 var(--font-mono, monospace);
		color: #195966;
	}
	.pair svg {
		display: block;
		width: 100%;
		max-width: 255px;
		height: auto;
		margin-block: 5px;
	}
	figure p {
		margin: 0;
		font-size: 15px;
		line-height: 1.6;
	}
	figure .ratio {
		margin-top: 20px;
		font-size: 17px;
	}
	figure .note {
		margin-top: 6px;
		color: #435962;
		font-size: 13px;
	}
	@media (max-width: 560px) {
		.pair {
			grid-template-columns: 1fr;
			gap: 20px;
		}
	}
</style>
