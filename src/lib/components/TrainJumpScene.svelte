<script lang="ts">
	import { trainJump, trainJumpAt } from '$lib/data/train-jump';
	let {
		inside = false,
		showSpeed = false,
		moment = trainJumpAt(18, trainJump.flightSeconds)
	}: {
		inside?: boolean;
		showSpeed?: boolean;
		moment?: ReturnType<typeof trainJumpAt>;
	} = $props();
	const originX = $derived(inside ? 160 : 59);
	const horizontalScale = 39,
		verticalScale = 138,
		waistY = 90;
	const carX = $derived(originX + (inside ? 0 : moment.trainMeters * horizontalScale));
	const x = $derived(
		originX + (inside ? moment.cabinMeters : moment.groundMeters) * horizontalScale
	);
	const y = $derived(waistY - moment.heightMeters * verticalScale);
	const sceneryX = $derived(originX - (inside ? moment.trainMeters * horizontalScale : 0));
	const arrowLength = $derived(moment.horizontalSpeedMS * 4.5);
	const speedArrow = $derived(`M0 0H${arrowLength}m-5 -4 5 4-5 4`);
	// A quadratic Bézier represents the elapsed parabola exactly; its initial tangent is the launch velocity.
	const trail = $derived(
		`M${originX} ${waistY} Q${(originX + x) / 2} ${waistY - (trainJump.launchSpeed * moment.time * verticalScale) / 2} ${x} ${y}`
	);
</script>

<svg
	viewBox="0 0 320 140"
	role="img"
	data-view={inside ? 'cabin' : 'platform'}
	aria-label={`${inside ? '기차 안' : '승강장'}에서 본 점프. 몸의 점이 출발 높이에서 ${Math.round(moment.heightMeters * 100)}cm 올라와 있고, 앞으로 간 거리는 ${(inside ? moment.cabinMeters : moment.groundMeters).toFixed(2)}m예요.`}
>
	<rect width="320" height="140" fill="#e5f0ed" />
	<g transform={`translate(${sceneryX} 0)`}>
		{#each [-200, -38, 124, 286, 448] as post (post)}
			<g transform={`translate(${post} 0)`} fill="#a4beb6">
				<path d="M0 98V58h3v40z" /><path d="M1 39q-13 8-14 18-1 9 12 9 15 0 14-9Q12 47 1 39Z" />
			</g>
		{/each}
		<path d="M-360 99H520" stroke="#a0b5ac" />
	</g>
	{#if inside}
		<path d="M0 0h320v17H0z M0 77h320v28H0z" fill="#d3ded8" />
		{#each [0, 79, 202, 316] as post (post)}
			<path d={`M${post} 16v62`} stroke="#69878a" stroke-width="5" />
		{/each}
		<path d="M0 17h320M0 77h320" stroke="#486d74" stroke-width="2" />
		<path d="M0 104h320v36H0Z" fill="#b5c7c0" /><path
			d="M0 104h320"
			stroke="#516e72"
			stroke-width="2"
		/>
		<g fill="#648890" stroke="#345a64" stroke-width="2"
			><path d="M16 75q0-5 6-5t6 5v12h24v7H18Z" /><path d="M289 75q0-5 6-5t6 5v19h-36v-7h24Z" /></g
		>
	{:else}
		<path d="M0 126h320v14H0z" fill="#b6c8c2" /><path
			d="M0 125h320"
			stroke="#577880"
			stroke-width="2"
		/>
		<g data-car transform={`translate(${carX} 0)`}>
			<g fill="#334e56" stroke="#1f3943"
				><circle cx="-35" cy="115" r="8" /><circle cx="46" cy="115" r="8" /></g
			>
			<path
				d="M-62 106V25q0-9 10-9H55q9 0 14 7l12 19v64q0 7-9 7H-54q-8 0-8-7Z"
				fill="#cbded8"
				stroke="#345a64"
				stroke-width="2"
			/>
			<path d="M-54 26h100v55H-54Z" fill="#f3f4eb" stroke="#748f8d" />
			<path d="M53 26h6l13 20H53Z" fill="#86aaaa" stroke="#4c7075" />
			<path d="M-60 96H80" stroke="#65888a" stroke-width="3" />
			<path d="M-58 105H76" stroke="#476870" />
			<rect x="54" y="62" width="18" height="27" rx="3" stroke="#698387" fill="none" />
		</g>
		<g data-flag transform={`translate(${originX} 0)`}>
			<path d="M0 136v-23l13 4-13 5" fill="#a95a38" stroke="#683e29" stroke-width="2" />
		</g>
	{/if}
	<ellipse
		data-floor
		cx={carX}
		cy="105"
		rx="12"
		ry="3.3"
		fill="#ffebc8"
		stroke="#945125"
		stroke-width="1.8"
	/>
	<path d={trail} fill="none" stroke="#f8efd9" stroke-width="4.2" stroke-linecap="round" />
	<path
		data-trail
		d={trail}
		fill="none"
		stroke="#a4532c"
		stroke-width="2.2"
		stroke-linecap="round"
	/>
	<g data-rider transform={`translate(${x} ${y})`}>
		<g stroke="#254b55" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
			<path d="M-3 2l-2 11h-4m12-11 3 11h4" fill="none" />
			<path d="M-4-10Q0-13 4-10L6 1Q0 5-6 1Z" fill="#3d7981" />
			<path d="M-4-8l-5 6-4-3M4-8l5 5 4-4" fill="none" />
			<circle cy="-17" r="5.6" fill="#edc69f" />
			<path d="M-5-19q1-8 10 0" fill="#325660" />
		</g>
		<circle data-waist r="3.1" fill="#b85328" stroke="#fff5d9" stroke-width="1.6" />
	</g>
	{#if showSpeed && arrowLength > 0}
		<g
			data-speed-arrows
			fill="none"
			stroke="#115866"
			stroke-width="2.5"
			stroke-linecap="round"
			stroke-linejoin="round"
		>
			<path transform={`translate(${x + 14} ${y - 7})`} d={speedArrow} />
			<path transform={`translate(${carX + 14} 101)`} d={speedArrow} />
		</g>
	{/if}
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: auto;
		border-radius: 5px;
		overflow: hidden;
	}
</style>
