<script lang="ts">
	import ScaleExplorer from '$lib/components/ScaleExplorer.svelte';
	import ScaleShortcut from '$lib/components/ScaleShortcut.svelte';
	import ScaleGlyph from '$lib/components/ScaleGlyph.svelte';
	import { scaleArt } from '$lib/data/scale-art';
	import { objects } from '$lib/data/science';
	import { MIN_EXPONENT, nearestObject, objectLength } from '$lib/utils/scales';
	import MoonDistance from '$lib/components/MoonDistance.svelte';
	import ArticleCard from '$lib/components/ArticleCard.svelte';
	import { articles } from '$lib/content/articles';
	import { page } from '$app/state';
	import { DEFAULT_EXPONENT, explorerUrl } from '$lib/utils/navigation-state';

	let exponent = $state(MIN_EXPONENT);
	let demo = $state<ScaleExplorer>();
	const shortcuts = [
		['atom', '원자'],
		['ball', '탁구공'],
		['whale', '대왕고래'],
		['earth', '지구'],
		['sun', '태양']
	];
	const selected = $derived(nearestObject(objects, exponent));
	let continuePath = $derived.by(() => {
		if (exponent === DEFAULT_EXPONENT) return '/scale/';
		const url = explorerUrl(new URL('/scale/', page.url), exponent);
		return url.pathname + url.search;
	});
	const topics = [
		{
			question: 'DNA는 얼마나 가늘까?',
			description: 'DNA에서 출발해 적혈구와 머리카락까지 눈금을 옮겨 보세요.',
			id: 'dna'
		},
		{
			question: '탁구공에서 고래까지, 얼마나 커질까?',
			description: '탁구공의 지름과 대왕고래의 몸길이를 같은 자로 재 봐요.',
			id: 'ball'
		},
		{
			question: '지구는 태양보다 얼마나 작을까?',
			description: '지구에서 태양까지 눈금을 옮기면 지구는 얼마나 작게 보일까요?',
			id: 'earth'
		}
	].map((topic) => ({ ...topic, object: objects.find((object) => object.id === topic.id)! }));
</script>

<svelte:head
	><title>A2O — Atom to Orbit | 눈금으로 이해하는 세상의 크기</title><meta
		name="description"
		content="원자에서 궤도까지. 정확한 로그 눈금과 출처가 있는 시각적 비교로 세상의 크기를 이해하는 독립 과학 아카이브."
	/><meta property="og:title" content="A2O — 모든 크기에는 이야기가 있다." /><meta
		property="og:description"
		content="원자에서 궤도까지, 눈금으로 이해하는 세상의 크기."
	/></svelte:head
>
<section class="hero wrap">
	<div class="hero-copy">
		<h1>모든 크기에는<br /><span>이야기가 있다.</span></h1>
		<p>
			원자부터 태양까지, 얼마나 커질까요?<br /><span class="interactive"
				>그림을 고르거나 눈금을 움직여 보세요.</span
			><noscript>크기 탐험에서 다른 물체와 비교해 보세요.</noscript>
		</p>
		<div class="shortcuts interactive" role="group" aria-label="비교할 크기 바로 고르기">
			{#each shortcuts as [id, label] (id)}
				<button
					type="button"
					class="pressable"
					aria-pressed={selected.id === id}
					aria-controls="home-range"
					disabled={!demo}
					onclick={() => demo?.select(id)}
				>
					<ScaleShortcut {id} />
					<span>{label}</span>
				</button>
			{/each}
		</div>
		<div class="hero-actions">
			<a href={continuePath} class="primary">크기 탐험하기 <span aria-hidden="true">↗</span></a><a
				href="/orbit/"
				class="text-link">궤도 탐험하기 ↗</a
			><a href="/articles/" class="text-link">과학 이야기 읽기 →</a>
		</div>
	</div>
	<ScaleExplorer compact autoplay bind:exponent bind:this={demo} />
</section>
<section class="wrap topics-section" aria-labelledby="explore-start-title">
	<div class="section-heading">
		<div>
			<h2 id="explore-start-title">어디에서 시작할까요?</h2>
		</div>
		<p class="interactive">그림을 고르면 그 크기에서 탐험을 시작해요.</p>
		<noscript><p>크기 탐험 아래의 표에서 세 가지 크기를 찾아보세요.</p></noscript>
	</div>
	<div class="topic-grid">
		{#each topics as topic (topic.id)}<article class="topic topic-main linked-card">
				<div class="topic-art" aria-hidden="true">
					<svg
						fill={scaleArt[topic.id].color}
						viewBox={`-20 -20 ${scaleArt[topic.id].width + 40} ${scaleArt[topic.id].height + 40}`}
						><ScaleGlyph id={topic.id} /></svg
					>
				</div>
				<div class="topic-copy">
					<h3 id={`topic-title-${topic.id}`}>
						<a
							href={`/scale/?object=${topic.id}`}
							aria-describedby={`topic-description-${topic.id} topic-range-${topic.id}`}
							>{topic.question}</a
						>
					</h3>
					<p id={`topic-description-${topic.id}`}>{topic.description}</p>
				</div>
				<small class="topic-range" id={`topic-range-${topic.id}`}
					><span
						>{topic.object.measurement}<strong
							>{topic.object.approximation === 'standard' ? '' : '약 '}{objectLength(
								topic.object
							)}</strong
						></span
					>
					<span aria-hidden="true">↗</span></small
				>
			</article>{/each}
	</div>
</section>
<section class="wrap featured">
	<div>
		<h2>지구에서 달까지,<br />얼마나 멀까?</h2>
		<p>지구를 농구공만큼 줄인다면 달은 어디에 놓아야 할까요? 두 팔을 쭉 벌린 거리면 충분할까요?</p>
		<a class="text-link" href="/articles/earth-moon/"
			>지구와 달의 거리 살펴보기 <span aria-hidden="true">↗</span></a
		>
	</div>
	<MoonDistance />
</section>
<section class="stories-band">
	<div class="wrap">
		<div class="section-heading">
			<div>
				<h2>어떤 실험을 해 볼까요?</h2>
			</div>
			<a href="/articles/" class="text-link">모든 이야기 보기 ↗</a>
		</div>
		<div class="article-grid">
			{#each articles.slice(0, 3) as article (article.slug)}<ArticleCard {article} />{/each}
		</div>
		<div class="story-index">
			{#each articles.slice(3) as article (article.slug)}
				<ArticleCard {article} compact />
			{/each}
		</div>
	</div>
</section>

<style>
	@media (scripting: none) {
		.interactive {
			display: none;
		}
	}
	.hero {
		display: grid;
		grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr);
		align-items: center;
		gap: clamp(32px, 4vw, 64px);
		padding-block: clamp(36px, 3.6vw, 56px) clamp(52px, 5vw, 80px);
	}
	.hero-copy {
		container-type: inline-size;
	}
	.hero h1 {
		font-size: clamp(2.1rem, min(13.8cqw, 5.35vw), 4.75rem);
		line-height: 1.18;
		font-weight: 800;
		margin: 0;
	}
	.hero h1 span {
		color: var(--teal);
	}
	.hero-copy > p {
		max-width: 27em;
		font-size: clamp(1.0625rem, 1.35vw, 1.25rem);
		margin: 26px 0 0;
		line-height: 1.75;
		color: var(--reading-ink);
		text-wrap: pretty;
	}
	.shortcuts {
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		gap: 4px;
		max-width: 30rem;
		margin: 26px 0 0;
	}
	.shortcuts button {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: start;
		border: none;
		padding: 12px 0;
		gap: 7px;
		background: transparent;
		border-radius: var(--action-radius);
		color: var(--reading-ink);
		font-weight: 650;
		font-size: clamp(0.875rem, 3.2cqw, 1rem);
		cursor: pointer;
	}
	.shortcuts button span {
		line-height: 1.5;
	}
	.shortcuts button[aria-pressed='true'] {
		color: var(--teal);
		background: var(--soft-teal);
		font-weight: 780;
	}
	.shortcuts button[aria-pressed='true']::after {
		content: '';
		position: absolute;
		bottom: 0;
		width: 1.5rem;
		height: 3px;
		border-radius: 2px;
		background: currentColor;
	}
	.shortcuts button:focus-visible {
		outline-offset: 1px;
	}
	@media (hover: hover) and (pointer: fine) {
		.shortcuts button:hover {
			background: var(--soft-teal);
			color: var(--teal);
		}
		@media (prefers-reduced-motion: no-preference) {
			.shortcuts :global(svg) {
				transition: transform var(--motion-fast);
			}
			.shortcuts button:hover :global(svg) {
				transform: translateY(-3px);
			}
		}
	}
	@container (max-width: 385px) {
		.shortcuts {
			gap: 2px;
			margin-top: 12px;
		}
		.shortcuts button {
			font-size: 0.8125rem;
			padding: 7px 0 9px;
			gap: 4px;
		}
	}
	@container (max-width: 18em) {
		.shortcuts button span {
			overflow-wrap: anywhere;
		}
	}
	@media (scripting: none) {
		.shortcuts.interactive {
			display: none;
		}
	}
	.hero-actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px clamp(18px, 2vw, 30px);
		margin-top: 30px;
	}
	.hero-actions a {
		font-size: 0.975rem;
		font-weight: 700;
		display: inline-flex;
		align-items: center;
		word-break: keep-all;
		overflow-wrap: anywhere;
	}
	.hero-actions .text-link {
		border: 0;
	}
	@media (hover: hover) {
		.hero-actions .text-link:hover {
			text-decoration: underline;
		}
	}
	@container (max-width: 465px) {
		.hero-actions {
			gap: 4px 22px;
		}
		.hero-actions .primary {
			flex-basis: 100%;
			justify-content: space-between;
		}
	}
	.topics-section {
		padding-top: 52px;
		border-top: 1px solid var(--line);
	}
	.topics-section .section-heading {
		display: block;
	}
	.topics-section .section-heading h2 {
		margin-top: 0;
	}
	.topics-section .section-heading p {
		max-width: 620px;
		margin-top: 18px;
	}
	.topic-grid {
		display: grid;
		border-top: 1px solid var(--line);
	}
	.topic {
		border-bottom: 1px solid var(--line);
		min-width: 0;
	}
	.topic-main {
		display: grid;
		grid-template-columns: 180px minmax(0, 1fr) 190px;
		align-items: center;
		gap: 36px;
		padding-block: 24px;
	}
	.topic-art {
		height: 120px;
	}
	.topic-art svg {
		width: 100%;
		height: 100%;
		display: block;
	}
	.topic-range strong {
		display: block;
		margin-top: 7px;
		font: 500 18px var(--font-mono);
	}
	.topic-range {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		font: 12px/1.6 var(--font-mono);
		color: var(--teal);
	}
	.topic-range > span:last-child {
		font-size: 22px;
	}
	.topic h3 {
		font-size: 24px;
		margin: 0 0 10px;
	}
	.topic p {
		font-size: 16px;
		line-height: 1.8;
		margin: 0;
	}
	.topic a:focus-visible {
		text-decoration: underline;
		text-underline-offset: 5px;
	}
	@media (hover: hover) and (pointer: fine) {
		.topic a:hover {
			text-decoration: underline;
			text-underline-offset: 5px;
		}
	}
	.featured {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
		gap: 80px;
		align-items: center;
		padding-block: 112px;
	}
	.featured h2 {
		font-size: clamp(32px, 3.3vw, 48px);
		line-height: 1.35;
		margin: 17px 0 22px;
	}
	.featured p {
		font-size: 16px;
	}
	.stories-band {
		padding-block: 81px 90px;
		background: #f0f3ef;
		border-block: 1px solid #dce5df;
	}
	.article-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: clamp(20px, 2.2vw, 34px);
	}
	.story-index {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		column-gap: clamp(28px, 5vw, 74px);
		margin-top: 50px;
	}
	@media (max-width: 1100px) {
		.hero {
			gap: 28px;
		}
		.hero-copy > p {
			margin-top: 18px;
		}
		.shortcuts {
			margin-top: 16px;
		}
		.hero-actions {
			margin-top: 22px;
		}
		.featured {
			gap: 38px;
		}
		.topic-main {
			grid-template-columns: 140px minmax(0, 1fr) 160px;
			gap: 24px;
		}
	}
	@media (max-width: 767px) {
		.hero {
			grid-template-columns: minmax(0, 1fr);
			padding-block: 24px 44px;
			gap: 18px;
		}
		.hero h1 {
			font-size: clamp(2.125rem, 10.5vw, 3.25rem);
		}
		.hero-copy > p {
			font-size: 1rem;
			margin-top: 14px;
			max-width: 31rem;
			line-height: 1.7;
		}
		.hero-actions {
			margin-top: 14px;
			gap: 4px 10px;
			justify-content: space-between;
		}
		.hero-actions a {
			font-size: 0.875rem;
		}
		.hero-actions .primary {
			padding: 12px;
			min-height: 46px;
			gap: 7px;
			flex-basis: auto;
		}
		@container (min-width: 351px) {
			.hero-actions {
				max-width: 400px;
			}
		}
		@container (max-width: 348px) {
			.hero-actions .primary {
				flex-basis: 100%;
			}
			.hero-actions {
				justify-content: space-between;
			}
		}
		@container (max-width: 348px) {
			.hero-copy > p {
				font-size: 0.9375rem;
			}
			.hero-actions {
				margin-top: 10px;
			}
		}
		.topics-section {
			padding-top: 36px;
		}
		.topic-main {
			grid-template-columns: 88px minmax(0, 1fr);
			gap: 12px 18px;
			padding-block: 24px;
		}
		.topic-art {
			grid-row: span 2;
			height: 100px;
		}
		.topic p {
			font-size: 14px;
		}
		.topic h3 {
			font-size: 22px;
		}
		.topic-range {
			grid-column: 2;
			font-size: 11px;
		}
		.featured {
			grid-template-columns: minmax(0, 1fr);
			padding-block: 74px;
			gap: 28px;
		}
		.featured h2 {
			font-size: 35px;
		}
		.story-index {
			grid-template-columns: 1fr;
			margin-top: 28px;
		}
		.stories-band {
			padding-block: 54px;
		}
		.article-grid {
			grid-template-columns: minmax(0, 1fr);
			gap: 28px;
		}
	}
</style>
