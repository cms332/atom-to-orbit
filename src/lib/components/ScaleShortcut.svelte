<script lang="ts">
	// Small navigation symbols, independent of the scale in the measurement panel.
	let { id }: { id: string } = $props();
</script>

<svg
	viewBox="0 0 56 44"
	width="56"
	height="44"
	stroke="currentColor"
	fill="none"
	stroke-linecap="round"
	stroke-linejoin="round"
	stroke-width="1.6"
	aria-hidden="true"
	focusable="false"
>
	{#if id === 'atom'}
		<ellipse cx="28" cy="22" rx="21" ry="8.3" transform="rotate(35 28 22)" />
		<ellipse cx="28" cy="22" rx="21" ry="8.3" transform="rotate(-35 28 22)" />
		<circle cx="28" cy="22" r="4.7" fill="#e6af74" stroke-width="1.3" />
		<circle cx="42" cy="10" r="2.7" fill="#97c8c4" />
	{:else if id === 'ball'}
		<circle cx="28" cy="22" r="16.3" fill="#fff" />
		<path d="M14 28q17 11 28-9A14.3 14.3 0 0 1 14 28" fill="#e1d9c7" stroke="none" />
		<path d="M20 15q2.5-3.5 7-4" stroke="#98beba" stroke-width="2" />
	{:else if id === 'whale'}
		<path
			d="M5 21c3-6 14-6 21-2 6 3 12 7 18 2-2-3-3-6-2-9 3 .4 5 2 6 5 1-3 3-4.5 6-5 0 4-2 7-6 9-3 10-16 13-27 11C9 30 2 26 5 21Z"
			fill="#a7ceca"
		/>
		<path d="M5.5 24c2.5 1 10 1 14 .5M25 27c2 3 6 6 10 6" />
		<circle cx="16.5" cy="21.5" r="1.4" fill="currentColor" stroke="none" />
		<path d="M20 12q0-4-4-5m7 5q0-3 4-3" stroke="#53939a" />
	{:else if id === 'earth'}
		<circle cx="28" cy="22" r="16.5" fill="#77b1bf" />
		<path
			d="M15 13c5-6 13-8 20-5l-6 3-1 4-5 1-1 5-5-1zM23 22l8 1 4 3-6 9-3-1-.5-6-4-3zM36 16l4-2 3 6-1 4-6-3-2-3z"
			fill="#e1edd4"
			stroke-width="1.1"
		/>
	{:else}
		<circle cx="28" cy="22" r="12.6" fill="#f4c47e" />
		{#each Array(12).keys() as i (i)}
			<path d="M28 1.5v4.3" transform={`rotate(${i * 30} 28 22)`} />
		{/each}
		<path d="M20 21q.7-5.5 6-7" stroke="#fff3d5" stroke-width="2.1" />
	{/if}
</svg>

<style>
	svg {
		display: block;
		width: auto;
		height: clamp(30px, 3.25vw, 44px);
		flex: none;
	}
</style>
