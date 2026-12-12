<script lang="ts">
	let { fraction }: { fraction: number } = $props();
	const left = 36;
	const span = 528;
	let x = $derived(left + span * fraction);
</script>

<svg
	viewBox="0 0 600 155"
	role="img"
	aria-label="지구에서 달까지의 거리를 옮겨 놓은 눈금. 자동차 아래 점이 지나온 거리를 표시해요."
>
	<rect width="600" height="155" rx="8" fill="#15373f" />
	<!-- Both bodies sit above the ruler. The dots below them mark its endpoints. -->
	<path d="M36 65V126 M564 54V126" fill="none" stroke="#789391" stroke-dasharray="2 5" />
	<g transform="translate(36 37)">
		<circle r="22" fill="#34838d" />
		<path
			d="M-17 -13Q-11 -20 -4 -21L1 -17 0 -12 -6 -9 -4 -4 -11 -4 -15 1 -20 -3Z M0 -1 9 0 14 6 9 12 6 19 2 16 2 10 -2 5Z"
			fill="#a1c7ac"
		/>
		<circle r="22" fill="none" stroke="#93bfbd" />
	</g>
	<g transform="translate(564 37)">
		<circle r="12.5" fill="#e5dac0" />
		<g fill="#b7a98f"
			><circle cx="-4" cy="-4" r="3.1" /><circle cx="5" cy="2" r="1.9" /><circle
				cx="-2"
				cy="6"
				r="2.6"
			/></g
		>
	</g>
	<path d="M36 119H564" fill="none" stroke="#6f9599" stroke-width="2" />
	<line x1={left} x2={x} y1="119" y2="119" stroke="#ffcd94" stroke-width="2.8" />
	{#each Array(11).keys() as i (i)}
		<path
			d={'M' + (left + (span * i) / 10) + ' 122v' + (i % 5 ? 5 : 11)}
			stroke="#a3bcbc"
			fill="none"
		/>
	{/each}
	<g transform={'translate(' + x + ' 119)'}>
		<path d="M0 -13V-2" stroke="#ffcf96" stroke-width="1.7" />
		<circle r="3.1" fill="#ffcf96" />
		<g transform="translate(0 -15)">
			<path
				d="M-20 -7 -18 -14 -11 -14 -5 -24H7L16 -15 22 -12 23 -6 20 -4H-17Z"
				fill="#edb178"
				stroke="#192f37"
				stroke-width="1.3"
			/>
			<path d="M-8 -14 -3 -21H1V-14ZM3 -21H6L12 -14H3Z" fill="#28515a" />
			<path d="M18 -11h4" stroke="#fff1d9" stroke-width="2" />
			<g fill="#18343b" stroke="#f2d4ac" stroke-width="1.5"
				><circle cx="-12" cy="-5" r="4" /><circle cx="14" cy="-5" r="4" /></g
			>
		</g>
	</g>
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: auto;
	}
</style>
