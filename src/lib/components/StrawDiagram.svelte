<script lang="ts">
	let { heightCm, compact = false }: { heightCm: number; compact?: boolean } = $props();
	const cupSurface = 150;
	const unitsPerCm = 6;
	let waterTop = $derived(cupSurface - heightCm * unitsPerCm);
</script>

<svg
	viewBox="0 0 360 240"
	role="img"
	aria-label={`컵 표면은 0cm, 빨대 안의 물은 컵 표면 위 ${heightCm}cm. 바깥 공기의 압력은 그대로예요.`}
>
	<rect width="360" height="240" fill="#102e36" />
	<!-- Open glass in cross-section. Both water surfaces use the same zero. -->
	<path d="M35 110 H213 L204 211 Q203 224 190 224 H58 Q45 224 44 211 Z" fill="#1e4048" />
	<path d="M39 150 H209 L203 211 Q202 221 190 221 H58 Q48 221 47 211 Z" fill="#367d88" />
	<path d="M39 150 H150 M170 150 H209" stroke="#a8e3e0" stroke-width="2" />
	<path
		d="M31 110 H35 L44 211 Q45 224 58 224 H190 Q203 224 204 211 L213 110 H217"
		fill="none"
		stroke="#c1d9d7"
		stroke-width="3"
		stroke-linecap="round"
	/>
	<path d="M49 164 L52 205 Q53 215 61 215" fill="none" stroke="#a4cfd2" stroke-linecap="round" />
	<path d="M150 30 H170 V207 H150 Z" fill="#224852" />
	<rect x="150" y={waterTop} width="20" height={207 - waterTop} fill="#65b7c0" />
	<path d="M150 207 V30 M170 30 V207" stroke="#cce5e3" stroke-width="2.5" />
	<path d={`M150 ${waterTop} H170`} stroke="#ffce94" stroke-width="3" data-straw-surface />
	<g fill="none" stroke="#99bfc2" stroke-width="1">
		<path d="M228 30 V150" />
		{#each [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20] as cm (cm)}
			<path d={`M${cm % 10 === 0 ? 218 : 223} ${cupSurface - unitsPerCm * cm} H228`} />
		{/each}
		<path d="M175 30 H215 M211 150 H215" stroke-dasharray="2 4" />
	</g>
	<g font-size="14" fill="#e4eeec">
		<text x="237" y="35">20 cm · 입 높이</text>
		<text x="237" y="95">10 cm</text>
		<text x="237" y="155">0 cm · 컵 수면</text>
	</g>
	{#if !compact}
		<path d="M119 26 H134 L147 32" stroke="#c7a183" fill="none" />
		<g fill="#ffce94" font-size="14"
			><text x="18" y="21">빨대 위쪽 압력</text>
			<text x="18" y="41" font-weight="bold"
				>{heightCm === 0 ? '바깥과 같음' : '바깥보다 낮음'}</text
			></g
		>
		<g fill="#d8ebe7" font-size="14"
			><text x="42" y="87">바깥 공기 압력</text>
			<text x="42" y="106" font-weight="bold">그대로</text></g
		>
	{/if}
	<g fill="none" stroke="#bddbd7" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
		<path d="M72 119 V142 m-4 -5 4 5 4 -5 M97 119 V142 m-4 -5 4 5 4 -5" />
	</g>
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: auto;
		font-family: inherit;
	}
</style>
