<script lang="ts">
	import { cupSideCm, meltingIce } from '$lib/data/melting-ice';
	let {
		percent = 0,
		thumbnail = false,
		showInitialIce = false
	}: { percent?: number; thumbnail?: boolean; showInitialIce?: boolean } = $props();
	const id = $props.id();
	const scale = 22;
	const left = 47;
	const base = 204;
	const width = cupSideCm * scale;
	const y = (cm: number) => base - cm * scale;
	const initial = meltingIce(0);
	const initialLine = y(initial.heightCm);
	const initialEdge = initial.edgeCm * scale;
	const centeredX = (size: number) => left + (width - size) / 2;
	const state = $derived(meltingIce(percent));
	const surface = $derived(y(state.heightCm));
	const edge = $derived(state.edgeCm * scale);
	const iceX = $derived(centeredX(edge));
</script>

<svg
	viewBox={thumbnail ? '0 0 272 226' : '0 0 340 226'}
	role="img"
	aria-label={percent === 100
		? '얼음이 모두 녹은 컵. 수면이 컵 옆의 처음 물높이 표시와 나란해요.'
		: '옆에서 본 컵. 얼음 꼭대기만 물 위로 조금 나와 있어요.'}
>
	<defs>
		<pattern id={id + '-hatch'} width="11" height="11" patternUnits="userSpaceOnUse">
			<path
				d="M-2 2l4-4 M0 11 11 0 M9 13l4-4"
				fill="none"
				stroke="#e6f6f4"
				stroke-opacity=".42"
				stroke-width="1"
			/>
		</pattern>
	</defs>
	<rect x={left} y={surface} {width} height={base - surface} fill="#387785" />
	{#if state.remainingG > 0}
		<g data-ice>
			<rect x={iceX} y={y(state.topCm)} width={edge} height={edge} fill="#e3f4ef" />
			<rect x={iceX} y={surface} width={edge} height={y(state.bottomCm) - surface} fill="#a2ced0" />
			<rect
				x={iceX}
				y={y(state.topCm)}
				width={edge}
				height={edge}
				fill={'url(#' + id + '-hatch)'}
			/>
		</g>
	{/if}
	{#if showInitialIce}
		<rect
			data-initial-ice
			x={centeredX(initialEdge)}
			y={y(initial.topCm)}
			width={initialEdge}
			height={initialEdge}
			fill="none"
			stroke="#c4e4e2"
			stroke-width="1.5"
			stroke-dasharray="4 3"
		/>
	{/if}
	<line
		data-water
		x1={left}
		x2={left + width}
		y1={surface}
		y2={surface}
		stroke="#b4e3df"
		stroke-width="1.3"
	/>
	{#if !thumbnail}
		{#if edge >= 40}
			<text
				x={iceX + edge / 2}
				y={y(state.topCm) + edge / 2 + 5}
				text-anchor="middle"
				fill="#193d45"
				font-size="14">얼음</text
			>
		{/if}
		<text x={left + width / 2} y={base - 17} text-anchor="middle" fill="#ffffff" font-size="14"
			>물</text
		>
	{/if}
	<path
		d="M45 28v178h180V28"
		stroke="#cce6e4"
		stroke-width="2"
		stroke-linecap="round"
		fill="none"
	/>
	<path d="M44 212h182" stroke="#46666b" fill="none" />
	{#each [1, 2, 3, 4, 5, 6, 7] as tick (tick)}
		<path d={'M48 ' + y(tick) + 'h' + (tick % 2 === 0 ? 9 : 5)} stroke="#bfdcda" stroke-width="1" />
	{/each}
	{#if !thumbnail}
		<line
			data-initial
			x1="230"
			x2="256"
			y1={initialLine}
			y2={initialLine}
			stroke="#f3c699"
			stroke-width="1.8"
			stroke-dasharray="4 3"
		/>
		<text x="263" y={initialLine + 5} fill="#f5d5af" font-size="14">처음 물높이</text>
	{/if}
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: auto;
	}
</style>
