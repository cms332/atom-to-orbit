<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { mainLinks } from '$lib/navigation';
	import NavMark from './NavMark.svelte';

	let mounted = $state(false);
	let scrollY = $state<number>();
	let viewportHeight = $state(0);
	let viewportWidth = $state(0);
	let overExperiment = $state(false);
	let footerNote: HTMLParagraphElement;
	let noteBottom = $state(Infinity);
	let pageHeight = $state(0);
	const scrollRange = $derived(Math.max(0, pageHeight - viewportHeight));
	const revealAt = $derived(
		Math.min(Math.max(320, Math.min(640, viewportHeight * 0.75)), scrollRange / 2)
	);
	const visible = $derived(scrollRange > 0 && (scrollY ?? 0) > 0 && (scrollY ?? 0) >= revealAt);
	const footerStop = $derived(Math.max(0, (scrollY ?? 0) + viewportHeight - noteBottom));

	// Let the experiment use the entire screen when a control or drawing would be covered.
	$effect(() => {
		if (!page.params.slug || !viewportWidth || !viewportHeight) return;
		const overlapping = new Set<Element>();
		const corner = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) overlapping.add(entry.target);
					else overlapping.delete(entry.target);
				}
				overExperiment = overlapping.size > 0;
			},
			{ rootMargin: `${76 - viewportHeight}px -12px -12px ${76 - viewportWidth}px` }
		);
		document.querySelectorAll('article .experiment').forEach((panel) => corner.observe(panel));
		return () => {
			corner.disconnect();
			overExperiment = false;
		};
	});

	function measureStop() {
		if (!footerNote) return;
		noteBottom = footerNote.getBoundingClientRect().bottom + window.scrollY;
		pageHeight = document.documentElement.scrollHeight;
	}

	onMount(() => {
		measureStop();
		const observer = new ResizeObserver(measureStop);
		observer.observe(document.body);
		observer.observe(footerNote);
		mounted = true;
		return () => observer.disconnect();
	});
</script>

<svelte:window
	bind:scrollY
	bind:innerHeight={viewportHeight}
	bind:innerWidth={viewportWidth}
	onresize={measureStop}
/>

<footer>
	<div class="wrap">
		<div class="footer-top">
			<div>
				<a class="footer-logo" href="/" translate="no" aria-label="A2O 홈"
					><img src="/brand/a2o-orbital.svg" width="1250" height="406" alt="" /></a
				>
				<p class="footer-sub">ATOM TO ORBIT — INDEPENDENT SCIENCE ATLAS</p>
			</div>
			<p class="footer-note" bind:this={footerNote}>
				원자에서 궤도까지.<br />눈금으로 이해하는 세상의 크기.
			</p>
		</div>
		<a
			class="back-to-top"
			class:floating={mounted}
			class:obscured={overExperiment}
			style:--footer-stop={`${footerStop}px`}
			hidden={mounted && !visible}
			href="#page-top"
			aria-label="맨 위로 이동"
			title="맨 위로"
		>
			<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
				<path
					d="M12 20V4m-7 7 7-7 7 7"
					fill="none"
					stroke="currentColor"
					stroke-width="1.6"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
			</svg>
		</a>
		<div class="footer-bottom">
			<nav class="link-nav" aria-label="하단 탐색">
				{#each mainLinks as [href, , label] (href)}
					<a {href} aria-current={page.url.pathname.startsWith(href) ? 'page' : undefined}
						><NavMark {href} />{label}</a
					>
				{/each}
			</nav>
			<span>© 2026 A2O — Atom to Orbit</span>
		</div>
	</div>
</footer>

<style>
	footer {
		background: var(--deep);
		color: var(--on-deep);
		padding: 48px 0 28px;
	}
	.footer-top {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		align-items: center;
		gap: 40px;
	}
	.footer-logo {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}
	.footer-logo img {
		display: block;
		width: 112px;
		height: auto;
		overflow: hidden;
		filter: brightness(0) invert(1);
	}
	.footer-sub {
		font:
			10px system-ui,
			sans-serif;
		color: var(--on-deep-muted);
		margin: 12px 0 0;
		line-height: 1.6;
	}
	.footer-note {
		font-size: 16px;
		font-weight: 500;
		line-height: 1.7;
		color: var(--on-deep-muted);
		margin: 0;
		padding-right: 64px;
	}
	.back-to-top {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 48px;
		height: 48px;
		border: 1px solid #6b878e;
		border-radius: 50%;
		color: var(--on-deep);
		margin: 24px 0 0 auto;
	}
	.back-to-top[hidden] {
		display: none;
	}
	.back-to-top.obscured:not(:focus-visible) {
		visibility: hidden;
	}
	.back-to-top.floating {
		position: fixed;
		right: max(20px, env(safe-area-inset-right));
		bottom: max(20px, env(safe-area-inset-bottom), var(--footer-stop));
		z-index: 20;
		margin: 0;
		background: var(--deep);
		box-shadow: 0 2px 12px #10283226;
	}
	.back-to-top:active,
	.back-to-top.floating:active {
		background: #183944;
	}
	@media (hover: hover) and (pointer: fine) {
		.back-to-top:hover {
			border-color: #e6bb82;
			color: #e6bb82;
		}
	}
	.footer-bottom {
		border-top: 1px solid #31515b;
		margin-top: 37px;
		padding-top: 16px;
		align-items: center;
		color: #a6c1c3;
		display: flex;
		justify-content: space-between;
		gap: 15px;
		font:
			12px system-ui,
			sans-serif;
	}
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 4px clamp(4px, 1.5vw, 16px);
		margin-inline-start: -8px;
	}
	nav a {
		display: inline-flex;
		align-items: center;
		min-height: var(--control-height);
		gap: 7px;
		padding-inline: 8px;
		font: 600 0.875rem/1.5 var(--font-sans);
		color: var(--on-deep);
	}
	footer a:focus-visible {
		outline-color: var(--instrument-focus);
	}
	@media (max-width: 767px) {
		.footer-logo img {
			width: 92px;
		}
		.footer-top {
			grid-template-columns: minmax(0, 1fr);
			gap: 28px 20px;
		}
		.footer-top > div {
			grid-column: 1 / -1;
		}
		.footer-note {
			font-size: clamp(14px, 3.9vw, 16px);
		}
		.footer-bottom {
			display: grid;
			gap: 12px;
			line-height: 1.8;
		}
		nav {
			justify-content: space-between;
			margin-inline: -4px;
		}
		nav a {
			padding-inline: 4px;
			gap: 5px;
			font-size: 0.8125rem;
		}
	}
</style>
