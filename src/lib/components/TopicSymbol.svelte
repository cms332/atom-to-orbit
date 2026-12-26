<script lang="ts">
	import type { Article } from '$lib/content/articles';
	let { topic }: { topic: Article['categoryId'] } = $props();
</script>

<svg
	width="19"
	height="19"
	viewBox="0 0 24 24"
	aria-hidden="true"
	focusable="false"
	fill="none"
	stroke="currentColor"
	stroke-width="1.7"
	stroke-linecap="round"
	stroke-linejoin="round"
>
	{#if topic === 'force-and-motion'}
		<path d="M2 8h6m-4 4h2m-4 4h6" />
		<circle cx="15" cy="12" r="6.5" />
		<path d="M13 9q1.3-1 3-.6" />
	{:else if topic === 'light-and-sound'}
		<path d="M2 10v4m4-8v12m4-15v18m4-13v8m4-10v12m4-8v4" />
	{:else if topic === 'water-and-ice'}
		<path d="M12 2c-3.4 5-7 8.8-7 12.3a7 7 0 0 0 14 0C19 10.8 15.5 7 12 2Z M8.7 14.7q.3 2.7 3 3" />
	{:else if topic === 'cosmos'}
		<circle cx="12" cy="12" r="7.2" />
		<path d="M5 11Q.2 15 .9 17.3c1.5 3.5 23.8-7.7 22.1-11Q22.3 5 17 6.6" />
	{:else if topic === 'gravity-and-space'}
		<path d="M2 20Q12 14 22 20 M12 3v10m-4-4 4 4 4-4" />
	{:else}
		<ellipse cx="12" cy="12" rx="11" ry="4.3" transform="rotate(38 12 12)" />
		<ellipse cx="12" cy="12" rx="11" ry="4.3" transform="rotate(-38 12 12)" />
		<circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none" />
	{/if}
</svg>

<style>
	svg {
		display: block;
		flex: none;
	}
</style>
