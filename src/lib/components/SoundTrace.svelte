<script lang="ts">
	import {
		cycles,
		periodLabel,
		pressure,
		waveform,
		windowSeconds,
		type Tone
	} from '$lib/data/sound-wave';
	let {
		tone,
		label,
		reference = false,
		highlight,
		seconds,
		numbers = false
	}: {
		tone: Tone;
		label: string;
		reference?: boolean;
		highlight?: 'amplitude' | 'period';
		seconds?: number;
		numbers?: boolean;
	} = $props();

	const width = 275;
	const height = 48;
	const count = $derived(cycles(tone));
	const span = $derived(count ? width / count : 0);
	const peak = $derived(height * tone.amplitude);
	const wave = $derived(waveform(tone, width, height));
	const description = $derived(count ? count + '번 반복' : '진동 신호 없음');
</script>

<div class="trace" class:reference>
	<div class="trace-head"><strong>{label}</strong><span>{description}</span></div>
	<svg
		viewBox="0 0 318 150"
		role="img"
		aria-label={`${label}. 시간 0에서 10ms까지, 상대 압력 변화 −1에서 +1까지. ${description}. ` +
			(count ? `진폭 ${tone.amplitude}, 진동수 ${tone.hz}Hz.` : '평평한 선이에요.')}
	>
		<g transform="translate(29 73)">
			{#each [-1, 0, 1] as value (value)}
				<line
					x2={width}
					y1={-value * height}
					y2={-value * height}
					stroke={value === 0 ? '#89a7aa' : '#42616a'}
				/>
				<text x="-6" y={-value * height + 4} text-anchor="end"
					>{value === 1 ? '+1' : value === -1 ? '−1' : '0'}</text
				>
			{/each}
			{#each [0, 5, 10] as ms (ms)}
				<line
					x1={(width * ms) / 10}
					x2={(width * ms) / 10}
					y1={-height}
					y2={height}
					stroke="#42616a"
				/>
				<text x={(width * ms) / 10} y={height + 19} text-anchor="middle">{ms}</text>
			{/each}
			<text x={width / 2 + 20} y={height + 19}>시간(ms)</text>
			{#if count && highlight === 'amplitude'}
				{#each Array.from({ length: Math.floor(count + 0.75) }, (_, i) => i) as i (i)}
					<path
						d={`M${span * (i + 0.25)} 0V${-height}`}
						stroke="#b6d1cd"
						opacity=".5"
						stroke-dasharray="2 4"
					/>
				{/each}
			{/if}
			<path
				class="signal"
				d={wave}
				fill="none"
				stroke="currentColor"
				stroke-width="2.7"
				stroke-linejoin="round"
				stroke-dasharray={reference ? '7 2.3' : 'none'}
			/>
			{#if count && highlight === 'amplitude'}
				<g transform={`translate(${span / 4} 0)`}>
					<line class="amplitude-mark" y1="0" y2={-peak} stroke="#fff7d9" stroke-width="2.2" />
					<path d={`M-4 0H4 M-4 ${-peak}H4`} stroke="#fff7d9" stroke-width="1.8" />
					<circle cy={-peak} r="3.5" fill="currentColor" stroke="#142e36" />
					<text x="0" y={-height - 8} text-anchor="middle">진폭</text>
				</g>
			{:else if count && highlight === 'period'}
				<path
					class="period-mark"
					d={`M0 -52v-6H${span}v6`}
					stroke="#fff7d9"
					fill="none"
					stroke-width="1.8"
				/>
				<text x={span + 6} y="-54">한 번</text>
			{/if}
			{#if seconds !== undefined}
				{@const position = (width * seconds) / windowSeconds}
				<line
					class="cursor"
					x1={position}
					x2={position}
					y1={-height - 5}
					y2={height + 5}
					stroke="#f2f5ed"
					stroke-width="1.8"
				/>
				<circle
					cx={position}
					cy={-height * pressure(tone, seconds)}
					r="5"
					fill="#fff7d9"
					stroke="#15323c"
					stroke-width="1.5"
				/>
			{/if}
		</g>
	</svg>
	{#if numbers}
		<div class="measurement">
			진폭 {tone.amplitude.toFixed(2)} · {tone.hz}Hz{count ? ' · ' + periodLabel(tone) : ' 설정'}
		</div>
	{/if}
</div>

<style>
	.trace {
		color: #ffca91;
		min-width: 0;
		font-size: 14px;
		font-variant-numeric: tabular-nums;
	}
	.reference {
		color: #92e0d4;
	}
	.trace-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 4px;
	}
	.trace-head strong {
		font-size: 16px;
	}
	.trace-head span {
		font-weight: 600;
	}
	svg {
		display: block;
		width: 100%;
		overflow: visible;
	}
	text {
		fill: #cadfdf;
		font-size: 13px;
	}
	.measurement {
		color: #dfedeb;
		font-size: 13px;
		margin-top: 3px;
	}
</style>
