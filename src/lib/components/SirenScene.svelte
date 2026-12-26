<script lang="ts">
	import {
		airplaneFrom,
		carX,
		heardHz,
		listenerOffset,
		relativePitch,
		sceneHalfHeight,
		sceneHalfWidth,
		spacingFactor,
		wavefronts,
		type SirenSpeed
	} from '$lib/data/siren';
	let {
		speed,
		elapsed,
		emphasize = true,
		phase = 0,
		hz
	}: {
		speed: SirenSpeed;
		elapsed: number;
		emphasize?: boolean;
		phase?: number;
		hz?: number;
	} = $props();
	const id = $props.id();
	const car = $derived(carX(speed, elapsed));
	const flight = $derived(speed >= airplaneFrom);
	const rings = $derived(wavefronts(speed, elapsed, emphasize, phase));
	const behind = '#8ae1e1';
	const ahead = '#ffca87';
	const neutral = '#d0e3de';
	const pitch = $derived(relativePitch(speed, hz ?? heardHz(speed, elapsed)));
	const ear = $derived(pitch === 'high' ? ahead : pitch === 'low' ? behind : neutral);
</script>

<svg
	class:flight
	viewBox={`-${sceneHalfWidth} -${sceneHalfHeight} ${2 * sceneHalfWidth} ${2 * sceneHalfHeight}`}
	preserveAspectRatio="xMidYMid slice"
	role="img"
	aria-label={speed
		? `오른쪽으로 가는 ${flight ? '비행기' : '구급차'}. 앞쪽은 물결이 촘촘하고 뒤쪽은 간격이 넓어요. ${spacingFactor(speed, emphasize) > 1 ? '간격 차이를 키운 그림이에요.' : '실제 간격 비율이에요.'}`
		: '멈춘 구급차를 중심으로 소리의 물결이 모든 방향으로 같은 간격으로 퍼져요.'}
>
	<defs>
		<linearGradient
			id={id + '-wave'}
			gradientUnits="userSpaceOnUse"
			x1={car - 200}
			x2={car + 200}
			y1="0"
			y2="0"
		>
			<stop offset="0" stop-color={behind} stop-opacity=".32" />
			<stop offset=".35" stop-color={behind} />
			<stop offset=".46" stop-color={behind} />
			<stop offset=".54" stop-color={ahead} />
			<stop offset=".65" stop-color={ahead} />
			<stop offset="1" stop-color={ahead} stop-opacity=".32" />
		</linearGradient>
	</defs>
	<!-- Keep the listener fixed. Leave room for the wake even at the start. -->
	{#if flight}
		<g fill="#92c7dc" opacity=".13">
			<path d="M-182 -32v-72h119q0 28 -25 33q-10 31 -44 20q-19 30 -50 19Z" />
			<path d="M182 27v77H66q-6 -33 25 -38q12 -25 41 -18q12 -28 50 -21Z" />
		</g>
	{:else}
		<path
			d={`M-${sceneHalfWidth} -10H${sceneHalfWidth}V10H-${sceneHalfWidth}Z`}
			fill="#273e48"
			stroke="#547476"
			stroke-width="1.2"
		/>
	{/if}
	<path
		d={`M-${sceneHalfWidth} 0H${sceneHalfWidth}`}
		stroke="#a6b8b1"
		stroke-width=".65"
		stroke-dasharray="5 5"
	/>
	<g class="rings" fill="none" stroke={speed ? `url(#${id}-wave)` : neutral}>
		{#each rings as wave (wave.id)}
			<circle cx={wave.x} cy="0" r={wave.radius} />
		{/each}
	</g>
	<g transform={'translate(' + car + ' 0)'}>
		<g class="vehicle" data-vehicle={flight ? 'plane' : 'ambulance'}>
			{#if flight}
				<g transform="scale(1 .82)">
					<path
						d="M-4.2 0L-8.7 -3.6H-10L-9 0L-10 3.6H-8.7Z"
						fill="#ff9851"
						stroke="#102e36"
						stroke-width=".35"
					/>
					<path
						d="M3.2 0L-3.2 -9.4H-4.6L-2.1 0L-4.6 9.4H-3.2Z"
						fill="#d9eded"
						stroke="#102e36"
						stroke-width=".45"
					/>
					<path
						d="M-.5 -3.9H1.4M-.5 3.9H1.4"
						stroke="#ffad63"
						stroke-width="1.2"
						stroke-linecap="round"
					/>
					<path
						d="M-9 0Q-7 -1.5 0 -1.6L6 -1.6Q9.4 -1.5 10 0Q9.4 1.5 6 1.6L0 1.6Q-7 1.5 -9 0Z"
						fill="#fff5df"
						stroke="#102e36"
						stroke-width=".45"
					/>
					<path d="M6.6 -1Q8 0 6.6 1L7.9 .8Q8.8 0 7.9 -.8Z" fill="#205267" />
					<path d="M-8.7 0H-4" stroke="#ed7939" stroke-width=".95" stroke-linecap="round" />
				</g>
			{:else}
				{#if speed}
					<path
						d="M-6 -6.7H6m-2.1 -1.7L6 -6.7l-2.1 1.7"
						stroke="#102e36"
						stroke-width="2.2"
						fill="none"
					/>
					<path
						d="M-6 -6.7H6m-2.1 -1.7L6 -6.7l-2.1 1.7"
						stroke="#fff1cd"
						stroke-width=".9"
						fill="none"
					/>
				{/if}
				<rect x="-7.6" y="-3.75" width="15.2" height="7.5" rx="1.8" fill="#132f36" />
				<rect x="-7.3" y="-3.2" width="14.6" height="6.4" rx="1.3" fill="#f3edda" />
				<path d="M-6.8 -2.6H.7M-6.8 2.6H.7" stroke="#ce7443" stroke-width=".65" />
				<path d="M3 -2.6h1.5l.9.7v3.8l-.9.7H3Z" fill="#315866" />
				<rect x="1.3" y="-2.3" width="1.1" height="4.6" rx=".4" fill="#d9723f" />
				<path d="M-3 -1.65v3.3m-1.65-1.65h3.3" stroke="#267682" stroke-width="1.15" />
			{/if}
		</g>
	</g>
	<g transform={'translate(0 ' + listenerOffset + ')'}>
		<!-- The pin is the exact observation point. Offset the enlarged symbol below the road. -->
		<path d="M0 0V14" stroke={ear} stroke-width=".95" />
		<circle r="1.5" fill={ear} stroke="#102e36" stroke-width=".5" />
		<g class="listener">
			<circle r="4.1" fill="#102e36" stroke={ear} stroke-width=".65" />
			<ellipse cy="1.2" rx="2.8" ry="1.4" fill="#edb171" stroke="#102d36" stroke-width=".4" />
			<circle r="1.55" fill="#ffdbaf" stroke="#273a3d" stroke-width=".45" />
			<rect x="-11.5" y="5" width="23" height="8.4" rx="2" fill="#102e36" />
			<text y="11.2" text-anchor="middle" font-size="5.6" font-weight="700" fill={ear}>듣는 곳</text
			>
		</g>
	</g>
</svg>

<style>
	.rings {
		/* The gradient and the strokes must share the SVG coordinate system in WebKit. */
		stroke-width: 1.05;
	}
	.vehicle {
		transform: scale(1.9);
	}
	.listener {
		transform: translateY(14px) scale(1.4);
	}
	svg {
		display: block;
		width: 100%;
		aspect-ratio: 2.82;
		background: #173c43;
		border-radius: 6px;
		overflow: hidden;
	}
	svg.flight {
		background: #15394e;
	}
	@media (max-width: 750px) {
		.rings {
			stroke-width: 1.25;
		}
		svg {
			aspect-ratio: 2.5;
		}
		.listener {
			transform: translateY(15px) scale(1.8);
		}
	}
	@media (max-width: 600px) {
		svg {
			aspect-ratio: 2.04;
		}
		.rings {
			stroke-width: 1.65;
		}
		.listener {
			transform: translateY(21px) scale(3.1);
		}
		.vehicle {
			transform: scale(2.15);
		}
	}
	@media (max-width: 360px) {
		.rings {
			stroke-width: 1.9;
		}
		.listener {
			transform: translateY(25px) scale(3.9);
		}
	}
</style>
