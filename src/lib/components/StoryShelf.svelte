<script lang="ts">
	import { flushSync, onMount } from 'svelte';
	import type { Article } from '$lib/content/articles';
	import { readingGuides } from '$lib/content/reading-guides';
	import covers from './story-covers.svg?url';

	let { stories }: { stories: Article[] } = $props();
	const directions = [-1, 1] as const;
	let track: HTMLDivElement;
	let canGoBack = $state(false);
	let canGoForward = $state(false);
	let current = $state(0);
	// Tab enters at the visible group. Once inside, Shift+Tab can reach earlier stories.
	let focusInside = $state(false);
	let dragging = $state(false);

	function updateScroll() {
		canGoBack = track.scrollLeft > 1;
		canGoForward = track.scrollLeft + track.clientWidth < track.scrollWidth - 1;
		current = position();
	}

	onMount(() => {
		const observer = new ResizeObserver(updateScroll);
		observer.observe(track);
		track.addEventListener('wheel', wheel, { passive: false });
		return () => {
			observer.disconnect();
			track.removeEventListener('wheel', wheel);
			clearTimeout(wheelEnd);
		};
	});

	// Measure the actual spacing so the same controls work with any card size.
	function step() {
		const [first, second] = track.children;
		return second
			? second.getBoundingClientRect().left - first.getBoundingClientRect().left
			: track.clientWidth;
	}

	export function position() {
		return Math.max(0, Math.min(stories.length - 1, Math.round(track.scrollLeft / step())));
	}

	export function restore(index: number) {
		track.scrollLeft = step() * index;
	}

	function reveal(link: HTMLAnchorElement, index: number) {
		if (!link.matches(':focus-visible')) return;
		const card = link.getBoundingClientRect();
		const viewport = track.getBoundingClientRect();
		if (card.left < viewport.left - 1 || card.right > viewport.right + 1) restore(index);
	}

	function goTo(index: number, keyboard = false) {
		const instant = keyboard || matchMedia('(prefers-reduced-motion: reduce)').matches;
		track.scrollTo({
			left: index * step(),
			behavior: instant ? 'instant' : 'smooth'
		});
		if (instant) updateScroll();
	}

	function turn(direction: -1 | 1, event: MouseEvent) {
		cancelGesture();
		const cardWidth = track.firstElementChild!.getBoundingClientRect().width;
		const count = Math.max(1, Math.floor((track.clientWidth + 1) / cardWidth));
		const page = position() / count;
		const next = direction > 0 ? Math.floor(page) + 1 : Math.ceil(page) - 1;
		goTo(next * count, event.detail === 0);
	}

	function navigate(event: KeyboardEvent, index: number) {
		if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
		let next = index;
		switch (event.key) {
			case 'ArrowLeft':
				next--;
				break;
			case 'ArrowRight':
				next++;
				break;
			case 'Home':
				next = 0;
				break;
			case 'End':
				next = stories.length - 1;
				break;
			default:
				return;
		}
		event.preventDefault();
		cancelGesture();
		track.children[next]?.querySelector('a')?.focus();
	}

	// A short horizontal gesture should turn one card even if released slowly.
	const minSwipe = 8;
	let pointer: { id: number; x: number; y: number } | undefined;
	let suppressClick = false;
	let start = 0;
	let left = 0;
	let distance = 0;
	let wheelEnd: ReturnType<typeof setTimeout> | undefined;

	function pan(dx: number) {
		distance = dx;
		if (!dragging) {
			if (Math.abs(dx) < minSwipe) return;
			start = position();
			left = track.scrollLeft;
			// Apply scroll-snap-type: none before writing the very first small offset.
			flushSync(() => (dragging = true));
		}
		track.scrollLeft = left + dx;
	}

	function cancelGesture() {
		clearTimeout(wheelEnd);
		pointer = undefined;
		distance = 0;
		if (dragging) flushSync(() => (dragging = false));
	}

	function settle() {
		const dx = distance;
		const moved = dragging;
		cancelGesture();
		if (!moved) return;
		const cards =
			Math.abs(dx) < minSwipe ? 0 : Math.sign(dx) * Math.max(1, Math.round(Math.abs(dx) / step()));
		goTo(start + cards);
	}

	function begin(event: PointerEvent) {
		cancelGesture();
		if (event.button !== 0 || !event.isPrimary) return;
		suppressClick = false;
		pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
	}
	function move(event: PointerEvent) {
		if (!pointer || event.pointerId !== pointer.id) return;
		// The mouse may have left the row and been released before capture.
		if (event.type === 'pointermove' && event.pointerType === 'mouse' && !(event.buttons & 1)) {
			return cancelGesture();
		}
		const dx = pointer.x - event.clientX;
		if (!dragging) {
			const dy = Math.abs(pointer.y - event.clientY);
			if (dy >= minSwipe && dy > Math.abs(dx)) return cancelGesture();
			if (Math.abs(dx) < minSwipe) return;
			suppressClick = true;
			if (event.type === 'pointermove') track.setPointerCapture(pointer.id);
		}
		pan(dx);
	}
	function end(event: PointerEvent) {
		if (pointer?.id !== event.pointerId) return;
		// A quick swipe may deliver its only significant displacement on pointerup.
		move(event);
		settle();
	}

	// Only horizontal trackpad motion or Shift+wheel belongs to the shelf.
	function wheel(event: WheelEvent) {
		if (pointer || event.ctrlKey || event.metaKey || !event.cancelable) return;
		const dx = event.deltaX || (event.shiftKey ? event.deltaY : 0);
		if (!dx || (!event.shiftKey && Math.abs(dx) <= Math.abs(event.deltaY))) return;
		event.preventDefault();
		const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? step() : 1;
		pan(distance + dx * unit);
		clearTimeout(wheelEnd);
		wheelEnd = setTimeout(settle, 100);
	}
</script>

<section id="more-stories" aria-labelledby="more-title">
	<div class="shelf-heading">
		<h2 id="more-title">다른 과학 이야기</h2>
		{#if canGoBack || canGoForward}
			<div class="controls">
				{#each directions as direction (direction)}
					<button
						type="button"
						class="pressable"
						aria-label={direction < 0 ? '이전 이야기' : '다음 이야기'}
						aria-controls="other-stories"
						disabled={direction < 0 ? !canGoBack : !canGoForward}
						onclick={(event) => turn(direction, event)}
					>
						<svg
							width="22"
							height="22"
							viewBox="0 0 20 20"
							fill="none"
							stroke="currentColor"
							stroke-width="1.6"
							stroke-linecap="round"
							stroke-linejoin="round"
							aria-hidden="true"
						>
							<path d={direction < 0 ? 'M17 10H3l6-6m-6 6 6 6' : 'M3 10h14l-6-6m6 6-6 6'} />
						</svg>
					</button>
				{/each}
			</div>
		{/if}
	</div>
	<div
		id="other-stories"
		role="group"
		aria-label="이야기 목록"
		class="story-index"
		class:dragging
		class:enhanced={canGoBack || canGoForward}
		bind:this={track}
		onscroll={updateScroll}
		onfocusin={() => (focusInside = true)}
		onfocusout={() => (focusInside = false)}
		onpointerdown={begin}
		onpointermove={move}
		onpointerup={end}
		onpointercancel={cancelGesture}
		onlostpointercapture={(event) => {
			if (event.target === track && pointer?.id === event.pointerId) cancelGesture();
		}}
	>
		{#each stories as article, i (article.slug)}
			<article class="article-card">
				<h3 id={`article-title-${article.slug}`}>
					<a
						href={`/articles/${article.slug}/`}
						draggable="false"
						tabindex={!focusInside && i < current ? -1 : undefined}
						aria-describedby={`article-intro-${article.slug}`}
						onclick={(event) => {
							if (suppressClick && event.detail) event.preventDefault();
						}}
						onfocus={(event) => reveal(event.currentTarget, i)}
						onkeydown={(event) => navigate(event, i)}
					>
						<img
							class="cover"
							src={`${covers}#${article.diagram}`}
							width="360"
							height="174"
							alt=""
							draggable="false"
						/>
						<span class="shelf-title" class:peek={current !== i}>{article.title}</span>
					</a>
				</h3>
				<p class="sr-only" id={`article-intro-${article.slug}`}>
					{readingGuides[article.diagram].cue}
				</p>
			</article>
		{/each}
	</div>
</section>

<style>
	section {
		margin-top: 48px;
		padding-top: 29px;
		border-top: 1px solid var(--line);
		scroll-margin-top: 24px;
	}
	.shelf-heading,
	.controls {
		display: flex;
		align-items: center;
		gap: 10px;
	}
	.shelf-heading {
		flex-wrap: wrap;
		justify-content: space-between;
		min-height: var(--control-height);
		margin-bottom: 20px;
	}
	h2,
	h3 {
		margin: 0;
	}
	h2 {
		font-size: clamp(1.375rem, 2vw, 1.6875rem);
		line-height: 1.4;
	}
	button {
		display: grid;
		place-items: center;
		width: var(--control-height);
		height: var(--control-height);
		border-radius: 50%;
		border: 1px solid var(--teal);
		background: transparent;
		color: var(--teal);
		cursor: pointer;
	}
	button:disabled {
		color: var(--muted-mark);
		border-color: var(--control-border);
		cursor: default;
	}
	.story-index {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: calc((100% - 2 * var(--story-gap)) / 3);
		gap: var(--story-gap);
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		overscroll-behavior-x: contain;
	}
	.enhanced {
		scrollbar-width: none;
		user-select: none;
		touch-action: pan-y pinch-zoom;
	}
	.dragging {
		scroll-snap-type: none;
		cursor: grabbing;
	}
	.dragging a {
		cursor: inherit;
	}
	article {
		position: relative;
		scroll-snap-align: start;
		min-width: 0;
	}
	h3,
	a {
		height: 100%;
	}
	h3 {
		font-size: clamp(1.25rem, 1.75vw, 1.4375rem);
		line-height: 1.45;
	}
	a {
		display: block;
	}
	.cover {
		display: block;
		width: 100%;
		height: auto;
		border-radius: var(--figure-radius);
		background: var(--soft-teal);
		pointer-events: none;
	}
	.shelf-title {
		display: flex;
		gap: 10px;
		justify-content: space-between;
		padding-right: 2px;
		margin-top: 15px;
	}
	.shelf-title::after {
		margin-top: 0.25em;
	}
	a:focus-visible {
		outline: none;
	}
	a:focus-visible .cover {
		outline: 3px solid var(--ink);
		outline-offset: -3px;
	}
	@media (hover: hover) and (pointer: fine) {
		button:enabled:hover {
			background: var(--surface);
			border-color: var(--ink);
			color: var(--ink);
		}
	}
	@media (max-width: 980px) {
		.story-index {
			grid-auto-columns: calc((100% - var(--story-gap)) / 2);
		}
	}
	@media (max-width: 600px) {
		section {
			margin-top: 34px;
			padding-top: 20px;
		}
		.shelf-heading {
			margin-bottom: 16px;
		}
		.story-index {
			--story-gap: 16px;
			grid-auto-columns: calc(100% - 40px);
			margin-right: -20px;
			padding-right: 20px;
		}
		.enhanced a:not(:focus-visible) .peek {
			opacity: 0;
		}
		.shelf-title {
			margin-top: 12px;
		}
	}
	@media (max-width: 600px) and (scripting: none) {
		.story-index {
			grid-auto-columns: 100%;
			margin-right: 0;
			padding-right: 0;
		}
	}
</style>
