<script lang="ts">
	let { playing }: { playing: boolean } = $props();
</script>

<svg class="playback-icon" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
	{#if playing}
		<rect x="1" y="1" width="12" height="12" />
	{:else}
		<polygon points="1,0.5 13,7 1,13.5" />
	{/if}
</svg>

<style>
	.playback-icon {
		display: inline-block;
		width: 14px;
		height: 14px;
		vertical-align: -0.1em;
		flex: none;
		fill: currentColor;
	}
</style>
