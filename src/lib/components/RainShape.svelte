<script lang="ts">
	import { dropOutline } from '$lib/data/raindrop';
	let {
		diameter,
		air = false,
		compare = false,
		stretch = 1
	}: { diameter: number; air?: boolean; compare?: boolean; stretch?: number } = $props();
	const uid = $props.id();
	let shape = $derived(dropOutline(diameter));
</script>

<svg
	viewBox="-4.8 -2.95 9.6 5.9"
	role="img"
	aria-label={'옆에서 본 ' +
		diameter.toFixed(1) +
		'mm 빗방울. ' +
		(diameter < 1 ? '거의 둥근 윤곽이에요.' : '위쪽이 둥글고 가로로 넓은 윤곽이에요.')}
>
	<defs>
		<radialGradient id={uid + '-water'} cx="35%" cy="24%" r="83%"
			><stop offset="0" stop-color="#d0f1e9" /><stop offset=".52" stop-color="#8ac6c8" /><stop
				offset="1"
				stop-color="#478d9d"
			/></radialGradient
		>
	</defs>
	<rect x="-4.8" y="-2.95" width="9.6" height="5.9" rx=".12" fill="#15373f" />
	<g fill="none" stroke="#e7bc92" stroke-width=".038" stroke-linecap="round"
		><path d="M-4.04 -.58V.62l-.12-.18m.12.18.12-.18" /></g
	>
	<text x="-4.04" y="1.02" font-size=".29" text-anchor="middle" fill="#f4d5b5">낙하</text>
	{#if air}
		<g class="airflow" fill="none" stroke="#acd9dd" stroke-width=".035" stroke-linecap="round">
			{#each [-1, 1] as side (side)}
				<g transform={'scale(' + side + ' 1)'}>
					<path
						d={'M.35 2.65 C .35 ' +
							shape.height * 0.49 +
							' ' +
							shape.width * 0.61 +
							' ' +
							shape.height * 0.55 +
							' ' +
							shape.width * 0.61 +
							' 0 S ' +
							shape.width * 0.54 +
							' -1.9 ' +
							shape.width * 0.56 +
							' -2.42'}
					/>
					<path d={'M' + (shape.width * 0.56 - 0.095) + ' -2.25l.095-.17.095.17'} />
				</g>
			{/each}
		</g>
	{/if}
	<g transform={'scale(' + stretch + ' ' + 1 / stretch ** 2 + ')'}>
		<path
			class="drop-outline"
			d={shape.path}
			fill={'url(#' + uid + '-water)'}
			stroke="#c8eae6"
			stroke-width=".022"
		/>
		<ellipse
			transform={'translate(' + -shape.width * 0.19 + ' ' + -shape.height * 0.3 + ') rotate(-28)'}
			rx={shape.width * 0.095}
			ry={shape.height * 0.029}
			fill="#f0fffa"
			opacity=".76"
		/>
	</g>
	{#if compare}<circle
			class="reference"
			r={diameter / 2}
			fill="none"
			stroke="#ffd29c"
			stroke-width=".035"
			stroke-dasharray=".086 .066"
		/>{/if}
	<g stroke="#d2e2dd" stroke-width=".035" fill="none"
		><path d="M3.18 2.30v.14m0-.07h1m0-.07v.14" /></g
	>
	<text x="3.68" y="2.78" font-size=".30" text-anchor="middle" fill="#e1ece6">1mm</text>
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: auto;
	}
</style>
