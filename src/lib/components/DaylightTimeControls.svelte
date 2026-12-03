<script lang="ts">
	import { onMount } from 'svelte';
	import { formatNoonOffset } from '$lib/data/winter-days';

	let { noonOffset = $bindable(), describedBy }: { noonOffset: number; describedBy: string } =
		$props();
	let ready = $state(false);
	onMount(() => {
		ready = true;
	});
</script>

{#if ready}
	<div class="controls">
		<label>
			<span>하루 중 언제일까요?</span>
			<strong>{formatNoonOffset(noonOffset)}</strong>
			<input
				type="range"
				min="-12"
				max="12"
				step="0.25"
				bind:value={noonOffset}
				aria-label="하루 중 언제일까요?"
				aria-valuetext={formatNoonOffset(noonOffset)}
				aria-describedby={describedBy}
			/>
		</label>
		<div class="presets">
			<button aria-pressed={noonOffset === 0} onclick={() => (noonOffset = 0)}>한낮</button>
			<button aria-pressed={noonOffset === 5} onclick={() => (noonOffset = 5)}
				>한낮에서 5시간 뒤</button
			>
		</div>
	</div>
{/if}

<style>
	.controls {
		margin: 20px 0 16px;
	}
	label {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0 10px;
		font-size: 14px;
	}
	strong {
		color: var(--control-accent);
		font-variant-numeric: tabular-nums;
	}
	input {
		width: 100%;
		min-height: 44px;
		margin: 0;
		accent-color: var(--control-accent);
	}
	.presets {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
	button {
		min-height: 44px;
		padding: 8px 12px;
		border: 1px solid var(--control-accent);
		border-radius: 5px;
		background: transparent;
		color: inherit;
	}
	button[aria-pressed='true'] {
		background: var(--control-accent);
		color: var(--control-on-accent);
	}
</style>
