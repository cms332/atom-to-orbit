<script lang="ts">
	import {
		interval,
		duration,
		roadLength,
		maxSpeed,
		times,
		trace,
		rounded,
		windows,
		type Command,
		type Plan,
		type Reading
	} from '$lib/data/motion-graphs';
	let {
		commands,
		end,
		reading,
		plan,
		edit,
		choose,
		selected = -1,
		compare = false,
		compact = false
	}: {
		commands: Command[];
		end: number;
		reading: Reading;
		plan?: Plan;
		edit?: (index: number, value: number) => void;
		choose?: (index: number) => void;
		selected?: number;
		compare?: boolean;
		compact?: boolean;
	} = $props();
	const labels = ['0~4초', '4~8초', '8~12초'];
	const bands = ['#87e1d1', '#d2dfe3', '#ffbf81'];
	const max = $derived(plan ? maxSpeed : roadLength);
	const marks = $derived(plan ? [0, 1, 2, 3, 4] : [0, 8, 16, 24, 32, 40, 48]);
	const t = (seconds: number) => (seconds / duration) * 100 + '%';
	const y = (value: number) => (value / max) * 100 + '%';
	const pieces = $derived(plan ? [] : trace(commands, end));
	const point = $derived(plan ? reading.speed : reading.distance);
	const title = $derived(plan ? '속력 (m/s)' : '이동 거리 (m)');
</script>

<div class="chart" class:compact class:speed={!!plan}>
	<div class="heading">
		<strong>{title}</strong>
		<span>{plan ? (edit ? '앞으로의 속력 계획' : '예시 속력') : '지금까지 간 거리'}</span>
	</div>
	<div class="plot">
		{#each windows as name, i (name)}
			<div
				class="band"
				class:focus={selected === i || (compare && i !== 1)}
				style:left={t(i * interval)}
				style:--band={bands[i]}
			></div>
		{/each}
		{#each marks as value (value)}
			<div class="rule" style:bottom={y(value)}><span>{value}</span></div>
		{/each}
		{#each times as tick (tick)}
			<span class="tick" class:boundary={tick > 0 && tick < duration} style:left={t(tick)}
				>{tick}</span
			>
		{/each}
		<span class="axis">시간(초)</span>
		<svg
			viewBox="0 0 12 48"
			preserveAspectRatio="none"
			role="img"
			aria-label={plan
				? '4초씩 세 구간의 속력은 차례로 ' + plan.join(', ') + 'm/s예요.'
				: '0초부터 ' +
					rounded(end) +
					'초까지 그린 이동 거리 기록. ' +
					rounded(reading.time) +
					'초에 ' +
					rounded(reading.distance) +
					'm예요.'}
		>
			{#if plan}
				{#each plan as speed, i (i)}
					{#if i > 0}
						<line
							class="jump"
							x1={i * interval}
							x2={i * interval}
							y1={48 - 12 * plan[i - 1]}
							y2={48 - 12 * speed}
							stroke="#a7bebf"
							stroke-dasharray="3 3"
						/>
					{/if}
					<line
						class="speed-line"
						x1={i * interval}
						x2={(i + 1) * interval}
						y1={48 - 12 * speed}
						y2={48 - 12 * speed}
						stroke={bands[i]}
					/>
				{/each}
			{:else}
				{#each pieces as piece (piece.from.time)}
					<line
						class="record-line"
						x1={piece.from.time}
						y1={roadLength - piece.from.distance}
						x2={piece.to.time}
						y2={roadLength - piece.to.distance}
						stroke={bands[piece.band]}
					/>
				{/each}
			{/if}
		</svg>
		{#if plan && edit}
			{#each plan as speed, i (i)}
				<div
					class="handle"
					style:left={t((i + 0.5) * interval)}
					style:bottom={y(speed)}
					style:--band={bands[i]}
				></div>
				<input
					class="vertical"
					style:left={t(i * interval)}
					type="range"
					min="0"
					max={maxSpeed}
					step=".5"
					value={speed}
					aria-label={windows[i] + ' 속력'}
					aria-valuetext={'초속 ' + speed + '미터'}
					aria-orientation="vertical"
					oninput={(e) => edit?.(i, e.currentTarget.valueAsNumber)}
				/>
			{/each}
		{:else if choose}
			{#each labels as label, i (label)}
				<button
					class="region"
					aria-label={label +
						' 구간 선택' +
						(compare && i !== 1 ? (i === 0 ? ' +8m' : ' +16m') : '')}
					aria-pressed={selected === i}
					onclick={() => choose?.(i)}
					style:left={t(i * interval)}
					style:--band={bands[i]}
				>
					{#if compare && i !== 1}
						<span class="bracket">{i === 0 ? '+8m' : '+16m'}</span>
					{:else}
						<span>{label}</span>
					{/if}
				</button>
			{/each}
		{/if}
		{#if !plan || end > 0}
			<div class="cursor" style:left={t(reading.time)}><span style:bottom={y(point)}></span></div>
		{/if}
	</div>
	{#if plan && edit}
		<div class="adjusters">
			{#each plan as value, i (i)}
				<div class="adjust">
					<span>{labels[i]}</span>
					<div class="stepper">
						<button
							disabled={value === 0}
							aria-label={windows[i] + ' 속력 줄이기'}
							onclick={() => edit?.(i, value - 0.5)}>−</button
						>
						<b>{value}</b>
						<button
							disabled={value === maxSpeed}
							aria-label={windows[i] + ' 속력 높이기'}
							onclick={() => edit?.(i, value + 0.5)}>+</button
						>
					</div>
				</div>
			{/each}
		</div>
	{/if}
</div>

<style>
	.chart {
		margin: 14px 0 0;
		color: #f3f7f2;
		font-size: 14px;
		font-variant-numeric: tabular-nums;
	}
	.heading {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 6px;
		margin-bottom: 14px;
	}
	.heading span {
		color: #bfd6d7;
		font-size: 13px;
	}
	.plot {
		position: relative;
		margin: 0 12px 34px 27px;
		--plot-height: clamp(144px, 28vw, 195px);
		height: var(--plot-height);
		box-shadow: inset 0 0 0 1px #527379;
	}
	.plot > * {
		position: absolute;
	}
	.compact .plot {
		--plot-height: clamp(119px, 20vw, 154px);
	}
	.speed .plot {
		--plot-height: clamp(88px, 14vw, 108px);
	}
	.band {
		top: 0;
		bottom: 0;
		width: 33.333333%;
		background: var(--band);
		opacity: 0.045;
		border-left: 1px solid currentColor;
	}
	.band.focus {
		opacity: 0.15;
	}
	.tick.boundary:before {
		content: '';
		position: absolute;
		left: 50%;
		bottom: calc(100% + 9px);
		height: var(--plot-height);
		border-left: 1px dashed #638085;
	}
	.speed .tick.boundary:before {
		bottom: calc(100% + 13px);
	}
	.rule {
		left: 0;
		right: 0;
		border-top: 1px solid #3d5f65;
	}
	.rule span,
	.axis,
	.tick {
		font-size: 12px;
		color: #cce0df;
	}
	.rule span {
		position: absolute;
		right: calc(100% + 7px);
		transform: translateY(-50%);
	}
	.tick,
	.axis {
		top: calc(100% + 9px);
		transform: translateX(-50%);
	}
	.axis {
		left: 50%;
	}
	.speed .axis,
	.speed .tick {
		top: calc(100% + 13px);
	}
	svg {
		display: block;
		inset: 0;
		height: 100%;
		width: 100%;
		overflow: visible;
	}
	line {
		stroke-width: 3.4;
		vector-effect: non-scaling-stroke;
	}
	.jump {
		stroke-width: 1.4;
	}
	.cursor {
		top: 0;
		bottom: 0;
		width: 1px;
		transform: translateX(-50%);
		background: #f7f6e69e;
		pointer-events: none;
	}
	.cursor span,
	.handle {
		position: absolute;
		transform: translate(-50%, 50%);
		border-radius: 50%;
	}
	.cursor span {
		width: 11px;
		height: 11px;
		background: #fff6dc;
		border: 2px solid #09252a;
		box-shadow: 0 0 0 1px #fff4d8;
	}
	.handle {
		width: 21px;
		height: 21px;
		border: 3px solid var(--band);
		background: #102e36;
	}
	.handle:after {
		content: '';
		position: absolute;
		inset: 5px 3px;
		border-block: 1px solid var(--band);
	}
	.vertical {
		width: 33.333333%;
		height: calc(100% + 26px);
		top: -13px;
		writing-mode: vertical-lr;
		direction: rtl;
		cursor: ns-resize;
		touch-action: none;
		margin: 0;
		opacity: 0;
		appearance: none;
	}
	.vertical::-webkit-slider-thumb {
		appearance: none;
		height: 26px;
		width: 100%;
	}
	.vertical::-moz-range-thumb {
		border: 0;
		height: 26px;
		width: 100%;
	}
	.handle:has(+ input:focus-visible) {
		outline: 3px solid #ffda98;
		outline-offset: 4px;
	}
	.region {
		border: 0;
		background: transparent;
		top: 0;
		bottom: 0;
		cursor: pointer;
		padding: 0;
		width: 33.333333%;
		color: var(--band);
		font-size: 13px;
		border-left: 1px dashed #769597;
	}
	.region[aria-pressed='true'] {
		outline: 2px solid var(--band);
		outline-offset: -2px;
	}
	.region span {
		position: absolute;
		left: 50%;
		transform: translateX(-50%);
		top: 6%;
		padding: 1px 6px;
		background: #102e36;
		white-space: nowrap;
	}
	.region .bracket {
		border-bottom: 1px solid currentColor;
		width: 80%;
	}
	.bracket:before,
	.bracket:after {
		content: '';
		position: absolute;
		bottom: -1px;
		border-left: 1px solid;
		height: 5px;
	}
	.bracket:before {
		left: 0;
	}
	.bracket:after {
		right: 0;
	}
	.region:focus-visible,
	.stepper button:focus-visible {
		outline: 3px solid #fadb9f;
		outline-offset: 1px;
	}
	.adjusters {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 8px;
		text-align: center;
		padding-top: 5px;
	}
	.adjust span {
		display: block;
		font-size: 12px;
		color: #d6e9e7;
	}
	.stepper {
		display: flex;
		align-items: center;
		justify-content: space-between;
		border: 1px solid #739196;
		border-radius: 5px;
		max-width: 168px;
		margin: 2px auto 0;
	}
	.stepper button {
		flex: 1;
		min-width: 0;
		background: none;
		color: #b3ede5;
		font-size: 22px;
		min-height: 42px;
		cursor: pointer;
		border: 0;
		padding: 0;
	}
	.stepper b {
		min-width: 3ch;
		font-size: 15px;
	}
	button:disabled {
		opacity: 0.38;
		cursor: default;
	}
	@media (hover: hover) {
		button:enabled:hover {
			background: #9edfd21c;
		}
	}
	@media (max-width: 525px) {
		.heading span,
		.region {
			font-size: 12px;
		}
		.adjusters {
			gap: 4px;
		}
		.stepper b {
			font-size: 14px;
		}
		.stepper button {
			font-size: 18px;
		}
	}
</style>
