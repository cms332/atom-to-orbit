<script lang="ts">
	import { breakupPath } from '$lib/data/raindrop';
	import { rainMotion } from './rain-motion.svelte';
	import PlaybackIcon from './PlaybackIcon.svelte';
	import './rain-instrument.css';
	const motion = rainMotion(4600);
	const snapshots = [
		{ t: 0, label: '흔들려요' },
		{ t: 0.67, label: '사이가 잘록해져요' },
		{ t: 1, label: '작은 방울로 나뉘어요' }
	];
	let outline = $derived(breakupPath(motion.progress));
	let caption = $derived(
		motion.progress < 0.4
			? snapshots[0].label
			: outline.split('M').length === 4
				? snapshots[2].label
				: snapshots[1].label
	);
</script>

<figure class="rain-instrument experiment" id="rain-breakup" aria-labelledby="breakup-title">
	<figcaption><h3 id="breakup-title">큰 방울은 어떻게 나뉠까요?</h3></figcaption>
	<p class="note">큰 빗방울이 나뉘는 한 가지 모습을 천천히 표현했어요.</p>
	{#if motion.ready && !motion.reduced}
		<svg viewBox="-4 -1.65 8 3.3" role="img" aria-label={caption}
			><path d={outline} fill="#88c9cd" stroke="#c0e7e4" stroke-width=".025" /></svg
		>
		<p class="note" role="status">
			{motion.progress === 0 ? '큰 방울 하나에서 시작해요.' : caption}
		</p>
		<div class="buttons">
			<button class="play" onclick={motion.toggle}
				><PlaybackIcon playing={motion.playing} />{motion.playing
					? '멈추기'
					: motion.progress === 1
						? '다시 보기'
						: motion.progress > 0
							? '이어 보기'
							: '큰 방울이 나뉘는 모습 보기'}</button
			>
		</div>
	{:else}
		<div class="stages">
			{#each snapshots as stage (stage.t)}
				<div>
					<svg viewBox="-3.6 -1.35 7.2 2.7" role="img" aria-label={stage.label}
						><path d={breakupPath(stage.t)} fill="#88c9cd" /></svg
					><span>{stage.label}</span>
				</div>
			{/each}
		</div>
	{/if}
</figure>

<style>
	svg {
		display: block;
		width: 100%;
		max-height: 174px;
		background: #15373f;
		border-radius: 7px;
	}
	.stages {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 8px;
		text-align: center;
		font-size: 14px;
	}
	.stages span {
		display: block;
		margin-top: 4px;
	}
	@media (max-width: 600px) {
		.stages {
			grid-template-columns: 1fr;
			text-align: left;
		}
		.stages div {
			display: flex;
			align-items: center;
			gap: 10px;
		}
		.stages svg {
			width: 47%;
		}
	}
</style>
