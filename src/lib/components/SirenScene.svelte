<script lang="ts">
	import { carX, listenerOffset, wavefronts, type SirenSpeed } from '$lib/data/siren';
	let { speed, elapsed }: { speed: SirenSpeed; elapsed: number } = $props();
</script>

<svg
	viewBox="-121 -42 242 88"
	role="img"
	aria-label={speed
		? '길옆에 선 사람과 오른쪽으로 가는 구급차. 소리의 물결은 차 앞쪽에서 촘촘하고 뒤쪽에서 성겨요.'
		: '멈춘 구급차를 중심으로 소리의 물결이 모든 방향으로 같은 간격으로 퍼져요.'}
>
	<rect x="-121" y="-42" width="242" height="88" fill="#173c43" />
	<!-- A fixed overhead view. Both axes are in metres. -->
	<path d="M-121 -9H121V9H-121Z" fill="#547476" />
	<path d="M-121 -8H121V8H-121Z" fill="#273e48" />
	<path d="M-121 0H121" stroke="#a6b8b1" stroke-width=".45" stroke-dasharray="4 3" />
	<g fill="none" stroke="#96d3d2" stroke-width=".49" opacity=".85">
		{#each wavefronts(speed, elapsed) as wave (wave.id)}
			<circle cx={wave.x} cy="0" r={wave.radius} />
		{/each}
	</g>
	<!-- Painted direction arrow, independent of the moving source. -->
	<path d="M90 -3.9h12m-2.4 -1.8 2.4 1.8-2.4 1.8" fill="none" stroke="#c4d2cb" stroke-width=".6" />
	<g transform={'translate(' + carX(speed, elapsed) + ' 0)'}>
		<g class="vehicle">
			<rect x="-7.6" y="-3.75" width="15.2" height="7.5" rx="1.8" fill="#132f36" />
			<rect x="-7.3" y="-3.2" width="14.6" height="6.4" rx="1.3" fill="#f3edda" />
			<path d="M-6.8 -2.6H.7M-6.8 2.6H.7" stroke="#ce7443" stroke-width=".65" />
			<path d="M3 -2.6h1.5l.9.7v3.8l-.9.7H3Z" fill="#315866" />
			<rect x="1.3" y="-2.3" width="1.1" height="4.6" rx=".4" fill="#d9723f" />
			<path d="M-3 -1.65v3.3m-1.65-1.65h3.3" stroke="#267682" stroke-width="1.15" />
		</g>
	</g>
	<g transform={'translate(0 ' + listenerOffset + ')'}>
		<g class="listener">
			<ellipse cy="1.2" rx="2.8" ry="1.4" fill="#edb171" stroke="#102d36" stroke-width=".4" />
			<circle r="1.55" fill="#ffdbaf" stroke="#273a3d" stroke-width=".45" />
			<path d="M0 3.4v5.5" stroke="#ffdbaf" stroke-width=".5" />
			<rect x="-10.5" y="9.2" width="21" height="7.5" rx="2" fill="#173c43" />
			<text y="14.8" text-anchor="middle" font-size="5.3" fill="#ffe1b6">듣는 곳</text>
		</g>
	</g>
</svg>

<style>
	.vehicle {
		transform: scale(1.25);
	}
	@media (max-width: 600px) {
		.listener {
			transform: scale(1.8);
		}
		.vehicle {
			transform: scale(1.6);
		}
	}
	svg {
		display: block;
		width: 100%;
		height: auto;
		border-radius: 6px;
		overflow: hidden;
	}
</style>
