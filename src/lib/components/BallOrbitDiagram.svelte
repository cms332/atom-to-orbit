<script lang="ts">
	import {
		earthKm,
		launchRadius,
		type BallFlight,
		type FlightPoint,
		type flightFrame
	} from '$lib/data/ball-orbit';
	let {
		flight,
		frame,
		trail,
		previous,
		close = false
	}: {
		flight: BallFlight;
		frame: ReturnType<typeof flightFrame>;
		trail: FlightPoint[];
		previous: { speed: number; points: FlightPoint[] }[];
		close?: boolean;
	} = $props();
	const width = 440,
		height = 294;
	const bounds = $derived.by(() => {
		let left = -earthKm,
			right = earthKm,
			top = launchRadius,
			bottom = -earthKm;
		for (const points of [flight.samples, ...previous.map((item) => item.points)]) {
			for (const { x, y } of points) {
				left = Math.min(left, x);
				right = Math.max(right, x);
				top = Math.max(top, y);
				bottom = Math.min(bottom, y);
			}
		}
		return {
			cx: (left + right) / 2,
			cy: (top + bottom) / 2,
			scale: Math.min((width - 82) / (right - left), (height - 64) / (top - bottom))
		};
	});
	const scale = $derived(close ? width / 3600 : bounds.scale);
	const centreX = $derived(close ? frame.point.x : bounds.cx),
		centreY = $derived(close ? frame.point.y : bounds.cy);
	const ox = $derived(width / 2 - centreX * scale),
		oy = $derived(height / 2 + centreY * scale);
	const px = $derived(ox + frame.point.x * scale),
		py = $derived(oy - frame.point.y * scale);
	const ballSpeed = $derived(Math.hypot(frame.point.vx, frame.point.vy));
	const gravityAngle = $derived((Math.atan2(frame.point.y, -frame.point.x) * 180) / Math.PI);
	const motionAngle = $derived((Math.atan2(-frame.point.vy, frame.point.vx) * 180) / Math.PI);
	function path(points: FlightPoint[]) {
		return points
			.map((p, i) => (i ? 'L' : 'M') + p.x.toFixed(2) + ' ' + (-p.y).toFixed(2))
			.join(' ');
	}
	const olderPaths = $derived(previous.map((h) => path(h.points)));
</script>

<svg
	viewBox="0 0 440 294"
	role="img"
	aria-label={`지구 둘레에서 본 공. 지표면 위 ${Math.round(Math.hypot(frame.point.x, frame.point.y) - earthKm)}km. 밝은 선이 공이 지나온 길이에요.`}
	data-plot
>
	<rect width="440" height="294" rx="7" fill="#102c36" />
	<g fill="#719399" opacity=".65">
		{#each [[26, 27], [98, 55], [183, 29], [298, 46], [380, 24], [412, 80], [28, 171], [78, 222], [140, 259], [333, 232], [402, 262], [379, 148], [48, 102], [273, 272]] as star (star[0])}
			<circle cx={star[0]} cy={star[1]} r="0.9" />{/each}
	</g>
	<g transform={`translate(${ox},${oy}) scale(${scale})`}>
		<g transform={`scale(${earthKm / 100})`}>
			<circle r="100" fill="#27616b" stroke="#9accc9" vector-effect="non-scaling-stroke" />
			<g fill="none" stroke="#6c999e" stroke-width=".6">
				<ellipse rx="42" ry="100" /><ellipse rx="80" ry="100" />
				<path
					d="M-100 0H100 M0 -100V100 M-86.6 -50Q0 -29 86.6 -50 M-86.6 50Q0 71 86.6 50 M-50 -86.6Q0 -75 50 -86.6 M-50 86.6Q0 97 50 86.6"
				/>
			</g></g
		>
		{#each olderPaths as d, i (previous[i].speed)}<path
				{d}
				data-previous
				fill="none"
				stroke={['#93c8b5', '#c6afd4', '#a1bdd4'][i]}
				stroke-width="1.8"
				stroke-dasharray={['5 3', '2 3', '8 3'][i]}
				vector-effect="non-scaling-stroke"
			/>{/each}
		<path
			data-track
			d={path(trail)}
			fill="none"
			stroke="#f4c28d"
			stroke-width="2.5"
			stroke-linejoin="round"
			vector-effect="non-scaling-stroke"
		/>
	</g>
	{#if !close && earthKm * scale > 24}<text
			x={ox}
			y={oy + 4}
			fill="#e0eeea"
			font-size="12"
			text-anchor="middle">지구</text
		>{/if}
	{#if flight.speed > 0}<path
			d={`M${ox} ${oy - launchRadius * scale}h52`}
			stroke="#adc5c5"
			stroke-width="1"
			stroke-dasharray="2 4"
		/>{/if}
	<circle
		cx={ox}
		cy={oy - launchRadius * scale}
		r="4.8"
		fill="none"
		stroke="#dfebe7"
		stroke-width="1.6"
	/>
	<g transform={`translate(${px},${py})`} data-ball>
		{#if ballSpeed > 1e-9}
			<g transform={`rotate(${motionAngle})`} data-motion stroke="#fbcb92" fill="#fbcb92"
				><path d="M5 0H27" /><path d="m27 -3 6 3-6 3z" /></g
			>
		{/if}
		<g transform={`rotate(${gravityAngle})`} data-gravity stroke="#96e2ee" fill="#96e2ee"
			><path d="M5 0H22" stroke-dasharray="3 2" /><path d="m22 -3 6 3-6 3z" /></g
		>
		<circle r="4.1" fill="#ffe2b8" stroke="#513b27" stroke-width="1.3" />
	</g>
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: auto;
		overflow: hidden;
		border-radius: 7px;
	}
</style>
