<script lang="ts">
	import { daylightSeasons } from '$lib/data/winter-days';
</script>

<svg
	viewBox="0 0 440 220"
	role="img"
	aria-label="같은 24시간 막대 안에서 여름의 낮은 길고 겨울의 낮은 짧게 표시한 비교 모형."
>
	<text x="398" y="31" text-anchor="end" fill="#586b74" font-size="13">같은 24시간</text>
	{#each daylightSeasons as season, i (season.id)}
		<text x="22" y={72 + i * 57} fill="#162a33" font-size="16">{season.label}</text>
		<rect x="98" y={50 + i * 57} width="300" height="32" rx="4" fill="#183944" />
		<rect
			x={98 + season.sunriseFraction * 300}
			y={50 + i * 57}
			width={(season.sunsetFraction - season.sunriseFraction) * 300}
			height="32"
			fill="#efc99b"
		/>
	{/each}
	<path d="M248 43V202" stroke="#286875" stroke-dasharray="3 4" />
</svg>
