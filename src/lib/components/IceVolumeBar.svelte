<script lang="ts">
	import { onMount } from 'svelte';
	import type { IceExperiment } from './ice-experiment.svelte';
	import { meltingIce } from '$lib/data/melting-ice';
	let { experiment }: { experiment: IceExperiment } = $props();
	let ready = $state(false);
	onMount(() => {
		ready = true;
	});
	const volumes = $derived(meltingIce(experiment.percent));
	const total = $derived(volumes.submergedMl + volumes.meltwaterMl);
</script>

<figure id="ice-volume">
	<figcaption><h3>얼음이 차지하던 자리만큼 물이 생겨요</h3></figcaption>
	<div class="quantities">
		<div>
			<span><i class="ice"></i>물속 얼음이 차지한 자리</span><strong
				>{Math.round(volumes.submergedMl)} <small>mL</small></strong
			>
		</div>
		<div>
			<span><i class="water"></i>얼음이 녹아서 생긴 물</span><strong
				>{Math.round(volumes.meltwaterMl)} <small>mL</small></strong
			>
		</div>
	</div>
	<div class="bar" aria-hidden="true">
		<div class="ice" style:width={(100 * volumes.submergedMl) / total + '%'}></div>
		<div class="water" style:width={(100 * volumes.meltwaterMl) / total + '%'}></div>
	</div>
	<div class="scale"><span>0</span><strong>합계 {Math.round(total)}mL</strong></div>
	{#if ready}
		<div class="steps" role="group" aria-label="막대에서 녹은 정도 고르기">
			{#each [0, 25, 50, 75, 100] as stage (stage)}
				<button aria-pressed={stage === experiment.percent} onclick={() => experiment.seek(stage)}
					>{stage}%</button
				>
			{/each}
		</div>
	{/if}
	<p class="caption">
		처음부터 컵에 있던 물은 빼고 비교했어요. 얼음이 절반 녹으면 물속 얼음의 자리와 새로 생긴 물이
		각각 50mL예요.
	</p>
</figure>

<style>
	figure {
		background: var(--soft-teal);
		color: var(--ink);
		padding: clamp(16px, 3.5vw, 28px);
		border-radius: 10px;
		margin: 24px 0;
		scroll-margin-top: 20px;
	}
	h3 {
		font-size: clamp(18px, 3vw, 22px);
		line-height: 1.5;
		margin: 0 0 22px;
	}
	.quantities {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 12px;
	}
	.quantities span {
		display: flex;
		align-items: center;
		gap: 7px;
		font-size: 14px;
		line-height: 1.55;
	}
	i {
		width: 13px;
		height: 13px;
		flex: none;
		border-radius: 2px;
	}
	.ice {
		background: repeating-linear-gradient(130deg, #add4d4 0 4px, #64999e 4px 6px);
	}
	.water {
		background: #316f7b;
	}
	.quantities strong {
		display: block;
		font: 600 28px/1.4 monospace;
		margin-top: 4px;
	}
	small {
		font: 500 14px sans-serif;
	}
	.bar {
		display: flex;
		overflow: hidden;
		height: 27px;
		border: 1px solid #517d83;
		border-radius: 3px;
		margin-top: 14px;
	}
	.scale {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		font-size: 13px;
		margin: 5px 0 15px;
	}
	.steps {
		display: flex;
		gap: 6px;
		flex-wrap: wrap;
	}
	button {
		min-height: 44px;
		min-width: 44px;
		padding: 8px 10px;
		border: 1px solid #62888d;
		border-radius: 5px;
		color: var(--ink);
		background: transparent;
		font: inherit;
		font-size: 14px;
		cursor: pointer;
	}
	button[aria-pressed='true'] {
		background: #245b64;
		color: white;
	}
	figure .caption {
		font-size: 14px;
		color: #435962;
		line-height: 1.75;
		margin: 14px 0 0;
	}
</style>
