<script lang="ts">
	let {
		air,
		time,
		started,
		detected
	}: { air: boolean; time: number; started: boolean; detected: boolean } = $props();
	const columns = Array.from({ length: 22 }, (_, index) => 73 + 7.1 * index);
	function vibration(age: number) {
		if (age <= 0 || age >= 1.6) return 0;
		return Math.sin((Math.PI * age) / 1.6) * Math.sin(2 * Math.PI * 1.8 * age);
	}
</script>

<svg
	viewBox="0 0 280 130"
	role="img"
	aria-label={`${air ? '공기가 있는 공간' : '진공'}. ${started ? '표시등 켜짐.' : '시작 전.'} ${detected ? '감지기에 소리가 도착했어요.' : '감지기는 조용해요.'}`}
>
	<!-- The bell and the receiver have separate mounts with no solid sound path. -->
	<g stroke="#a7c8c9" fill="none" stroke-width="2">
		<path d="M20 91 V34 Q20 28 26 28 H43 V38" />
		<path d="M11 92 H29" stroke-linecap="round" />
	</g>
	<g transform={`rotate(${vibration(time) * 12} 43 39)`} data-bell>
		<circle cx="43" cy="65" r="4.4" fill="#ffd396" />
		<path
			d="M28 62 Q33 58 33 49 Q33 39 43 38 Q53 39 53 49 Q53 58 58 62 L58 64 H28Z"
			fill="#edbc81"
			stroke="#ffe1ad"
			stroke-width="1.4"
		/>
		<path d="M37 53 Q37 44 41 43 M28 61 H58" fill="none" stroke="#a87347" stroke-width="1.5" />
	</g>
	<g data-lamp={started ? 'on' : 'off'}>
		<circle
			cx="18"
			cy="17"
			r="4"
			fill={started ? '#ffda8c' : '#415f64'}
			stroke={started ? '#ffe9b8' : '#95b2b5'}
		/>
		{#if started}<path
				d="M18 8 V5 M10 12 L7 10 M26 12 L29 10"
				stroke="#ffda8c"
				stroke-linecap="round"
			/>{/if}
	</g>
	{#if air}
		<circle
			cx={columns[10]}
			cy="54"
			r="4.6"
			stroke="#f4d4a4"
			fill="none"
			stroke-dasharray="1.5 2"
		/>
		{#each columns as x, index (x)}
			<g
				transform={`translate(${4.8 * vibration(time - (x - 60) / (172 / 2.7))} 0)`}
				data-air-column={index}
			>
				{#each [42, 54, 66, 78] as y (y)}
					<circle
						cx={x}
						cy={y}
						r={index === 10 && y === 54 ? 2.6 : 1.65}
						fill={index === 10 && y === 54 ? '#ffd098' : '#91c7cb'}
					/>
				{/each}
			</g>
		{/each}
	{/if}
	<g stroke-width="2" stroke="#a7c8c9">
		<path d="M243 76 V90 M232 91 H254" fill="none" stroke-linecap="round" />
		<rect
			x="232"
			y="45"
			width="23"
			height="32"
			rx="7"
			fill={detected ? '#bce6d8' : '#34565e'}
			data-receiver={detected ? 'on' : 'off'}
		/>
	</g>
	{#if detected}<path d="m236 61 4 4 9-11" fill="none" stroke="#16494a" stroke-width="2.5" />
	{:else}<path
			d="M238 55 H249 M238 60 H249 M238 65 H246"
			stroke="#b4cecc"
			stroke-width="1.3"
		/>{/if}
	<g font-size="13" fill="#e0eae9" text-anchor="middle">
		<text x="38" y="114">종</text><text x="243" y="114">감지기</text>
	</g>
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: auto;
	}
</style>
