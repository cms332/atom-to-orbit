<script lang="ts">
	let { href }: { href: string } = $props();
</script>

<svg
	width="20"
	height="20"
	viewBox="0 0 24 24"
	fill="none"
	stroke="currentColor"
	stroke-width="1.65"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
	focusable="false"
>
	{#if href === '/scale/'}
		<g transform="rotate(-45 12 12)">
			<rect x="1" y="7.5" width="22" height="9" rx="1.6" />
			<path d="M5 7.5v3m3.5-3v4.5m3.5-4.5v3m3.5-3v4.5m3.5-4.5v3" />
		</g>
	{:else if href === '/orbit/'}
		<ellipse cx="12" cy="12" rx="11.5" ry="5" transform="rotate(-34 12 12)" />
		<circle cx="12" cy="12" r="2.7" fill="currentColor" stroke="none" />
		<circle cx="5.6" cy="11" r="1.9" fill="currentColor" stroke="none" />
	{:else}
		<path d="M12 6.5Q8.1 4 2 5v14c4-.8 7-.4 10 1.4 3-1.8 6-2.2 10-1.4V5q-6.1-1-10 1.5Zm0 0v13.8" />
	{/if}
</svg>

<style>
	svg {
		flex: none;
	}
</style>
