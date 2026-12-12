<script lang="ts">
	import { firstTrack, rail, type Track } from '$lib/data/coaster';

	let {
		track = firstTrack,
		x = 1,
		previousX,
		resultX,
		setHill
	}: {
		track?: Track;
		x?: number;
		previousX?: number;
		resultX?: number;
		setHill?: (height: number) => void;
	} = $props();

	// The SVG uses one metre for both axes. The Bézier controls reproduce
	// the two quadratics and the smooth cubic in rail() exactly.
	const scale = 43;
	const px = (value: number) => 71 + scale * value;
	const py = (height: number) => 310 - scale * height;
	const path = $derived(
		'M' +
			px(0) +
			' ' +
			py(track.start) +
			' Q' +
			px(2.5) +
			' 310 ' +
			px(5) +
			' 310' +
			' C' +
			px(5 + 5 / 3) +
			' 310 ' +
			px(10 - 5 / 3) +
			' ' +
			py(track.hill) +
			' ' +
			px(10) +
			' ' +
			py(track.hill) +
			' Q' +
			px(10.5) +
			' ' +
			py(track.hill) +
			' ' +
			px(11) +
			' ' +
			py(rail(track, 11).y)
	);
	const car = $derived(rail(track, x));
	const angle = $derived((-Math.atan(car.slope) * 180) / Math.PI);
	const posts = [0, 0.95, 1.9, 2.85, 3.8, 6, 7, 8, 9, 10, 11];
	let plot: HTMLDivElement;
	let drag: { id: number; origin: number; height: number } | undefined;
	function grab(event: PointerEvent & { currentTarget: HTMLElement }) {
		if (event.button !== 0 || !event.isPrimary) return;
		event.currentTarget.focus({ preventScroll: true });
		event.currentTarget.setPointerCapture(event.pointerId);
		drag = { id: event.pointerId, origin: event.clientY, height: track.hill };
	}
	function move(event: PointerEvent) {
		if (drag?.id !== event.pointerId) return;
		const metre = (plot.getBoundingClientRect().width * scale) / 600;
		setHill?.(drag.height + (drag.origin - event.clientY) / metre);
	}
	function key(event: KeyboardEvent) {
		const heights: Record<string, number> = {
			ArrowUp: track.hill + 0.1,
			ArrowRight: track.hill + 0.1,
			ArrowDown: track.hill - 0.1,
			ArrowLeft: track.hill - 0.1,
			Home: 1,
			End: 5.5,
			PageUp: track.hill + 0.5,
			PageDown: track.hill - 0.5
		};
		if (event.key in heights) {
			event.preventDefault();
			setHill?.(heights[event.key]);
		}
	}
</script>

<div class="plot" bind:this={plot}>
	<svg
		viewBox="0 0 600 334"
		role="img"
		aria-label={`출발 높이 ${track.start}m, 바닥 0m, 다음 언덕 ${track.hill}m. 차는 지금 ${car.y.toFixed(2)}m 높이에 있어요.`}
	>
		<g fill="#b6d1d0" text-anchor="end">
			{#each [0, 1, 2, 3, 4, 5, 6] as h (h)}
				<path
					d={`M47 ${py(h)}H578`}
					stroke={h === 0 ? '#789ea2' : '#32535d'}
					stroke-dasharray={h === 0 ? 'none' : '3 7'}
				/>
				<path d={`M40 ${py(h)}H51`} stroke="#8cb5b6" stroke-width="2" />
				{#if h % 2 === 0}<text x="33" y={py(h) + 6}>{h}m</text>{/if}
			{/each}
		</g>
		<g stroke="#396570" stroke-width="2">
			{#each posts as post, i (post)}
				{@const y = py(rail(track, post).y)}
				{@const prev = posts[i - 1]}
				<path d={`M${px(post)} ${y}V310`} />
				{#if i > 0 && post - prev <= 1}
					{@const top = Math.max(y, py(rail(track, prev).y)) + 6}
					{#if top < 286}
						<path
							d={`M${px(prev)} ${top} L${px(post)} 310 M${px(post)} ${top} L${px(prev)} 310`}
							opacity=".7"
						/>
					{/if}
				{/if}
			{/each}
		</g>
		<g stroke="#f7c691" fill="#f7c691">
			<path d={`M${px(0)} ${py(track.start)}H578`} stroke-dasharray="8 6" stroke-width="2" />
			<path d={`M126 ${py(track.start)}v-40`} stroke-width="2.5" />
			<path d={`M126 ${py(track.start) - 40}h27l-7 8 7 8H126z`} />
			<text x="162" y={py(track.start) - 11} stroke="none">출발 {track.start}m</text>
		</g>
		<g fill="none" stroke-linecap="round">
			<path d={path} stroke="#23535d" stroke-width="10" transform="translate(0 4)" />
			<path d={path} stroke="#6da8a7" stroke-width="2.5" transform="translate(0 8)" />
			<path d={path} stroke="#afe7df" stroke-width="5" />
		</g>
		<text
			x={px(10)}
			y={py(track.hill) + (setHill && track.hill < 1.4 ? -42 : setHill ? 51 : 35)}
			text-anchor="middle"
			stroke="#102e36"
			stroke-width="8"
			paint-order="stroke"
			fill="#e3f5f1">{track.hill}m</text
		>
		<path d={`M${px(x)} ${py(car.y)}V310`} stroke="#ffcf93" stroke-width="3" />
		<path d={`M${px(x) - 6} 310h12`} stroke="#ffcf93" stroke-width="3" />
		{#if previousX !== undefined}
			<circle
				cx={px(previousX)}
				cy={py(rail(track, previousX).y)}
				r="9"
				fill="#102e36"
				stroke="#d2ebea"
				stroke-width="2.5"
			/>
		{/if}
		<g data-car transform={`translate(${px(x)} ${py(car.y)}) rotate(${angle})`}>
			<path
				d="M-21 -15L-25 -32Q-24 -39 -18 -36L-13 -24H-4L-6 -33Q-6 -39 0 -36L6 -24H18L23 -15Z"
				fill="#ba6845"
				stroke="#102e36"
				stroke-width="2.5"
			/>
			<path
				d="M-28 -25Q-29 -28 -24 -28L-14 -24H10L19 -29Q24 -32 28 -25L24 -13Q23 -9 15 -9H-19Q-23 -9 -24 -13Z"
				fill="#ffb56e"
				stroke="#102e36"
				stroke-width="2.5"
			/>
			<path d="M-24 -23L-14 -20H11L24 -25" fill="none" stroke="#ffe9c9" stroke-width="3" />
			{#each [-15, 15] as wheel (wheel)}
				<circle cx={wheel} cy="-7" r="6" fill="#102e36" stroke="#ffdaa8" stroke-width="2" />
				<circle cx={wheel} cy="-7" r="2" fill="#f5ede2" />
			{/each}
			<circle r="4.5" fill="#fff3da" stroke="#102e36" stroke-width="2" />
		</g>
		{#if resultX !== undefined}
			<circle
				cx={px(resultX)}
				cy={py(rail(track, resultX).y)}
				r="7"
				fill="#ffb86b"
				stroke="#102e36"
				stroke-width="3"
			/>
		{/if}
	</svg>
	{#if setHill}
		<div
			role="slider"
			class="handle"
			tabindex="0"
			aria-label="언덕 꼭대기"
			aria-orientation="vertical"
			aria-valuemin="1"
			aria-valuemax="5.5"
			aria-valuenow={track.hill}
			aria-valuetext={track.hill + 'm'}
			style:left={(px(10) / 600) * 100 + '%'}
			style:top={(py(track.hill) / 334) * 100 + '%'}
			onpointerdown={grab}
			onpointermove={move}
			onlostpointercapture={() => (drag = undefined)}
			onkeydown={key}
		>
			<svg viewBox="0 0 36 36" aria-hidden="true">
				<circle cx="18" cy="18" r="17" fill="#fbcc97" stroke="#102e36" stroke-width="2" />
				<path
					d="M12 15L18 9L24 15 M12 21L18 27L24 21"
					stroke="#102e36"
					fill="none"
					stroke-width="2.5"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
			</svg>
		</div>
	{/if}
</div>

<style>
	.plot {
		position: relative;
		width: 100%;
		height: 100%;
		container-type: inline-size;
	}
	svg {
		display: block;
		width: 100%;
		height: 100%;
		font: 600 17px var(--font-sans, sans-serif);
	}
	.handle {
		width: 46px;
		height: 46px;
		padding: 4px;
		position: absolute;
		transform: translate(-50%, -50%);
		touch-action: none;
		user-select: none;
		cursor: ns-resize;
		border-radius: 50%;
	}
	.handle:focus-visible {
		outline: 3px solid #f7d596;
		outline-offset: 1px;
	}
	@container (max-width: 440px) {
		svg {
			font-size: 21px;
		}
		.handle {
			padding: 9px;
		}
	}
</style>
