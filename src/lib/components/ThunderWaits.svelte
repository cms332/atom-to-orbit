<script lang="ts">
	import { arrivalTimes, soundMetersPerSecond, thunderDistancePresetsKm } from '$lib/data/thunder';

	const waits = thunderDistancePresetsKm.map((km) => ({ km, seconds: arrivalTimes(km).wait }));
	const longest = Math.max(...waits.map((row) => row.seconds));
</script>

<figure id="thunder-waits">
	<figcaption><h3>번개를 본 뒤 얼마나 기다릴까요?</h3></figcaption>
	<ul>
		{#each waits as { km, seconds } (km)}
			<li>
				<span>{km}km</span><i aria-hidden="true" style:width={(seconds / longest) * 100 + '%'}
				></i><strong>약 {seconds.toFixed(1)}초</strong>
			</li>
		{/each}
	</ul>
	<p>20℃ 공기에서 소리가 1초에 {soundMetersPerSecond}m 가는 모형이에요.</p>
</figure>

<style>
	figure {
		margin: 24px 0;
	}
	h3 {
		font-size: 18px;
		margin: 0 0 12px;
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	li {
		display: grid;
		grid-template-columns: 3.5em minmax(0, 1fr) 5.4em;
		align-items: center;
		gap: 10px;
		padding-block: 4px;
		font-size: 15px;
		font-variant-numeric: tabular-nums;
	}
	i {
		display: block;
		height: 9px;
		background: #316f7b;
		border-radius: 0 4px 4px 0;
	}
	strong {
		text-align: right;
	}
	figure p {
		margin: 8px 0 0;
		color: #435962;
		font-size: 13px;
	}
</style>
