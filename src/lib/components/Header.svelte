<script lang="ts">
	import { page } from '$app/state';
	import { mainLinks as links } from '$lib/navigation';
	import { afterNavigate } from '$app/navigation';
	import NavMark from './NavMark.svelte';

	let open = $state(false);
	let menuButton: HTMLButtonElement;
	let mobileNav: HTMLElement;

	function dismiss(event: Event) {
		if (
			open &&
			event.target instanceof Node &&
			!menuButton.contains(event.target) &&
			!mobileNav.contains(event.target)
		)
			open = false;
	}
	afterNavigate(() => {
		open = false;
	});
</script>

<svelte:window
	onclick={dismiss}
	onfocusin={dismiss}
	onresize={() => {
		if (window.innerWidth >= 768) open = false;
	}}
	onkeydown={(event) => {
		if (event.key === 'Escape' && open) {
			open = false;
			menuButton?.focus();
		}
	}}
/>

<a class="skip" href="#main">본문으로 건너뛰기</a>
<header id="page-top" tabindex="-1">
	<div class="wrap header-inner">
		<a class="wordmark" href="/" translate="no" aria-label="A2O — Atom to Orbit, 홈"
			><img
				class="brand-logo"
				src="/brand/a2o-orbital.svg"
				width="1250"
				height="406"
				alt=""
			/><small>ATOM<br />TO ORBIT</small></a
		>
		<nav aria-label="주요 탐색">
			{#each links as [href, label] (href)}<a
					{href}
					aria-current={page.url.pathname.startsWith(href) ? 'page' : undefined}
					><NavMark {href} />{label}</a
				>{/each}
		</nav>
		<button
			type="button"
			class="menu pressable"
			bind:this={menuButton}
			aria-expanded={open}
			aria-controls="mobile-nav"
			onclick={() => (open = !open)}
			>메뉴 <svg
				aria-hidden="true"
				width="18"
				height="18"
				viewBox="0 0 18 18"
				fill="none"
				stroke="currentColor"
				stroke-width="1.6"
				stroke-linecap="round"
				><path d={open ? 'M3 3l12 12M3 15L15 3' : 'M2 5h14M2 9h14M2 13h14'} /></svg
			></button
		>
	</div>
</header>
<nav
	bind:this={mobileNav}
	id="mobile-nav"
	class="mobile-nav"
	aria-label="모바일 탐색"
	hidden={!open}
>
	{#each links as [href, label] (href)}<a
			{href}
			onclick={() => (open = false)}
			aria-current={page.url.pathname.startsWith(href) ? 'page' : undefined}
			><NavMark {href} />{label}<svg
				class="forward"
				width="18"
				height="18"
				viewBox="0 0 18 18"
				aria-hidden="true"
				><path
					d="M6 3l6 6-6 6"
					fill="none"
					stroke="currentColor"
					stroke-width="1.6"
					stroke-linecap="round"
					stroke-linejoin="round"
				/></svg
			></a
		>{/each}
</nav>

<style>
	header {
		min-height: 80px;
		border-bottom: 1px solid var(--line);
	}
	.header-inner {
		min-height: 80px;
		padding-block: 12px;
		flex-wrap: wrap;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 28px;
	}
	.wordmark {
		display: flex;
		align-items: center;
		min-height: 44px;
		flex-shrink: 0;
		gap: 15px;
		text-decoration: none;
	}
	.brand-logo {
		display: block;
		width: 112px;
		height: auto;
		flex-shrink: 0;
		overflow: hidden;
	}
	.wordmark small {
		padding-left: 14px;
		border-left: 1px solid #bfcdcb;
		font:
			650 10px/1.35 system-ui,
			sans-serif;
		letter-spacing: 0.1em;
		color: var(--muted);
	}
	nav {
		display: flex;
		gap: clamp(24px, 3vw, 44px);
	}
	nav a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		font-size: 1rem;
		font-weight: 680;
		gap: 8px;
		position: relative;
		text-decoration: none;
		color: var(--reading-ink);
		padding: 12px 0;
	}
	nav a:focus-visible,
	nav a[aria-current='page'] {
		color: var(--teal);
	}
	.header-inner nav a[aria-current='page']::after {
		content: '';
		position: absolute;
		inset: auto 0 0;
		height: 2px;
		background: currentColor;
	}
	nav a[aria-current='page'] {
		font-weight: 780;
	}
	nav a :global(svg) {
		color: var(--teal);
	}
	.menu {
		display: none;
	}
	.mobile-nav {
		display: none;
	}
	.skip {
		position: absolute;
		left: 20px;
		top: -100px;
		background: white;
		padding: 15px;
		z-index: 10;
	}
	.skip:focus {
		top: 10px;
	}
	@media (hover: hover) and (pointer: fine) {
		nav a:hover {
			color: var(--teal);
		}
		.menu:hover {
			border-color: var(--teal);
		}
	}
	@media (max-width: 1100px) {
		nav {
			gap: 24px;
		}
	}
	@media (min-width: 768px) and (max-width: 880px) {
		nav a {
			font-size: 0.9375rem;
			gap: 6px;
		}
		nav {
			gap: 18px;
		}
	}
	@media (max-width: 767px) {
		header {
			min-height: 64px;
		}
		.header-inner {
			min-height: 64px;
			gap: 12px 20px;
			padding-block: 10px;
		}
		.brand-logo {
			width: 92px;
		}
		.wordmark small {
			font-size: 9px;
		}
		.header-inner nav {
			display: none;
		}
		.menu {
			display: flex;
			gap: 10px;
			align-items: center;
			min-height: 44px;
			padding: 7px 14px;
			border: 1px solid var(--line);
			border-radius: var(--action-radius);
			background: none;
			color: var(--ink);
			font-size: 14px;
			font-weight: 650;
		}
		.menu[aria-expanded='true'],
		.menu:active {
			background: var(--soft-teal);
		}
		.mobile-nav:not([hidden]) {
			display: grid;
			position: absolute;
			z-index: 30;
			inset-inline: 0;
			box-shadow: 0 12px 24px #162a3314;
			gap: 0;
			background: var(--surface);
			padding: 10px 20px 14px;
			border-bottom: 1px solid var(--line);
		}
		.mobile-nav a {
			display: flex;
			gap: 12px;
			padding-inline: 12px;
			min-height: 52px;
			border-radius: var(--action-radius);
		}
		.mobile-nav .forward {
			margin-inline-start: auto;
		}
		.mobile-nav a[aria-current='page'] {
			background: var(--soft-teal);
			box-shadow: inset 3px 0 var(--teal);
		}
	}
	@media (max-width: 767px) and (scripting: none) {
		.menu {
			display: none;
		}
		.header-inner nav {
			display: flex;
			width: 100%;
			flex-wrap: wrap;
			justify-content: space-between;
			gap: 0 10px;
			border-top: 1px solid var(--line);
		}
		.header-inner nav a :global(svg) {
			display: none;
		}
		.header-inner nav a {
			font-size: 0.875rem;
		}
	}
</style>
