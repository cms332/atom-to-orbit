<script lang="ts">
	import PlaybackIcon from './PlaybackIcon.svelte';
	import { onMount } from 'svelte';
	import MoonOrbitPanel from './MoonOrbitPanel.svelte';
	let turn = $state(0),
		playing = $state(false),
		ready = $state(false);
	let frame = 0;
	const steps = ['출발', '¼바퀴', '반 바퀴', '¾바퀴', '한 바퀴'];
	function stop() {
		cancelAnimationFrame(frame);
		playing = false;
	}
	function seek(value: number) {
		stop();
		turn = value;
	}
	function toggle() {
		if (playing) {
			stop();
			return;
		}
		turn = 0;
		const start = performance.now();
		playing = true;
		function tick(now: number) {
			turn = Math.min(1, (now - start) / 12000);
			if (turn < 1) frame = requestAnimationFrame(tick);
			else stop();
		}
		frame = requestAnimationFrame(tick);
	}
	onMount(() => {
		ready = true;
		const media = matchMedia('(prefers-reduced-motion: reduce)');

		media.addEventListener('change', stop);
		return () => {
			stop();
			media.removeEventListener('change', stop);
		};
	});
</script>

<svelte:document
	onvisibilitychange={() => {
		if (document.hidden) stop();
	}}
/>
<figure class="lab experiment" id="moon-rotation">
	<h3>달에 붙인 표식을 따라가요</h3>
	<div class="panels">
		{#each [true, false] as spinning (spinning)}
			<figure>
				<figcaption>{spinning ? '몸도 도는 실제 달' : '몸을 돌리지 않는 가상의 달'}</figcaption>
				<MoonOrbitPanel {spinning} {turn} />
			</figure>{/each}
	</div>
	{#if ready}
		<div class="controls positions">
			{#each steps as label, i (label)}<button
					aria-pressed={turn === i / 4}
					onclick={() => seek(i / 4)}>{label}</button
				>{/each}
		</div>
		<label
			>지구 둘레를 돈 만큼 · {Math.round(turn * 100)}%<input
				type="range"
				min="0"
				max="1"
				step="0.001"
				value={turn}
				oninput={(e) => seek(+e.currentTarget.value)}
			/></label
		>
		<div class="controls">
			<button class="play" onclick={toggle}
				><PlaybackIcon {playing} /> {playing ? '정지' : '재생'}</button
			>
		</div>
	{/if}
	<p>
		{turn === 0.5
			? '반 바퀴! 실제 달의 표식은 지구를 향하고, 가상의 달 표식은 지구 반대쪽을 향해요.'
			: '두 달은 같은 길을 가요. 주황색 세모가 지구 쪽을 향하는지 살펴보세요.'}
	</p>
	<details class="model-notes">
		<summary>다섯 장면을 글로 비교하기</summary>
		<p>
			출발할 때 두 표식은 모두 왼쪽의 지구를 봐요. 실제 달의 표식은 ¼바퀴에서 아래, 반 바퀴에서
			오른쪽, ¾바퀴에서 위를 향해요. 그쪽에는 늘 지구가 있어요. 가상의 달 표식은 다섯 장면 모두
			왼쪽을 봐요. 한 바퀴 뒤에는 두 표식 모두 다시 지구를 향해요.
		</p>
		<a href="#source-moon-face-rotation">달의 회전 자료 보기</a>
	</details>
	<small>지구 위쪽에서 내려다본 교육용 모형이에요. 크기와 거리는 보기 쉽게 그렸어요.</small>
</figure>

<style>
	.lab {
		padding: clamp(14px, 3vw, 28px);
		margin: 24px 0;
	}
	.lab h3 {
		margin: 0 0 18px;
	}
	.panels {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 8px;
	}
	.panels figure {
		margin: 0;
		min-width: 0;
	}
	.panels figcaption {
		text-align: center;
		font-weight: 650;
		font-size: clamp(13px, 2.5vw, 16px);
		word-break: keep-all;
		text-wrap: balance;
		line-height: 1.45;
		min-height: 2.8em;
	}
	.panels :global(svg) {
		aspect-ratio: 7 / 6;
		width: 100%;
		display: block;
	}
	.controls {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}
	.positions button {
		flex: 1 0 3.15em;
		padding-inline: 2px;
	}
	.lab label,
	.lab small {
		display: block;
		margin-block: 14px;
	}
	.lab input {
		display: block;
		width: 100%;
		margin: 0;
	}
	.lab details {
		margin-block: 12px;
	}
	.lab summary {
		cursor: pointer;
	}
	.model-notes a {
		color: inherit;
	}
	.lab p {
		color: #ecf1ef;
	}
	@media (max-width: 480px) {
		.panels {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: 4px;
			row-gap: 2px;
			margin: 0 -6px 12px;
		}
		.panels figure {
			display: grid;
			grid-row: span 2;
			grid-template-rows: subgrid;
			align-items: center;
		}
		.panels figcaption {
			display: grid;
			place-items: center;
			min-height: 2.9em;
			line-height: 1.45;
			font-size: 0.875rem;
			overflow-wrap: anywhere;
		}
		.panels :global(svg) {
			aspect-ratio: 1;
		}
		.panels :global(text) {
			font-size: 16px;
		}
	}
	@media (max-width: 360px) {
		.positions button {
			font-size: 0.8125rem;
			padding-inline: 1px;
		}
	}
</style>
