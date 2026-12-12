<script lang="ts">
	import DriveRoad from './DriveRoad.svelte';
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
	import type { Article } from '$lib/content/articles';
	import MoonOrbitPanel from './MoonOrbitPanel.svelte';
	import Diagram from './Diagram.svelte';
	import MotionThumbnail from './MotionThumbnail.svelte';
	import AtomicSpaceThumbnail from './AtomicSpaceThumbnail.svelte';
	import StarlightThumbnail from './StarlightThumbnail.svelte';
	import SkyColorThumbnail from './SkyColorThumbnail.svelte';
	let { article, headingLevel = 3 }: { article: Article; headingLevel?: 2 | 3 } = $props();
</script>

<article class="article-card">
	<a
		href={`/articles/${article.slug}/`}
		aria-labelledby={`article-title-${article.slug}`}
		aria-describedby={`article-intro-${article.slug}`}
		><div class="article-art">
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
		<div class="article-meta">{article.category}</div>
		<svelte:element
			this={headingLevel === 2 ? 'h2' : 'h3'}
			class="article-title"
			id={`article-title-${article.slug}`}>{article.title}</svelte:element
		>
		<p id={`article-intro-${article.slug}`}>{article.intro}</p>
	</a>
</article>

<style>
	.instrument-thumbnail {
		background: #102e36;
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
		border-top: 1px solid #afc5c3;
		padding-top: 16px;
	}
	.article-card a {
		display: block;
		text-decoration: none;
	}
	.article-art {
		height: 180px;
		background: var(--soft-teal);
		margin-bottom: 23px;
		border-radius: 7px;
	}
	.article-art img,
	.article-art :global(svg) {
		width: 100%;
		height: 100%;
		display: block;
	}
	.article-meta {
		font-size: 11px;
		color: var(--teal);
		display: flex;
		justify-content: space-between;
	}
	.article-title {
		font-size: 23px;
		line-height: 1.5;
		margin: 14px 0 11px;
	}
	p {
		font-size: 16px;
		line-height: 1.85;
		color: var(--muted);
		margin: 0;
	}
	a:focus-visible .article-title {
		color: var(--teal);
		text-decoration: underline;
		text-underline-offset: 5px;
	}
	@media (hover: hover) and (pointer: fine) {
		a:hover .article-title {
			color: var(--teal);
			text-decoration: underline;
			text-underline-offset: 5px;
		}
	}
	@media (max-width: 600px) {
		.article-art {
			height: 160px;
		}
		.article-title {
			font-size: 22px;
		}
	}
</style>
