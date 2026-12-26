<script lang="ts">
	import ArticleCard from '$lib/components/ArticleCard.svelte';
	import PageMeta from '$lib/components/PageMeta.svelte';
	import { articleTopics } from '$lib/content/articles';
	import { page } from '$app/state';
	import { findStories } from '$lib/content/story-search';
	import { onMount } from 'svelte';
	let mounted = $state(false);
	onMount(() => {
		mounted = true;
	});
	let topic = $derived(
		articleTopics.find(
			(item) => item.id === (mounted ? page.url.searchParams.get('topic') : null)
		) ?? articleTopics[0]
	);
	let query = $state('');
	let compact = $state(false);
	let searchField: HTMLInputElement;
	// Keep the reader's place on Back, without adding search terms to crawlable URLs.
	export const snapshot = {
		capture: () => ({ query, compact }),
		restore: (value: { query: string; compact: boolean }) => {
			query = value.query;
			compact = value.compact;
		}
	};
	const matches = $derived(findStories(query));
	const filtered = $derived(
		matches.filter((article) => topic.id === 'all' || article.categoryId === topic.id)
	);

	function clearQuery() {
		query = '';
		searchField?.focus();
	}
</script>

<PageMeta
	title="과학 이야기 — 그림으로 실험하는 생활 과학과 우주"
	description="달에서 뛰는 높이, 잠수함이 떠오르는 원리, 번개와 천둥의 시간 차이를 직접 실험해 보세요. 초등학생도 읽을 수 있는 과학 이야기와 그림, 관찰 방법, 참고 자료를 주제별로 모았습니다."
/>
<div class="wrap page-content">
	<div class="index-head">
		<div class="page-intro">
			<h1>과학 이야기</h1>
			<p class="interactive">궁금한 질문을 고르고, 그림을 움직여 직접 실험해 보세요.</p>
			<noscript><p>궁금한 질문을 골라 글과 그림을 함께 읽어 보세요.</p></noscript>
		</div>
		<div class="search" class:ready={mounted}>
			<svg
				width="22"
				height="22"
				viewBox="0 0 24 24"
				aria-hidden="true"
				fill="none"
				stroke="currentColor"
				stroke-width="1.8"
				stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.8" /><path d="m16 16 5 5" /></svg
			>
			<input
				type="search"
				aria-label="이야기 찾기"
				placeholder="달, 번개, 소리 찾기"
				enterkeyhint="search"
				bind:this={searchField}
				bind:value={query}
				disabled={!mounted}
			/>
			{#if query}<button type="button" aria-label="검색어 지우기" onclick={clearQuery}
					><svg
						width="18"
						height="18"
						viewBox="0 0 20 20"
						fill="none"
						stroke="currentColor"
						stroke-width="1.8"
						aria-hidden="true"><path d="M4 4l12 12M4 16 16 4" /></svg
					></button
				>{/if}
		</div>
	</div>
	<div class="browse">
		<nav class="filters" aria-label="이야기 주제 필터">
			{#each articleTopics as item (item.id)}<a
					href={item.id === 'all' ? '/articles/' : `/articles/?topic=${item.id}`}
					aria-current={topic.id === item.id ? 'page' : undefined}
					data-sveltekit-keepfocus
					data-sveltekit-noscroll>{item.label}</a
				>{/each}
		</nav>
		<div class="results-bar">
			<p class="filter-result" role="status" aria-live="polite" aria-atomic="true">
				{topic.label} 이야기 · {filtered.length}편
			</p>
			<div
				class="view-toggle interactive"
				role="group"
				aria-label="이야기 보기 방식"
				class:ready={mounted}
			>
				<button
					type="button"
					disabled={!mounted}
					aria-pressed={!compact}
					onclick={() => (compact = false)}
				>
					<svg
						width="17"
						height="17"
						viewBox="0 0 18 18"
						aria-hidden="true"
						fill="none"
						stroke="currentColor"
						stroke-width="1.5"
					>
						<rect x="1.5" y="1.5" width="5.5" height="5.5" rx="1" /><rect
							x="11"
							y="1.5"
							width="5.5"
							height="5.5"
							rx="1"
						/>
						<rect x="1.5" y="11" width="5.5" height="5.5" rx="1" /><rect
							x="11"
							y="11"
							width="5.5"
							height="5.5"
							rx="1"
						/>
					</svg>그림
				</button>
				<button
					type="button"
					disabled={!mounted}
					aria-pressed={compact}
					onclick={() => (compact = true)}
				>
					<svg
						width="17"
						height="17"
						viewBox="0 0 18 18"
						aria-hidden="true"
						stroke="currentColor"
						stroke-width="1.65"
						stroke-linecap="round"
					>
						<path d="M2 3h.5M6 3h10M2 9h.5M6 9h10M2 15h.5M6 15h10" />
					</svg>목록
				</button>
			</div>
		</div>
	</div>
	{#if filtered.length}
		<div class="articles" class:compact>
			{#each filtered as article (article.slug)}<ArticleCard
					{article}
					headingLevel={2}
					{compact}
				/>{/each}
		</div>
	{:else}
		<div class="no-results">
			{#if matches.length}
				<h2>다른 주제에 이야기가 있어요.</h2>
				<a class="text-link" href="/articles/" data-sveltekit-noscroll
					>전체에서 {matches.length}편 보기 →</a
				>
			{:else}
				<h2>일치하는 이야기가 없어요.</h2>
				<p>‘빗방울’, ‘지구’처럼 짧은 낱말을 넣어 보세요.</p>
				<button class="primary" type="button" onclick={clearQuery}>다시 찾기</button>
			{/if}
		</div>
	{/if}
</div>

<style>
	.index-head,
	.browse {
		display: flex;
		gap: 16px 32px;
		justify-content: space-between;
		align-items: end;
	}
	.page-intro {
		padding-bottom: 0;
	}
	.search {
		display: flex;
		align-items: center;
		gap: 10px;
		width: min(100%, 340px);
		padding: 0 0 0 14px;
		min-height: 50px;
		color: var(--teal);
		border: 1px solid #809d9e;
		border-radius: 7px;
		background: var(--surface);
		visibility: hidden;
	}
	@media (scripting: none) {
		.search,
		.interactive,
		.view-toggle.interactive,
		.browse .filters {
			display: none;
		}
	}
	.search.ready {
		visibility: visible;
	}
	.search:focus-within {
		outline: 3px solid var(--focus);
		outline-offset: 3px;
	}
	.search input {
		flex: auto;
		border: 0;
		background: none;
		color: var(--ink);
		font-size: 1rem;
		padding: 0;
		min-width: 0;
		height: 3em;
		outline: none;
	}
	.search input::placeholder {
		color: var(--muted);
		opacity: 1;
	}
	input::-webkit-search-cancel-button {
		display: none;
	}
	.search button {
		display: grid;
		place-items: center;
		color: var(--teal);
		border: none;
		background: none;
		min-height: 44px;
		min-width: 44px;
		cursor: pointer;
		outline-offset: -4px;
	}
	.search > svg {
		flex-shrink: 0;
	}
	.browse {
		align-items: center;
		margin: 28px 0 28px;
		border-bottom: 1px solid #bfd0ce;
		flex-wrap: wrap;
		gap: 10px 16px;
	}
	.filters {
		display: flex;
		flex-wrap: wrap;
		gap: 2px 26px;
	}
	.filters a {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		text-decoration: none;
		min-height: 48px;
		min-width: 44px;
		padding: 8px 1px 12px;
		font-size: 1rem;
		font-weight: 600;
		color: var(--muted);
		line-height: 1.45;
		word-break: keep-all;
	}
	.filters a[aria-current='page'] {
		color: var(--teal);
		font-weight: 780;
		box-shadow: inset 0 -3px var(--teal);
	}
	.results-bar {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 6px 18px;
		align-items: center;
	}
	.view-toggle {
		display: inline-flex;
		align-items: stretch;
		gap: 2px;
		visibility: hidden;
	}
	.view-toggle.ready {
		visibility: visible;
	}
	.view-toggle button {
		min-height: var(--control-height);
		min-width: var(--control-height);
		display: inline-flex;
		justify-content: center;
		align-items: center;
		gap: 7px;
		font-size: 0.875rem;
		font-weight: 600;
		padding: 8px 10px;
		background: transparent;
		color: var(--muted);
		border: none;
		border-radius: var(--action-radius);
		cursor: pointer;
		outline-offset: 1px;
	}
	.view-toggle [aria-pressed='true'] {
		color: var(--teal);
		background: var(--soft-teal);
		font-weight: 780;
	}
	.view-toggle button:focus-visible {
		position: relative;
		z-index: 1;
	}
	.view-toggle svg {
		flex: none;
	}
	.filter-result {
		font-size: 0.875rem;
		margin: 0;
		color: var(--reading-ink);
		font-variant-numeric: tabular-nums;
	}
	.articles {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 48px clamp(24px, 2.25vw, 36px);
	}
	.articles.compact {
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0 clamp(32px, 4vw, 60px);
	}
	.no-results {
		padding-block: 36px;
	}
	.no-results h2 {
		margin: 0 0 10px;
	}
	.no-results button {
		cursor: pointer;
		border: 0;
	}
	@media (hover: hover) {
		.view-toggle button:hover {
			color: var(--ink);
		}
		.filters a:hover {
			color: var(--teal);
			text-decoration: underline;
		}
	}
	@media (max-width: 1040px) {
		.articles {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 36px 28px;
		}
		.browse {
			border: none;
			display: block;
		}
		.results-bar {
			margin: 12px 0 0;
		}
		.filters {
			gap: 3px 20px;
			border-bottom: 1px solid var(--line);
		}
		.search {
			max-width: 280px;
		}
	}
	@media (max-width: 800px) {
		.index-head {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			gap: 18px;
		}
		.search {
			width: 100%;
			max-width: 100%;
		}
		.browse {
			margin: 16px 0;
		}
		.filters {
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
			border: none;
			gap: 6px;
		}
		.filters a {
			font-size: 0.875rem;
			background: var(--soft-teal);
			transition: none;
			padding: 7px 3px;
			min-height: 44px;
			color: var(--reading-ink);
			grid-column: span 3;
			border-radius: var(--action-radius);
			overflow-wrap: anywhere;
			min-width: 0;
		}
		.filters a:nth-child(n + 5) {
			grid-column: span 4;
		}
		.filters a[aria-current='page'] {
			color: var(--surface);
			background: var(--teal);
			box-shadow: none;
		}
		.results-bar {
			margin-top: 10px;
			gap: 4px;
		}
		.articles.compact {
			grid-template-columns: minmax(0, 1fr);
		}
		.view-toggle button {
			gap: 5px;
			padding-inline: 8px;
		}
		.filter-result {
			font-size: 0.875rem;
		}
	}
	@media (max-width: 660px) {
		.articles {
			grid-template-columns: minmax(0, 1fr);
			gap: 30px;
		}
	}
</style>
