<script lang="ts">
	import DriveRoad from './DriveRoad.svelte';
	import TopicSymbol from './TopicSymbol.svelte';
	import SoundAir from './SoundAir.svelte';
	import CoasterRail from './CoasterRail.svelte';
	import RainShape from './RainShape.svelte';
	import MoonRoad from './MoonRoad.svelte';
	import SirenScene from './SirenScene.svelte';
	import BellMediumPanel from './BellMediumPanel.svelte';
	import StrawDiagram from './StrawDiagram.svelte';
	import TrainJumpScene from './TrainJumpScene.svelte';
	import JumpScene from './JumpScene.svelte';
	import { jumpTrajectories } from '$lib/data/gravity-jump';
	import IceCupDrawing from './IceCupDrawing.svelte';
	import WinterDaysThumbnail from './WinterDaysThumbnail.svelte';
	import FloatingThumbnail from './FloatingThumbnail.svelte';
	import { readingGuides } from '$lib/content/reading-guides';
	import type { Article } from '$lib/content/articles';
	import MoonOrbitPanel from './MoonOrbitPanel.svelte';
	import Diagram from './Diagram.svelte';
	import MotionThumbnail from './MotionThumbnail.svelte';
	import AtomicSpaceThumbnail from './AtomicSpaceThumbnail.svelte';
	import StarlightThumbnail from './StarlightThumbnail.svelte';
	import SkyColorThumbnail from './SkyColorThumbnail.svelte';
	let {
		article,
		headingLevel = 3,
		compact = false
	}: { article: Article; headingLevel?: 2 | 3; compact?: boolean } = $props();
</script>

<article class="article-card linked-card" class:compact>
	{#if !compact}
		<div class="article-art" data-diagram={article.diagram}>
			{#if article.diagram === 'motion-graphs'}<div class="instrument-thumbnail">
					<DriveRoad thumbnail />
				</div>
			{:else if article.diagram === 'loudness'}<div class="instrument-thumbnail">
					<SoundAir thumbnail />
				</div>
			{:else if article.diagram === 'coaster'}<div class="instrument-thumbnail">
					<CoasterRail />
				</div>
			{:else if article.diagram === 'raindrop'}<div class="instrument-thumbnail">
					<RainShape diameter={4.5} />
				</div>
			{:else if article.diagram === 'moon-drive'}<div class="instrument-thumbnail">
					<MoonRoad fraction={0.5} />
				</div>
			{:else if article.diagram === 'siren'}<div class="instrument-thumbnail">
					<SirenScene speed={120} elapsed={2.45} />
				</div>
			{:else if article.diagram === 'space-sound'}<div class="instrument-thumbnail">
					<BellMediumPanel air time={1.6} started detected={false} />
				</div>
			{:else if article.diagram === 'drinking-straw'}<div class="instrument-thumbnail">
					<StrawDiagram heightCm={10} compact />
				</div>
			{:else if article.diagram === 'ball-orbit'}<img
					src="/ball-orbit.svg"
					width="440"
					height="294"
					alt="같은 출발점에서 지구 둘레로 이어지는 원과 타원, 땅에 닿는 짧은 길"
				/>
			{:else if article.diagram === 'train-jump'}<TrainJumpScene />
			{:else if article.diagram === 'submarine'}<img
					src="/submarine-cutaway.svg"
					alt="잠수함의 마른 방과 양쪽 물탱크 단면"
					width="440"
					height="180"
				/>
			{:else if article.diagram === 'gravity-jump'}<div class="jump-thumbnail">
					<JumpScene paths={jumpTrajectories(30)} time={1.2} compact />
				</div>
			{:else if article.diagram === 'melting-ice'}<div class="ice-thumbnail">
					<IceCupDrawing thumbnail />
				</div>
			{:else if article.diagram === 'thunder'}<img
					src="/thunder-distance.svg"
					alt="번개가 친 곳에서 관찰 지점으로 퍼지는 소리"
					width="440"
					height="200"
				/>{:else if article.diagram === 'winter-days'}<WinterDaysThumbnail
				/>{:else if article.diagram === 'floating'}<FloatingThumbnail
				/>{:else if article.diagram === 'moon-face'}<MoonOrbitPanel
					turn={0.42}
				/>{:else if article.diagram === 'sky-colors'}<SkyColorThumbnail
				/>{:else if article.diagram === 'starlight'}<StarlightThumbnail
				/>{:else if article.diagram === 'atomic-space'}<AtomicSpaceThumbnail
				/>{:else if article.diagram === 'motion'}<MotionThumbnail
				/>{:else if article.diagram === 'atom'}<Diagram kind="atom" />{:else}<svg
					viewBox="0 0 440 200"
					role="img"
					aria-label="지구와 달의 거리 비교를 위한 상징적 도식. 실제 크기 비례가 아님."
					><path
						d="M85 100H355M85 148v15h270v-15"
						stroke="#89A6A6"
						fill="none"
						stroke-dasharray="4 5"
					/><circle cx="85" cy="100" r="40" fill="#397987" /><circle
						cx="355"
						cy="100"
						r="11"
						fill="#C29D72"
					/><text
						x="220"
						y="90"
						text-anchor="middle"
						fill="#315E66"
						font-size="16"
						font-family="monospace">384,400 km</text
					><text x="220" y="190" text-anchor="middle" fill="#586B74" font-size="11"
						>상징적 도식 · 실제 비례 아님</text
					></svg
				>{/if}
		</div>
	{/if}
	<div class="article-meta"><TopicSymbol topic={article.categoryId} />{article.category}</div>
	<svg
		class="arrow"
		aria-hidden="true"
		width="20"
		height="20"
		viewBox="0 0 20 20"
		fill="none"
		stroke="currentColor"
		stroke-width="1.65"
		stroke-linecap="round"
		stroke-linejoin="round"><path d="M4 16 16 4M5 4h11v11" /></svg
	>
	<svelte:element
		this={headingLevel === 2 ? 'h2' : 'h3'}
		class="article-title"
		id={`article-title-${article.slug}`}
	>
		<a href={`/articles/${article.slug}/`} aria-describedby={`article-intro-${article.slug}`}
			>{article.title}</a
		>
	</svelte:element>
	<p class:sr-only={compact} id={`article-intro-${article.slug}`}>
		{readingGuides[article.diagram].cue}
	</p>
</article>

<style>
	.article-art[data-diagram='ball-orbit'] {
		background: #102c36;
	}
	.article-art[data-diagram='thunder'],
	.article-art[data-diagram='floating'] {
		background: #102e37;
	}
	.article-art:is([data-diagram='raindrop'], [data-diagram='moon-drive']) .instrument-thumbnail {
		background: #15373f;
	}
	.instrument-thumbnail {
		background: var(--instrument);
		height: 100%;
		border-radius: inherit;
	}
	.jump-thumbnail {
		background: #102d35;
		border-radius: inherit;
		height: 100%;
		display: grid;
		align-content: center;
		padding: 6px 14px;
	}
	.jump-thumbnail > :global(.scene) {
		width: 100%;
	}
	.ice-thumbnail {
		background: #102d35;
		height: 100%;
		padding: 8px;
		border-radius: inherit;
	}
	.article-card {
		min-width: 0;
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: start;
		align-content: start;
		column-gap: 12px;
		container-type: inline-size;
	}
	.article-art {
		grid-column: 1 / -1;
		height: clamp(150px, 49cqw, 218px);
		margin-bottom: 16px;
		background: var(--soft-teal);
		border-radius: var(--figure-radius);
		overflow: hidden;
	}
	.article-art img,
	.article-art :global(svg) {
		width: 100%;
		height: 100%;
		display: block;
		object-fit: contain;
	}
	.article-meta {
		display: flex;
		align-items: center;
		gap: 7px;
		color: var(--teal);
		font-size: 0.875rem;
		font-weight: 680;
		line-height: 1.5;
	}
	.arrow {
		color: var(--teal);
		align-self: center;
	}
	.compact {
		grid-template-columns: auto minmax(0, 1fr) auto;
		padding-block: 16px;
		border-bottom: 1px solid var(--line);
		align-items: center;
	}
	.compact .article-meta {
		grid-column: 1 / 3;
	}
	.compact .arrow {
		grid-column: 3;
		grid-row: 1 / 3;
	}
	.compact .article-title {
		font-size: 1.0625rem;
		grid-column: 1 / 3;
		margin: 5px 0 0;
		font-weight: 680;
		text-wrap: pretty;
		line-height: 1.55;
	}
	@container (min-width: 32rem) {
		.compact .article-meta {
			grid-area: 1 / 1;
			width: 6.75rem;
		}
		.compact .article-title {
			grid-area: 1 / 2;
			font-size: 1.125rem;
			margin: 0;
		}
		.compact .arrow {
			grid-row: 1;
		}
	}
	.article-card:focus-within .arrow {
		color: var(--ink);
	}
	.article-title {
		grid-column: 1/-1;
		font-size: clamp(1.25rem, 6.1cqw, 1.5rem);
		font-weight: 750;
		line-height: 1.4;
		margin: 8px 0 0;
	}
	p:not(.sr-only) {
		grid-column: 1/-1;
		font-size: 1rem;
		line-height: 1.65;
		margin: 9px 0 0;
		text-wrap: pretty;
	}
	.article-title a:focus-visible {
		color: var(--teal);
		text-decoration: underline;
	}
	@media (hover: hover) and (pointer: fine) {
		.article-title a:hover {
			color: var(--teal);
			text-decoration: underline;
		}
	}
	@media (prefers-reduced-motion: no-preference) and (hover: hover) {
		.arrow {
			transition: transform var(--motion-fast);
		}
		.article-card:hover .arrow {
			transform: translate(2px, -2px);
		}
	}
	@container (max-width: 325px) {
		.article-art {
			margin-bottom: 12px;
		}
		p:not(.sr-only) {
			font-size: 0.9375rem;
		}
	}
</style>
