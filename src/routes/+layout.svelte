<script lang="ts">
	import '$lib/styles.css';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import Analytics from '$lib/components/Analytics.svelte';
	import { page } from '$app/state';
	const articleShareImages: Record<string, string> = {
		'how-fast-to-throw-a-ball-around-earth': 'og-ball-orbit.png',
		'why-you-land-in-the-same-spot-on-a-train': 'og-train-jump.png',
		'how-submarines-dive-and-surface': 'og-submarine.png',
		'how-high-can-you-jump-on-the-moon': 'og-gravity-jump.png',
		'will-melting-ice-overflow': 'og-melting-ice.png',
		'why-thunder-comes-after-lightning': 'og-thunder.png',
		'why-winter-days-are-shorter': 'og-winter-days.png',
		'why-astronauts-float': 'og-floating.png',
		'why-moon-shows-same-face': 'og-moon-face.png'
	};
	const shareImage = $derived(
		'https://a2o.kr/' + (articleShareImages[page.params.slug ?? ''] ?? 'og-default.png')
	);
	let { children } = $props();
</script>

<svelte:head
	><meta name="color-scheme" content="light" /><meta
		property="og:site_name"
		content="A2O — Atom to Orbit"
	/><meta property="og:locale" content="ko_KR" /><meta
		property="og:type"
		content={page.url.pathname.startsWith('/articles/') && page.params.slug ? 'article' : 'website'}
	/><meta property="og:image" content={shareImage} /><meta
		name="twitter:image"
		content={shareImage}
	/><link rel="canonical" href={`https://a2o.kr${page.url.pathname}`} /></svelte:head
>
<Header />
<Analytics />
<main id="main" tabindex="-1">{@render children()}</main>
<Footer />
