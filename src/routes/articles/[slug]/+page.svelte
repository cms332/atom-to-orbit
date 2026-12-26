<script lang="ts">
	import MotionGraphLab from '$lib/components/MotionGraphLab.svelte';
	import SoundLab from '$lib/components/SoundLab.svelte';
	import CoasterLab from '$lib/components/CoasterLab.svelte';
	import SpaceSoundLab from '$lib/components/SpaceSoundLab.svelte';
	import ArticleQuiz from '$lib/components/ArticleQuiz.svelte';
	import RaindropLab from '$lib/components/RaindropLab.svelte';
	import RainBreakup from '$lib/components/RainBreakup.svelte';
	import FaucetDrops from '$lib/components/FaucetDrops.svelte';
	import { rainQuestions } from '$lib/content/raindrop-article';
	import MoonDriveLab from '$lib/components/MoonDriveLab.svelte';
	import { moonDriveQuestions } from '$lib/content/moon-drive-article';
	import { presetSpeeds, roadKm } from '$lib/data/moon-drive';
	import SirenLab from '$lib/components/SirenLab.svelte';
	import { sirenQuestions } from '$lib/content/siren-article';
	import { spaceSoundQuestions } from '$lib/content/space-sound-article';
	import StrawPressureLab from '$lib/components/StrawPressureLab.svelte';
	import StrawQuiz from '$lib/components/StrawQuiz.svelte';
	import BallOrbitLab from '$lib/components/BallOrbitLab.svelte';
	import TrainJumpLab from '$lib/components/TrainJumpLab.svelte';
	import SubmarineLab from '$lib/components/SubmarineLab.svelte';
	import GravityJump from '$lib/components/GravityJump.svelte';
	import IceMeltCup from '$lib/components/IceMeltCup.svelte';
	import IceVolumeBar from '$lib/components/IceVolumeBar.svelte';
	import { IceExperiment } from '$lib/components/ice-experiment.svelte';
	import ThunderTravel from '$lib/components/ThunderTravel.svelte';
	import ThunderSpeeds from '$lib/components/ThunderSpeeds.svelte';
	import ThunderWaits from '$lib/components/ThunderWaits.svelte';
	import SeasonTilt from '$lib/components/SeasonTilt.svelte';
	import DaylightComparison from '$lib/components/DaylightComparison.svelte';
	import FallingRooms from '$lib/components/FallingRooms.svelte';
	import StationOrbit from '$lib/components/StationOrbit.svelte';
	import MoonRotationExplorer from '$lib/components/MoonRotationExplorer.svelte';
	import MoonLighting from '$lib/components/MoonLighting.svelte';
	import MoonQuiz from '$lib/components/MoonQuiz.svelte';
	import PageMeta from '$lib/components/PageMeta.svelte';
	import MoonDistance from '$lib/components/MoonDistance.svelte';
	import MotionSpeeds from '$lib/components/MotionSpeeds.svelte';
	import TrainInertia from '$lib/components/TrainInertia.svelte';
	import MotionFrames from '$lib/components/MotionFrames.svelte';
	import AtomicSpaceScale from '$lib/components/AtomicSpaceScale.svelte';
	import AtomicProbability from '$lib/components/AtomicProbability.svelte';
	import ArticleDisclosure from '$lib/components/ArticleDisclosure.svelte';
	import AtomicReference from '$lib/components/AtomicReference.svelte';
	import AtomBallMoon from '$lib/components/AtomBallMoon.svelte';
	import LogScaleSteps from '$lib/components/LogScaleSteps.svelte';
	import EarthMoonBalls from '$lib/components/EarthMoonBalls.svelte';
	import LightTravelExplorer from '$lib/components/LightTravelExplorer.svelte';
	import StarlightQuiz from '$lib/components/StarlightQuiz.svelte';
	import SkyColorExplorer from '$lib/components/SkyColorExplorer.svelte';
	import SkyComparison from '$lib/components/SkyComparison.svelte';
	import SkyQuiz from '$lib/components/SkyQuiz.svelte';
	import { sourceById } from '$lib/data/science';
	import { articleImage } from '$lib/content/article-images';
	import { nextStories } from '$lib/content/articles';
	import { readingGuides } from '$lib/content/reading-guides';
	import ExperimentSketch from '$lib/components/ExperimentSketch.svelte';
	import TopicSymbol from '$lib/components/TopicSymbol.svelte';
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
	let article = $derived(data.article);
	const activity = $derived(readingGuides[article.diagram].activity);
	let currentSection = $state('');
	function followSections(node: HTMLElement) {
		const sections = [...node.querySelectorAll<HTMLElement>('.chapter')];
		currentSection = '';
		if (!('IntersectionObserver' in window)) return;
		let observer: IntersectionObserver | undefined;
		// A narrow horizontal strip stays inside even a very tall experiment.
		// IntersectionObserver percentage margins are relative to the viewport width.
		function observe() {
			observer?.disconnect();
			const line = Math.min(160, Math.round(window.innerHeight * 0.23));
			const bottom = Math.max(0, window.innerHeight - line - 1);
			const visible = new Set<Element>();
			observer = new IntersectionObserver(
				(entries) => {
					for (const entry of entries) {
						if (entry.isIntersecting) visible.add(entry.target);
						else visible.delete(entry.target);
					}
					currentSection = [...visible].at(-1)?.querySelector('h2')?.id ?? '';
				},
				{ rootMargin: `-${line}px 0px -${bottom}px 0px` }
			);
			for (const section of sections) observer.observe(section);
		}
		observe();
		window.addEventListener('resize', observe);
		return {
			destroy() {
				window.removeEventListener('resize', observe);
				observer?.disconnect();
			}
		};
	}
	const articleUrl = $derived(`https://a2o.kr/articles/${article.slug}/`);
	let noonOffset = $state(0);
	const iceExperiment = $derived(
		article.diagram === 'melting-ice' ? new IceExperiment() : undefined
	);
	function revealSourceReferences(node: HTMLElement) {
		const revealHash = (hash: string) => {
			if (!hash.startsWith('#source-')) return;
			const target = document.getElementById(hash.slice(1));
			if (!target || !node.contains(target)) return;
			for (
				let parent = target.parentElement;
				parent && parent !== node;
				parent = parent.parentElement
			) {
				if (parent instanceof HTMLDetailsElement) parent.open = true;
			}
		};
		const click = (event: MouseEvent) => {
			if (
				event.defaultPrevented ||
				event.button !== 0 ||
				event.ctrlKey ||
				event.metaKey ||
				event.shiftKey ||
				event.altKey
			)
				return;
			const link =
				event.target instanceof Element
					? event.target.closest<HTMLAnchorElement>('a[href^="#source-"]')
					: null;
			if (link) revealHash(link.hash);
		};
		const hashChange = () => revealHash(window.location.hash);
		queueMicrotask(hashChange);
		node.addEventListener('click', click);
		window.addEventListener('hashchange', hashChange);
		return {
			destroy() {
				node.removeEventListener('click', click);
				window.removeEventListener('hashchange', hashChange);
			}
		};
	}
	const structuredData = $derived(
		JSON.stringify({
			'@context': 'https://schema.org',
			'@type': 'Article',
			url: articleUrl,
			headline: article.title,
			description: article.intro,
			image: articleImage(article.slug),
			datePublished: article.date,
			dateModified: article.updated,
			inLanguage: 'ko-KR',
			articleSection: article.category,
			mainEntityOfPage: articleUrl,
			isPartOf: { '@type': 'CollectionPage', name: '과학 이야기', url: 'https://a2o.kr/articles/' },
			author: { '@type': 'Organization', name: 'A2O', url: 'https://a2o.kr/' },
			publisher: { '@type': 'Organization', name: 'A2O — Atom to Orbit', url: 'https://a2o.kr/' }
		}).replace(/</g, '\\u003c')
	);
	const schemaMarkup = $derived(
		['<script type="application/ld+json">', structuredData, '</scr', 'ipt>'].join('')
	);
</script>

<PageMeta title={article.title} description={article.intro} />
<svelte:head>
	{#if article.date}<meta property="article:published_time" content={article.date} />{/if}
	{#if article.updated}<meta property="article:modified_time" content={article.updated} />{/if}
	<!-- Only typed editorial metadata is serialized; all less-than characters are JSON-escaped. -->
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html schemaMarkup}
</svelte:head>
{#key article.slug}
	<article class="wrap page-content" use:revealSourceReferences use:followSections>
		<header
			class="article-header reading"
			class:experiment-first={['coaster', 'loudness', 'motion-graphs'].includes(article.diagram)}
		>
			<a class="text-link" href="/articles/"
				><svg
					width="18"
					height="18"
					viewBox="0 0 18 18"
					stroke="currentColor"
					fill="none"
					stroke-width="1.6"
					stroke-linecap="round"
					stroke-linejoin="round"
					aria-hidden="true"><path d="M8 3 2 9l6 6M2 9h14" /></svg
				>과학 이야기</a
			>
			<span class="separator" aria-hidden="true">/</span>
			<a class="article-category" href={`/articles/?topic=${article.categoryId}`}
				><TopicSymbol topic={article.categoryId} />{article.category}</a
			>
			<h1>{article.title}</h1>
			<p class="intro">{article.intro}</p>
			{#if activity}
				<a class="try-link" href="#try-it">
					<span class="experiment-art"><ExperimentSketch diagram={article.diagram} /></span>
					<span>{activity.label}</span>
					<svg
						class="jump-arrow"
						width="24"
						height="24"
						viewBox="0 0 24 24"
						stroke="currentColor"
						fill="none"
						stroke-width="1.8"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"><path d="M12 4v15m-6-6 6 6 6-6" /></svg
					>
				</a>
			{/if}
		</header>
		<div class="reading article-body">
			{#each article.opening ?? [] as paragraph (paragraph)}<p>{paragraph}</p>{/each}
			{#if article.diagram === 'motion-graphs'}
				<MotionGraphLab prompt={article.takeaway} />
			{:else if article.diagram === 'loudness'}
				<SoundLab prompt={article.takeaway} />
			{:else if article.diagram === 'coaster'}
				<CoasterLab prompt={article.takeaway} />
			{:else}
				<p class="lead">{article.takeaway}</p>
			{/if}
			{#if iceExperiment}<IceMeltCup experiment={iceExperiment} />{/if}
			{#if article.diagram === 'motion'}<MotionSpeeds sourceIds={article.sourceIds} />{/if}
			<div class="contents-rail">
				<nav class="article-nav" aria-label="이 글의 순서">
					<span class="contents-label">이 글의 순서</span>
					<ol>
						{#each article.sections as section, i (section.title)}<li>
								<a
									href={`#question-${i + 1}`}
									aria-current={currentSection === `question-${i + 1}` ? 'location' : undefined}
									><span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span
									>{section.title}</a
								>
							</li>{/each}
					</ol>
				</nav>
			</div>
			{#each article.sections as section, i (section.title)}<section class="chapter">
					<h2 id={`question-${i + 1}`}>{section.title}</h2>
					<p>{section.text}</p>
					{#each section.paragraphs ?? [] as paragraph (paragraph)}<p>{paragraph}</p>{/each}
					{#if section.keyPoint}<p class="key-point">{section.keyPoint}</p>{/if}
					{#if section.visual === 'drive-times'}
						<table class="drive-times" aria-label="같은 길을 달리는 시간 비교">
							<thead
								><tr
									><th scope="col">자동차의 빠르기</th><th scope="col">도착까지 걸리는 시간</th></tr
								></thead
							><tbody>
								{#each presetSpeeds as speed (speed)}<tr
										><th scope="row">시속 {speed}km</th><td
											>약 {Math.round(roadKm / speed / 24)}일</td
										></tr
									>{/each}
							</tbody>
						</table>
					{/if}
					{#if section.visual === 'thunder-speeds'}<ThunderSpeeds />{/if}
					{#if section.visual === 'thunder-waits'}<ThunderWaits />{/if}
					{#if section.aside}<aside>
							<h3>{section.aside.title}</h3>
							{#each section.aside.paragraphs as paragraph (paragraph)}<p>{paragraph}</p>{/each}
						</aside>{/if}
					{#if section.details}<ArticleDisclosure label={section.details.title}>
							{#each section.details.paragraphs as paragraph (paragraph)}<p>{paragraph}</p>{/each}
						</ArticleDisclosure>{/if}
					{#if (section.sourceIds?.length ?? 0) > 0 && ['starlight', 'sky-colors', 'floating', 'winter-days', 'thunder', 'melting-ice', 'gravity-jump', 'submarine', 'train-jump', 'ball-orbit', 'drinking-straw', 'space-sound', 'siren', 'moon-drive', 'raindrop', 'coaster', 'loudness', 'motion-graphs'].includes(article.diagram)}<div
							class="section-references"
							role="group"
							aria-label="이 내용의 근거"
						>
							{#each section.sourceIds ?? [] as id (id)}<a
									href={`#source-${id}`}
									aria-label={`출처 ${article.sourceIds.indexOf(id) + 1}: ${sourceById(id).label}`}
									>[{article.sourceIds.indexOf(id) + 1}]</a
								>{/each}
						</div>{/if}
					{#if section.visual && !['drive-times', 'thunder-speeds', 'thunder-waits'].includes(section.visual)}
						{@const target = activity?.visual === section.visual}
						<div class="figure-slot" id={target ? 'try-it' : undefined} tabindex="-1">
							{#if section.visual === 'thunder-travel'}<ThunderTravel />{/if}
							{#if section.visual === 'straw-pressure'}<StrawPressureLab />{/if}
							{#if section.visual === 'bell-comparison'}<SpaceSoundLab />{/if}
							{#if section.visual === 'siren-pass'}<SirenLab />{/if}
							{#if section.visual === 'moon-road'}<MoonDriveLab />{/if}
							{#if section.visual === 'rain-shape'}<RaindropLab />{/if}
							{#if section.visual === 'rain-faucet'}<FaucetDrops />{/if}
							{#if section.visual === 'rain-breakup'}<RainBreakup />{/if}
							{#if section.visual === 'suit-radio'}<figure class="radio-diagram">
									<img
										src="/suit-radio.svg"
										width="480"
										height="157"
										alt="마이크가 목소리를 받으면 두 우주복 사이를 전파 신호가 건너고, 이어폰이 다시 소리를 내요."
									/>
								</figure>{/if}
							{#if section.visual === 'gravity-jump'}<GravityJump />{/if}
							{#if section.visual === 'submarine-cutaway'}
								<figure class="submarine-cutaway">
									<img
										src="/submarine-cutaway.svg"
										alt="잠수함 단면. 물이 드나드는 양쪽 탱크 사이에는 벽으로 나눈 마른 방이 있어요."
										width="440"
										height="180"
									/>
									<figcaption>사람이 타는 잠수함의 안쪽을 보기 쉽게 그렸어요.</figcaption>
								</figure>
							{/if}
							{#if section.visual === 'submarine-lab'}<SubmarineLab />{/if}
							{#if section.visual === 'train-jump'}<TrainJumpLab />{/if}
							{#if section.visual === 'ball-orbit'}<BallOrbitLab />{/if}
							{#if article.diagram === 'gravity-jump' && section.sourceIds?.includes('jump-apollo')}<a
									class="text-link"
									href={sourceById('jump-apollo').url}>NASA 영상에서 존 영의 점프 보기 ↗</a
								>{/if}
							{#if section.visual === 'ice-volume' && iceExperiment}<IceVolumeBar
									experiment={iceExperiment}
								/>{/if}
							{#if section.visual === 'season-tilt'}<SeasonTilt bind:noonOffset />{/if}
							{#if section.visual === 'daylight-comparison'}<DaylightComparison
									bind:noonOffset
								/>{/if}
							{#if section.visual === 'falling-rooms'}<FallingRooms />{/if}
							{#if section.visual === 'station-orbit'}<StationOrbit />{/if}
							{#if section.visual === 'moon-rotation'}<MoonRotationExplorer />{/if}
							{#if section.visual === 'moon-lighting'}<MoonLighting />{/if}
							{#if section.visual === 'light-travel'}<LightTravelExplorer />{/if}
							{#if section.visual === 'sky-colors'}<SkyColorExplorer />{/if}
							{#if section.visual === 'sky-comparison'}<SkyComparison />{/if}
							{#if section.visual === 'inertia'}<TrainInertia
								/>{:else if section.visual === 'frames'}<MotionFrames
								/>{:else if section.visual === 'atomic-distance'}<AtomicSpaceScale
								/>{:else if section.visual === 'atomic-probability'}<AtomicProbability
								/>{:else if section.visual === 'atomic-reference'}<AtomicReference
								/>{:else if section.visual === 'atom-ball-moon'}<AtomBallMoon
								/>{:else if section.visual === 'log-steps'}<LogScaleSteps
								/>{:else if section.visual === 'earth-moon-distance'}<MoonDistance
									inArticle
								/>{:else if section.visual === 'earth-moon-balls'}<EarthMoonBalls />{/if}
						</div>
					{/if}
				</section>{/each}
			{#if article.closing}<section class="article-closing">
					<h2>{article.closing.title}</h2>
					{#each article.closing.paragraphs as paragraph (paragraph)}<p>{paragraph}</p>{/each}
					{#if article.closing.keyPoint}<p class="key-point">{article.closing.keyPoint}</p>{/if}
				</section>{/if}
			{#if article.diagram === 'moon-face'}<MoonQuiz />{/if}
			{#if article.diagram === 'drinking-straw'}<StrawQuiz />{/if}
			{#if article.diagram === 'raindrop'}<ArticleQuiz
					heading="이제 빗방울을 어떻게 그릴까요?"
					label="빗방울 이야기 확인 문제"
					questions={rainQuestions}
				/>{/if}
			{#if article.diagram === 'moon-drive'}<ArticleQuiz
					heading="여행이 끝났어요"
					label="달까지 자동차 여행 확인 문제"
					questions={moonDriveQuestions}
				/>{/if}
			{#if article.diagram === 'siren'}<ArticleQuiz
					heading="어떤 소리가 들릴까요?"
					label="사이렌 이야기 확인 문제"
					questions={sirenQuestions}
				/>{/if}
			{#if article.diagram === 'space-sound'}<ArticleQuiz
					heading="어디까지 들릴까요?"
					label="우주 소리 이야기 확인 문제"
					questions={spaceSoundQuestions}
				/>{/if}
			{#if article.diagram === 'starlight'}<StarlightQuiz />{/if}
			{#if article.diagram === 'sky-colors'}
				<p class="note">
					관찰할 때는 태양 자체를 보지 말고 주변 하늘과 구름을 살펴보세요. 해 질 무렵에도 태양을
					직접 바라보지 않습니다. <a
						href="#source-sky-safety"
						aria-label="[5] 태양 관찰 주의사항의 출처">[5]</a
					>
				</p>
				<ArticleDisclosure label="왜 보라색 하늘은 아닐까요?">
					<p>
						보랏빛은 파란빛보다 파장이 짧아 더 잘 흩어집니다. 하지만 하늘색은 산란만으로 정해지지
						않아요. 햇빛에 들어 있는 색의 양과 우리 눈이 색을 느끼는 방식도 함께 영향을 줍니다. 그
						결과 보통 파란색으로 보입니다. <a href="#source-sky-metoffice">설명의 근거 ↗</a>
					</p>
				</ArticleDisclosure>
				<SkyQuiz />
			{/if}
			{#if article.diagram === 'floating'}
				<ArticleDisclosure label="몸의 질량도 사라질까요?"
					><p>
						우주정거장에 갔다고 몸을 이루는 물질의 양이 사라지지는 않아요. 지구가 몸을 끌어당기는
						힘도 여전히 작용해요. 함께 자유낙하할 때 거의 사라지는 것은 바닥이 몸을 받쳐 주는
						힘이에요.
					</p></ArticleDisclosure
				>
				<ArticleDisclosure label="‘미세중력 환경’이란 무엇일까요?"
					><p>
						우주정거장처럼 물체가 거의 무게를 느끼지 않는 환경을 이렇게 불러요. 그 높이에서도 지구의
						중력은 강하게 작용해요. 실제 정거장에는 공기 흐름, 장비의 진동, 사람의 움직임도 있어
						물건이 언제나 제자리에 머물지는 않아요. <a href="#source-float-environment"
							>설명의 근거 ↗</a
						>
					</p></ArticleDisclosure
				>
			{/if}
			{#if article.diagram === 'winter-days'}
				<ArticleDisclosure label="태양에서 멀어져서 겨울이 되는 걸까요?">
					<p>계절이 바뀌는 주된 까닭은 지구의 자전축이 기울어져 있기 때문이에요.</p>
					<p>
						우리나라가 겨울일 때, 남반구에서는 여름을 보내요. 같은 지구에 있으면서도 서로 다른
						계절을 맞는 것이지요.
					</p>
					<p>
						지구와 태양 사이의 거리는 조금씩 달라지지만, 우리나라의 여름과 겨울을 만드는 주된 이유는
						이 기울기예요. <a href="#source-winter-seasons">설명의 근거 ↗</a>
					</p>
				</ArticleDisclosure>
				<ArticleDisclosure label="동지에 해가 가장 일찍 지나요?">
					<p>동지는 우리나라에서 낮이 가장 짧은 날이에요.</p>
					<p>
						하지만 해가 가장 일찍 지는 날과 꼭 같지는 않아요. 낮이 얼마나 긴지와, 시계로 몇 시에
						해가 지는지는 조금 다른 문제이기 때문이에요.
					</p>
					<p>
						그래서 ‘낮이 가장 짧은 날’과 ‘해가 가장 일찍 지는 날’은 구별해서 말해요. <a
							href="#source-winter-daylight">설명의 근거 ↗</a
						>
					</p>
				</ArticleDisclosure>
			{/if}
			<aside class="explorer-invitation">
				<h2>직접 탐험해 보세요.</h2>
				{#if article.diagram === 'motion-graphs'}
					<p>
						자동차로 달까지 간다면 얼마나 걸릴까요? 달리는 빠르기를 바꾸고 하루 동안 간 거리를
						비교해 보세요.
					</p>
					<a class="primary" href="/articles/how-long-to-drive-to-the-moon/"
						>달까지 자동차로 가 보기 ↗</a
					>
				{:else if article.diagram === 'loudness'}
					<p>
						구급차가 내 옆을 지나갈 때 사이렌의 음이 갑자기 낮아지는 것처럼 들려요. 운전석에서
						조절기를 바꾼 걸까요?
					</p>
					<a class="primary" href="/articles/why-sirens-change-pitch/"
						>지나가는 사이렌 들어 보기 ↗</a
					>
				{:else if article.diagram === 'coaster'}
					<p>
						이번에는 땅을 똑같은 빠르기로 박차고 뛰어 보세요. 지구와 달에서 올라가는 높이가
						같을까요?
					</p>
					<a class="primary" href="/articles/how-high-can-you-jump-on-the-moon/"
						>달에서 점프해 보기 ↗</a
					>
				{:else if article.diagram === 'raindrop'}
					<p>공기는 컵 속의 물도 밀어요. 빨대 위쪽의 공기를 바꾸면 물이 어디까지 올라올까요?</p>
					<a class="primary" href="/articles/how-do-drinking-straws-work/"
						>빨대 속 물 높이 바꿔 보기 ↗</a
					>
				{:else if article.diagram === 'moon-drive'}
					<p>이번에는 지구를 농구공만큼 줄여 보세요. 달은 얼마나 먼 곳에 놓아야 할까요?</p>
					<a class="primary" href="/articles/earth-moon/">지구와 달은 얼마나 떨어져 있을까? ↗</a>
					<p>
						달에 도착한 뒤의 이야기도 있어요. <a href="/articles/how-high-can-you-jump-on-the-moon/"
							>달에서는 얼마나 높이 점프할 수 있을까?</a
						>
					</p>
				{:else if article.diagram === 'siren'}
					<p>
						차와 귀 사이에 공기가 없다면 어떻게 될까요? 공기가 있는 곳과 진공에서 같은 종을 울려
						보세요.
					</p>
					<a class="primary" href="/articles/can-you-hear-sound-in-space/"
						>우주에서 종 울려 보기 ↗</a
					>
					<p>
						멀리서 오는 소리를 기다려 보는 <a href="/articles/why-thunder-comes-after-lightning/"
							>번개와 천둥 이야기</a
						>도 있어요.
					</p>
				{:else if article.diagram === 'space-sound'}
					<p>
						공기가 있는 지구에서는 빛과 소리가 어떻게 도착할까요? 번개를 본 뒤 천둥이 올 때까지
						기다려 보세요.
					</p>
					<a class="primary" href="/articles/why-thunder-comes-after-lightning/"
						>번개와 천둥 이야기로 ↗</a
					>
					<p>
						다음 이야기에서는 <a href="/articles/why-sirens-change-pitch/"
							>구급차가 우리 곁을 지날 때 사이렌 소리가 어떻게 달라지는지</a
						> 들어 봐요.
					</p>
				{:else if article.diagram === 'drinking-straw'}
					<p>
						잠수함은 탱크 안에 공기를 밀어 넣어 물을 밖으로 내보내요. 물이 빠지면 잠수함은 왜
						떠오를까요?
					</p>
					<a class="primary" href="/articles/how-submarines-dive-and-surface/"
						>잠수함의 물탱크 조절해 보기 ↗</a
					>
				{:else if article.diagram === 'ball-orbit'}
					<p>지구 둘레를 도는 우주정거장 안에서 공을 살며시 놓으면 어떻게 될까요?</p>
					<a class="primary" href="/articles/why-astronauts-float/"
						>우주정거장에서 공을 놓아 보기 ↗</a
					>
					<p>
						<a href="/orbit/">궤도 탐험기</a>에서는 태양과 행성들이 함께 움직이는 모습도 볼 수
						있어요.
					</p>
				{:else if article.diagram === 'train-jump'}
					<p>
						기차와 함께 움직일 때처럼, 우리는 지구와도 함께 움직여요. 그런데 왜 지구가 움직이는 건
						느끼기 어려울까요?
					</p>
					<a class="primary" href="/articles/why-earth-feels-still/">움직이는 지구 이야기 읽기 ↗</a>
					<p>
						기차의 빠르기 대신 중력이 달라지면 어떨까요? <a
							href="/articles/how-high-can-you-jump-on-the-moon/"
							>달에서 같은 빠르기로 뛰어 보세요.</a
						>
					</p>
				{:else if article.diagram === 'submarine'}
					<p>
						물은 잠수함도, 컵에 띄운 얼음도 떠받쳐요. 그 얼음이 다 녹으면 물높이는 어떻게 될까요?
					</p>
					<a class="primary" href="/articles/will-melting-ice-overflow/">컵 속 얼음 녹여 보기 ↗</a>
				{:else if article.diagram === 'gravity-jump'}
					<p>
						달에선 폴짝 뛰어도 다시 바닥에 닿아요. 우주정거장 안에서는 왜 두 발이 바닥에서 둥둥
						뜰까요?
					</p>
					<a class="primary" href="/articles/why-astronauts-float/">우주정거장에서 떠 보기 ↗</a>
				{:else if article.diagram === 'melting-ice'}
					<p>
						컵에서는 물이 얼음을 받쳐 줘요. 그럼 우주정거장에서 우주인이 둥둥 뜨는 까닭은
						무엇일까요?
					</p>
					<a class="primary" href="/articles/why-astronauts-float/">우주정거장에서 떠 보기 ↗</a>
				{:else if article.diagram === 'thunder'}
					<p>
						번개가 친 곳에서 오는 빛은 눈 깜짝할 사이에 도착해요. 멀리 있는 별에서 오는 빛은 얼마나
						걸릴까요?
					</p>
					<a class="primary" href="/articles/how-old-is-starlight/">별빛의 여행 따라가기 ↗</a>
					<p>
						<a href="/articles/why-sky-blue-sunset-red/">하늘은 왜 파랗고, 노을은 왜 붉을까?</a>
					</p>
				{:else if article.diagram === 'winter-days'}
					<p>
						해가 질 무렵에는 하늘빛도 달라져요. 낮의 파란 하늘과 붉은 노을에는 어떤 비밀이 있을까요?
					</p>
					<a class="primary" href="/articles/why-sky-blue-sunset-red/"
						>하늘과 노을 이야기 이어보기 ↗</a
					>
					<p>
						<a href="/articles/why-earth-feels-still/"
							>태양은 움직이는데, 왜 우리는 제자리에 있다고 느낄까?</a
						>
					</p>
				{:else if article.diagram === 'floating'}<p>
						태양과 행성들이 그리는 길도 궤도 탐험기에서 살펴보세요.
					</p>
					<a class="primary" href="/orbit/">궤도 탐험하기 ↗</a>
					<p>
						<a href="/articles/why-earth-feels-still/"
							>태양은 움직이는데, 왜 우리는 제자리에 있다고 느낄까?</a
						>
					</p>
					<p><a href="/articles/why-moon-shows-same-face/">달은 왜 늘 같은 얼굴을 보여줄까?</a></p>
				{:else if article.diagram === 'moon-face'}<p>
						달이 한 바퀴 도는 길은 얼마나 클까요? 지구와 달 사이의 거리를 같은 눈금으로 살펴보세요.
					</p>
					<a class="primary" href="/articles/earth-moon/">지구와 달 사이 거리 보기 ↗</a>
					<p><a href="/articles/how-old-is-starlight/">달빛이 지구에 오는 시간도 알아보세요.</a></p>
				{:else if article.diagram === 'sky-colors'}
					<p>
						지구의 공기를 만나기 전, 빛은 얼마나 긴 여행을 했을까요? 달빛부터 멀리 있는 은하의
						빛까지 따라가 보세요.
					</p>
					<a href="/articles/how-old-is-starlight/#question-3" class="primary"
						>별빛의 여행 이어보기 ↗</a
					>
				{:else if article.diagram === 'starlight'}
					<p>달빛이 건너온 길은 얼마나 멀까요? 지구와 달을 같은 눈금 위에 놓고 비교해 보세요.</p>
					<a href="/scale/?object=earth" class="primary">크기 탐험으로 ↗</a>
				{:else if article.diagram === 'motion'}
					<p>
						태양과 여덟 행성의 움직임을 궤도 탐험기에서 이어 보세요. ‘태양계’와 ‘은하 궤적’을 오가며
						같은 운동의 다른 모습을 만날 수 있습니다.
					</p>
					<a href="/orbit/" class="primary">궤도 탐험에서 직접 보기 ↗</a>
				{:else}
					{#if article.diagram === 'atomic-space'}
						<p>
							원자부터 탁구공, 지구, 태양까지. 눈에 보이지 않는 작은 세계가 얼마나 놀라운 크기
							차이를 품고 있는지 크기 탐험기에서 직접 확인해 보세요.
						</p>
						<p>
							원자의 크기를 정하는 방법이 더 궁금하다면 <a href="/articles/atomic-scale/"
								>‘원자의 크기는 어떻게 읽을까?’</a
							>도 함께 읽어 보세요.
						</p>
					{:else}
						<p>
							{article.diagram === 'moon'
								? '지구와 달의 크기를 같은 눈금에서 비교해 보세요.'
								: '원자부터 머리카락, 탁구공, 지구, 태양까지 크기를 바꿔 보세요.'}
						</p>
					{/if}
					<a
						href={`/scale/?object=${article.diagram === 'moon' ? 'earth' : 'atom'}`}
						class="primary">크기 탐험으로 ↗</a
					>
				{/if}
			</aside>
			<section class="article-sources" aria-label="자료 및 출처">
				<ArticleDisclosure class="sources-disclosure" label="자료 및 출처">
					<p class="note">
						{article.sourceNote ?? '출처 수치를 사용한 환산과 비교는 A2O의 계산입니다.'}
					</p>
					{#if article.diagram === 'motion'}
						<p class="note">
							궤도 탐험기는 J2000부터 40년 범위의 근사 모형입니다. 기본 ‘시각적 강조’는 태양의 은하
							이동 성분을 1/20로 줄이며, 설정에서 ‘실제 속도 비율’로 바꿀 수 있습니다. 현재 시각의
							정밀한 관측 위치는 아닙니다.
						</p>
					{/if}
					<ol>
						{#each article.sourceIds as id (id)}{@const source = sourceById(id)}
							<li id={`source-${id}`} tabindex="-1">
								<a href={source.url}>{source.label} ↗</a>
								<p>{source.basis}</p>
								<small>확인일: {source.accessedAt}</small>
							</li>{/each}
					</ol>
				</ArticleDisclosure>
			</section>
			<div class="next">
				<h2>다음 이야기</h2>
				{#each nextStories[article.diagram] as other (other.slug)}<a
						class="text-link"
						href={`/articles/${other.slug}/`}
						><TopicSymbol topic={other.categoryId} /><span>{other.title}</span>
						<span aria-hidden="true">→</span></a
					>{/each}
				<a class="all-stories" href="/articles/">과학 이야기 전체 보기 →</a>
			</div>
		</div>
	</article>
{/key}

<style>
	.drive-times {
		width: 100%;
		margin: 20px 0;
		border-collapse: collapse;
		font-size: 16px;
		font-variant-numeric: tabular-nums;
	}
	.drive-times th,
	.drive-times td {
		padding: 7px 12px;
		text-align: left;
	}
	.drive-times thead {
		background: var(--soft-teal);
	}
	.drive-times tbody th {
		font-weight: 500;
	}
	.radio-diagram {
		margin: 22px 0;
	}
	.radio-diagram img {
		display: block;
		width: 100%;
		height: auto;
	}
	.submarine-cutaway {
		margin: 24px 0;
	}
	.submarine-cutaway img {
		display: block;
		width: 100%;
		height: auto;
	}
	.submarine-cutaway figcaption {
		margin-top: 8px;
		color: var(--muted);
		font-size: 13px;
	}
	.section-references {
		display: flex;
		gap: 4px;
		margin-top: -8px;
	}
	.section-references a {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 44px;
		min-height: 44px;
		font-size: 12px;
		text-decoration: none;
	}
	.reading .key-point {
		color: var(--ink);
		font-weight: 650;
	}
	.article-sources li {
		scroll-margin-top: 30px;
	}
	.explorer-invitation {
		margin-top: 56px;
	}
	.explorer-invitation h2 {
		margin-top: 0;
	}
	.chapter {
		display: flow-root;
	}
	.chapter > h2 {
		margin-top: clamp(34px, 4.25vw, 54px);
		font-size: clamp(1.48rem, 2.2vw, 1.875rem);
		line-height: 1.4;
	}
	.chapter > h2 + p {
		margin-top: 0;
	}
	.chapter > :last-child {
		margin-bottom: 0;
	}
	.figure-slot {
		scroll-margin-top: 24px;
		min-width: 0;
	}
	.figure-slot:focus-visible {
		outline: 3px solid var(--teal);
		outline-offset: 5px;
		border-radius: 12px;
	}
	.contents-rail {
		margin-top: 32px;
	}
	.article-nav {
		padding: 22px 24px;
		background: var(--soft-teal);
		border-radius: 10px;
	}
	.article-category,
	.contents-label {
		font-size: 0.9375rem;
		font-weight: 700;
		color: var(--teal);
	}
	.article-nav ol {
		list-style: none;
		margin: 8px 0 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 2px 24px;
	}
	.article-nav li {
		margin: 0;
		font-size: 0.96875rem;
		line-height: 1.55;
		word-break: keep-all;
		overflow-wrap: anywhere;
	}
	.article-nav a {
		display: flex;
		align-items: baseline;
		gap: 10px;
		min-height: 44px;
		padding-block: 10px;
		text-decoration: none;
		color: var(--reading-ink);
		font-weight: 570;
	}
	.article-nav a span {
		flex: none;
		white-space: nowrap;
		font: 600 0.875rem var(--font-mono);
		color: var(--teal);
	}
	.article-nav a[aria-current='location'] {
		color: var(--teal);
		font-weight: 750;
	}
	.article-nav a:focus-visible,
	.article-category:focus-visible {
		text-decoration: underline;
	}
	@media (hover: hover) {
		.article-nav a:hover,
		.article-category:hover {
			color: var(--teal);
			text-decoration: underline;
		}
		.reading .try-link:hover {
			background: #d9eae7;
			color: var(--ink);
		}
		.reading .try-link:hover .jump-arrow {
			transform: translateY(3px);
		}
	}
	h2[id] {
		scroll-margin-top: 26px;
	}
	.article-header {
		padding-top: 32px;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0 14px;
	}
	.article-category,
	.article-header .text-link {
		display: inline-flex;
		gap: 7px;
		align-items: center;
		min-height: 44px;
		text-decoration: none;
		font-size: 0.9375rem;
		color: var(--teal);
		border: 0;
	}
	.separator {
		color: var(--link-rule);
	}
	.article-header .text-link {
		color: var(--reading-ink);
	}
	.article-header.experiment-first {
		padding-top: 18px;
	}
	h1 {
		width: 100%;
		margin: 18px 0;
		font-size: clamp(2.1rem, 4.2vw, 3.375rem);
		line-height: 1.28;
		font-weight: 800;
	}
	.experiment-first h1 {
		font-size: clamp(2rem, 3.95vw, 3rem);
		margin: 12px 0;
	}
	.article-header .intro {
		flex-basis: 100%;
		font-size: clamp(1.0625rem, 1.55vw, 1.25rem);
		line-height: 1.75;
		margin: 0;
		text-wrap: pretty;
		color: var(--reading-ink);
	}
	.reading .try-link {
		display: grid;
		grid-template-columns: clamp(88px, 20vw, 152px) minmax(0, 1fr) auto;
		width: 100%;
		gap: clamp(12px, 2.2vw, 22px);
		align-items: center;
		padding: 0 20px 0 0;
		color: var(--teal);
		font-size: clamp(1rem, 1.4vw, 1.1875rem);
		line-height: 1.5;
		font-weight: 750;
		text-decoration: none;
		background: var(--soft-teal);
		border-radius: var(--figure-radius);
		margin: 24px 0 8px;
		word-break: keep-all;
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.experiment-art {
		align-self: stretch;
		display: grid;
		align-items: center;
		min-height: 68px;
		background: var(--instrument);
		border-radius: var(--figure-radius) 0 0 var(--figure-radius);
		overflow: hidden;
	}
	.try-link > span:nth-child(2) {
		padding-block: 12px;
	}
	.jump-arrow {
		transition: transform var(--motion-fast);
	}
	.try-link:active {
		background: #d3e5e3;
	}
	@media (max-width: 420px) {
		.reading .try-link {
			grid-template-columns: 26% minmax(0, 1fr) auto;
			padding-right: 10px;
			gap: 10px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.reading .try-link:hover .jump-arrow {
			transform: none;
		}
	}
	@media (min-width: 1140px) {
		article.wrap {
			position: relative;
			max-width: 1096px;
		}
		.article-header,
		.article-body {
			margin-inline: 0;
		}
		.contents-rail {
			position: absolute;
			inset: 38px 0 100px calc(720px + clamp(48px, 5vw, 88px));
			margin: 0;
		}
		.article-nav {
			position: sticky;
			top: 30px;
			padding: 8px;
			background: none;
			border-radius: 0;
			max-height: calc(100dvh - 60px);
			overflow: auto;
		}
		.contents-label {
			display: block;
			font-size: 1rem;
			margin: 0 0 14px 16px;
		}
		.article-nav ol {
			display: block;
			border-inline-start: 1px solid #bfd0ce;
		}
		.article-nav a {
			padding: 12px 8px 12px 16px;
		}
		.article-nav a[aria-current='location'] {
			background: var(--soft-teal);
			color: var(--teal);
			font-weight: 720;
			box-shadow: -3px 0 var(--teal);
		}
	}
	@media (max-width: 600px) {
		.article-nav ol {
			grid-template-columns: minmax(0, 1fr);
		}
		.article-nav {
			padding: 18px;
		}
		.article-nav li {
			font-size: 0.9375rem;
		}
	}
	.article-sources {
		margin-top: 32px;
		padding-top: 12px;
		border-top: 1px solid var(--line);
	}
	.article-sources li {
		font-size: 15px;
		margin-block: 23px;
	}
	.article-sources li p {
		font-size: 14px;
		margin: 7px 0;
	}
	.article-sources small {
		font-size: 12px;
	}
	.reading .note {
		font-size: 13px;
	}
	.next {
		margin-top: 54px;
	}
	.next h2 {
		margin-top: 0;
	}
	.next > .text-link {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		align-items: center;
		gap: 14px;
		color: var(--reading-ink);
		padding-block: 16px;
		border-color: #bfcecb;
		font-size: 1.0625rem;
		line-height: 1.65;
		word-break: keep-all;
		overflow-wrap: anywhere;
	}
	.next > .text-link :global(svg),
	.next > .text-link span:last-child {
		color: var(--teal);
	}
	.next a:is(:focus-visible, :hover) {
		color: var(--teal);
		text-decoration: underline;
	}
	.next .all-stories {
		display: inline-block;
		margin-top: 20px;
		min-height: 44px;
		padding: 12px 0;
		font-size: 1rem;
		color: var(--teal);
	}
	@media (max-width: 767px) {
		.article-header,
		.article-header.experiment-first {
			padding-top: 14px;
		}
		.article-header {
			gap: 0 9px;
		}
		.article-header h1 {
			margin: 12px 0 14px;
		}
		.reading .try-link {
			margin-top: 16px;
			font-size: 0.9375rem;
		}
	}
</style>
