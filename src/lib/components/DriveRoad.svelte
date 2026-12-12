<script lang="ts">
	import {
		example,
		planned,
		roadLength,
		target,
		trail,
		rounded,
		type Command
	} from '$lib/data/motion-graphs';
	let {
		thumbnail = false,
		distance = 0,
		commands = [],
		end = 0,
		goal = false,
		showTrail = false,
		mark = false
	}: {
		thumbnail?: boolean;
		distance?: number;
		commands?: Command[];
		end?: number;
		goal?: boolean;
		showTrail?: boolean;
		mark?: boolean;
	} = $props();
	let container = $state(360);
	const width = $derived(thumbnail ? 520 : Math.max(235, container));
	const small = $derived(width < 435);
	const inset = $derived(small ? 21 : 34);
	const x = (metres: number) => inset + ((width - 2 * inset) * metres) / roadLength;
	const positions = $derived(
		thumbnail ? trail(planned(example), 12) : showTrail ? trail(commands, end) : []
	);
	const carX = $derived(x(thumbnail ? 24 : distance));
	const accent = '#ffd19e';
</script>

<div class="road" class:thumbnail bind:clientWidth={container}>
	<svg
		viewBox={'0 0 ' + width + ' ' + (thumbnail ? 222 : goal ? 110 : 92)}
		role="img"
		aria-label={thumbnail
			? '차가 달리다 잠깐 멈추고 더 빨리 달린 거리 기록'
			: '평평한 도로 위 차의 가운데는 ' +
				rounded(distance) +
				'm에 있어요.' +
				(goal ? ' 목표는 24m예요.' : '')}
	>
		<g transform={goal ? 'translate(0 18)' : undefined}>
			{#if goal}
				<g transform={'translate(' + x(target) + ' -4)'} stroke={accent}>
					<path d="M0 61V-8h17v12H0" fill="none" stroke-width="1.5" />
					<path d="M0 -8h5v6h-5zM11 -8h6v6h-6zM5 -2h6v6H5z" fill={accent} stroke="none" />
					<text x="23" y="3" fill={accent} stroke="none">목표 24m</text>
				</g>
			{/if}
			<rect x="0" y="47" {width} height="14" fill="#29525a" rx="3" />
			<path d={'M0 47H' + width} stroke="#b6d2cf" stroke-width="1.5" />
			<path
				d={'M0 54H' + width}
				stroke="#b0ccce"
				stroke-width="1.5"
				stroke-dasharray="12 9"
				opacity=".52"
			/>
			{#each [0, 8, 16, 24, 32, 40, 48] as m (m)}
				{@const focus = (m === target && goal) || (mark && m === 8)}
				<path
					d={'M' + x(m) + ' 61v7'}
					stroke={focus ? accent : '#99bbbb'}
					stroke-width={focus ? 3 : 1}
				/>
				<text
					text-anchor="middle"
					x={x(m)}
					y="84"
					fill={focus ? accent : '#d4e7e4'}
					font-weight={focus ? 750 : 500}>{m}m</text
				>
			{/each}
			{#each positions as point (point.first)}
				<circle
					class="track-dot"
					cx={x(point.distance)}
					cy="54"
					r={point.last > point.first ? 5 : 3.5}
					fill={point.last > point.first ? '#fff5da' : '#85dfcf'}
					stroke="#102e36"
					stroke-width="1.3"
				/>
			{/each}
			{#if mark}<rect
					x={x(8) - 8}
					y="46"
					width="16"
					height="16"
					rx="8"
					fill="none"
					stroke={accent}
					stroke-width="2"
				/>{/if}
			<g class="car" transform={'translate(' + carX + ' 47) scale(' + (small ? 0.62 : 1) + ')'}>
				<path
					d="M-31 -11L-28 -21L-21 -23L-16 -31Q-14 -34 -10 -34H5Q8 -34 11 -31L20 -22L28 -20Q32 -19 32 -13V-6H-31Z"
					fill="#ffbe78"
					stroke="#ffe2b9"
					stroke-width="1.2"
					stroke-linejoin="round"
				/>
				<path d="M-18 -22L-13 -30H-6V-22ZM-3 -30H6L15 -22H-3Z" fill="#1d4954" />
				<path d="M-14 -28L-13 -30H-6V-28ZM-3 -30H6L8 -28H-3Z" fill="#94dacc" />
				<path d="M-31 -12H32V-6H-31Z" fill="#dc7946" />
				<path d="M-30 -17h5v4h-6" fill="#b34b35" />
				<path d="M26 -17h6v5h-6" fill="#fff8cb" />
				<path d="M-2 -18H3" stroke="#573622" stroke-width="2" stroke-linecap="round" />
				{#each [-19, 19] as wheel (wheel)}
					<g transform={'translate(' + wheel + ' -7)'}>
						<circle r="7.3" fill="#0e2129" stroke="#b6d5d6" />
						<circle r="3.6" fill="#ceded9" />
						<path
							d="M0 -3v6M-3 0h6"
							stroke="#486772"
							transform={'rotate(' + distance * 140 + ')'}
						/>
					</g>
				{/each}
			</g>
			<path d={'M' + carX + ' 45l-5 6h10z'} fill={accent} />
			<circle
				class="car-position"
				cx={carX}
				cy="54"
				r="4.5"
				fill={accent}
				stroke="#102e36"
				stroke-width="1.5"
			/>
		</g>
		{#if thumbnail}
			<path
				d="M34 106V195H486 M185 106V195M335 106V195M486 106V195"
				stroke="#52757a"
				stroke-width="1.5"
				fill="none"
			/>
			<path d="M34 195L185 169" stroke="#87e1d1" stroke-width="5" />
			<path d="M185 169H335" stroke="#cddade" stroke-width="5" />
			<path d="M335 169L486 117" stroke="#ffbe78" stroke-width="5" />
			{#each [[34, 195], [185, 169], [335, 169], [486, 117]] as xy (xy[0])}
				<circle cx={xy[0]} cy={xy[1]} r="5" fill="#fff1d4" />
			{/each}
			<text x="34" y="216" fill="#c8dedb">0초</text>
			<text x="486" y="216" text-anchor="end" fill="#c8dedb">12초</text>
		{/if}
	</svg>
</div>

<style>
	.road,
	svg {
		width: 100%;
		display: block;
	}
	.thumbnail {
		height: 100%;
	}
	.thumbnail svg {
		height: 100%;
	}
	text {
		font-size: 14px;
		font-variant-numeric: tabular-nums;
	}
	.thumbnail text {
		font-size: 18px;
	}
	@media (max-width: 500px) {
		text {
			font-size: 12px;
		}
	}
</style>
