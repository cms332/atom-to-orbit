<script lang="ts">
	import { baseTone, particleX, pressure, probeMetres, type Tone } from '$lib/data/sound-wave';

	let {
		tone = baseTone,
		seconds = 0,
		thumbnail = false
	}: { tone?: Tone; seconds?: number; thumbnail?: boolean } = $props();
	const clipId = $props.id();
	const scale = 235;
	const px = (x: number) => 100 + x * scale;
	const rest = 0.575;
	const columns = Array.from({ length: 93 }, (_, i) => (i - 6) / 40);
	const tracked = $derived(px(particleX(tone, seconds, rest)));
	const membrane = $derived(px(particleX(tone, seconds, 0)) - 100);
</script>

<svg
	viewBox="0 0 600 225"
	role="img"
	aria-label="스피커 앞의 공기 점은 제자리 근처에서 좌우로 움직여요. 점이 모이고 벌어지는 무늬가 오른쪽으로 전해져요. 세로 점선은 고정된 관찰 위치예요."
>
	<defs>
		<clipPath id={clipId}><rect x="100" y="46" width="470" height="135" /></clipPath>
		<g id={clipId + '-column'}>
			{#each [-3, -2, -1, 0, 1, 2, 3] as row (row)}
				<circle cy={112 + row * 17} r="3.1" />
			{/each}
		</g>
	</defs>
	<g stroke-linejoin="round">
		<rect
			x="12"
			y="55"
			width="38"
			height="114"
			rx="9"
			fill="#21505a"
			stroke="#9ccfce"
			stroke-width="2"
		/>
		<path d="M25 76h12v72H25z" fill="#102e36" />
		<path
			d={`M37 89L${82 + membrane} 54v116L37 135Z`}
			fill="#4c9495"
			stroke="#bdebe5"
			stroke-width="2"
		/>
		<path d={`M${82 + membrane} 54V170`} stroke="#d3f2ec" stroke-linecap="round" stroke-width="6" />
		<path d={`M${82 + membrane} 96q18 16 0 32`} fill="#b6e6df" />
	</g>
	<g clip-path={`url(#${clipId})`} fill="#9ce3d7">
		{#each columns as x (x)}
			<use
				href={`#${clipId}-column`}
				x={px(particleX(tone, seconds, x))}
				opacity={0.7 + 0.3 * pressure(tone, seconds, x)}
			/>
		{/each}
	</g>
	<line
		class="probe"
		x1={px(probeMetres)}
		x2={px(probeMetres)}
		y1="38"
		y2="178"
		stroke="#f3f6e8"
		stroke-width="2"
		stroke-dasharray="5 5"
	/>
	<circle
		cx={px(rest)}
		cy="112"
		r="8"
		stroke="#ffdcab"
		stroke-width="2"
		stroke-dasharray="3 3"
		fill="none"
	/>
	<g class="particle" transform={`translate(${tracked} 112)`}>
		<circle r="7.3" fill="#ffb867" stroke="#102e36" stroke-width="2" />
		<path d="M-6 -19H6L0 -10Z" fill="#ffcd91" />
	</g>
	{#if !thumbnail}
		<path d={`M${px(probeMetres)} 42V29h17`} stroke="#ecf4e8" stroke-width="2" fill="none" />
		<text x="362" y="34" fill="#e3efea">이곳의 변화를 기록해요</text>
		<path d={`M${px(rest)} 125v53`} stroke="#f2c591" stroke-dasharray="3 4" stroke-width="1.5" />
		<text x={px(rest)} y="205" fill="#ffce94" text-anchor="middle">점의 원래 자리</text>
		<text x="48" y="205" fill="#c5dfdf" text-anchor="middle">스피커</text>
		<g stroke="#8adfd1" fill="none" stroke-width="2">
			<path d="M392 198H564l-9 -7m9 7-9 7" />
		</g>
		<text x="475" y="188" fill="#b9e5e1" text-anchor="middle">소리가 가는 쪽</text>
	{/if}
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		font: 600 17px var(--font-sans, sans-serif);
	}
	@media (max-width: 520px) {
		svg {
			font-size: 21px;
		}
	}
</style>
