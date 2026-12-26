<script lang="ts">
	import ScaleExplorer from '$lib/components/ScaleExplorer.svelte';
	import PageMeta from '$lib/components/PageMeta.svelte';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { DEFAULT_EXPONENT, explorerUrl, readExplorerExponent } from '$lib/utils/navigation-state';
	import { onMount } from 'svelte';
	let exponent = $state(DEFAULT_EXPONENT);
	let mounted = $state(false);
	onMount(() => {
		mounted = true;
	});
	$effect(() => {
		if (mounted) exponent = readExplorerExponent(page.url.searchParams);
	});
	function updateSelection(value: number, mode: 'push' | 'replace') {
		const current = new URL(window.location.href);
		const url = explorerUrl(current, value);
		if (url.href === current.href) return;
		void goto(url, { replaceState: mode === 'replace', keepFocus: true, noScroll: true });
	}
	import { objects, qualifications, sourceById } from '$lib/data/science';
	import { objectLength, scientific } from '$lib/utils/scales';
</script>

<PageMeta
	title="크기 탐험"
	description={`10의 거듭제곱으로 이해하는 크기의 세계. ${objects.length}개의 출처 있는 대표 치수를 정확한 로그 눈금에서 탐험하세요.`}
/>
<div class="wrap page-content">
	<div class="page-intro">
		<h1>크기 탐험</h1>
		<p class="interactive">
			대상을 고르거나 눈금을 움직여 보세요. 오른쪽으로 한 칸 가면 자가 재는 길이가 10배가 돼요.
		</p>
		<noscript
			><p>
				금성과 지구를 같은 비율로 그렸어요. 다른 크기도 <a href="#data-title"
					>아래 표에서 비교해 보세요.</a
				>
			</p></noscript
		>
	</div>
	<ScaleExplorer bind:exponent onSelectionChange={updateSelection} />
	<details>
		<summary>왜 로그 눈금인가요?</summary>
		<p>
			보통 자에서 한 칸씩 가면 1cm, 2cm, 3cm처럼 같은 길이만큼 늘어나요. 이 자에서는 1m, 10m,
			100m처럼 열 배씩 커져요. 이렇게 같은 비율로 커지는 눈금을 <strong>로그 눈금</strong>이라고
			해요.
		</p>
		<p>
			덕분에 아주 작은 원자부터 태양까지 한 자에 담을 수 있어요. 자가 더 긴 길이를 보여 주면 방금
			보던 물건은 화면에서 작아져요. 지도에서 멀리 떨어진 도시까지 보려고 화면을 줄이는 것과 같아요.
		</p>
	</details>
	<section class="table-section" aria-labelledby="data-title">
		<div class="section-heading">
			<div>
				<h2 id="data-title">어디를 재었을까요?</h2>
			</div>
			<p>
				머리카락은 굵기, 고래는 몸길이를 재요. 그림에서 비교한 길이와 그 값을 어디서 찾았는지
				살펴보세요.
			</p>
		</div>
		<div class="data-table-scroll">
			<table>
				<caption>크기와 측정 기준 · 출처 확인 2026-10-19</caption><thead
					><tr
						><th scope="col">대상</th><th scope="col">측정 기준</th><th scope="col">SI 미터</th><th
							scope="col">환산값</th
						><th scope="col">출처</th></tr
					></thead
				><tbody
					>{#each objects as object (object.id)}<tr id="measure-{object.id}" tabindex="-1"
							><th scope="row" role="rowheader">{object.nameKo}</th><td role="cell"
								><span class="cell-label" aria-hidden="true">측정 기준</span><span
									>{object.measurement}<span class="kind"
										>{qualifications[object.approximation]}</span
									></span
								></td
							>
							<td role="cell"
								><span class="cell-label" aria-hidden="true">SI 미터</span><span
									>{scientific(object.meters)}</span
								></td
							><td role="cell"
								><span class="cell-label" aria-hidden="true">환산값</span><span
									>{objectLength(object)}</span
								></td
							><td role="cell"
								><span class="cell-label" aria-hidden="true">출처·환산</span><span
									><a href={sourceById(object.sourceId).url}
										>{sourceById(object.sourceId).label} <span aria-hidden="true">↗</span></a
									><br />{object.derivation}</span
								></td
							>
						</tr>{/each}</tbody
				>
			</table>
		</div>
		<p class="note">
			생물은 한 가지 예, 평균이나 최대 크기를 구별해서 적었어요. 물건은 제품에 적힌 크기나 정해진
			규격을 썼어요. 포보스는 가장 긴 쪽을 재고, 베스타는 평균 지름을 써요. 행성은 부피가 똑같은
			공으로 바꿨을 때의 지름을 썼어요.
		</p>
	</section>
</div>

<style>
	.page-intro p {
		max-width: 50rem;
	}
	@media (scripting: none) {
		.interactive {
			display: none;
		}
	}
	.table-section .section-heading {
		display: block;
	}
	.table-section .section-heading p {
		max-width: 46rem;
		margin-top: 12px;
		font-size: 1rem;
	}
	.table-section td a {
		display: inline-block;
		align-content: center;
		min-height: 44px;
	}
	.cell-label {
		display: none;
	}
	.table-section {
		margin-top: 70px;
	}
	td:nth-child(3),
	td:nth-child(4) {
		white-space: nowrap;
		font-family: ui-monospace, monospace;
	}
	th:first-child {
		min-width: 115px;
	}
	td {
		min-width: 130px;
	}
	td:last-child {
		min-width: 220px;
	}
	.kind {
		display: block;
		color: var(--muted);
	}
	tbody tr {
		scroll-margin-block-start: 24px;
	}
	tbody tr:target {
		outline: 2px solid var(--teal);
		outline-offset: -2px;
	}
	@media (max-width: 890px) {
		.data-table-scroll {
			overflow: visible;
			border: 0;
			margin-top: 24px;
		}
		table {
			display: block;
			background: none;
			font-size: 0.9375rem;
		}
		caption {
			display: block;
			padding: 0 0 16px;
			font-size: 0.8125rem;
			color: var(--muted);
		}
		thead {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip: rect(0, 0, 0, 0);
			white-space: nowrap;
		}
		tbody {
			display: grid;
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 20em), 1fr));
			column-gap: 32px;
		}
		tbody tr {
			display: grid;
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 8em), 1fr));
			column-gap: 14px;
			align-content: start;
			padding: 20px 0;
			border-top: 1px solid var(--line);
		}
		tbody tr:target {
			outline-offset: 5px;
		}
		th:first-child,
		td,
		td:last-child,
		td:nth-child(3),
		td:nth-child(4) {
			display: block;
			min-width: 0;
			padding: 0;
			white-space: normal;
			border: 0;
			font-family: var(--font-sans);
			overflow-wrap: anywhere;
		}
		th:first-child,
		td:nth-child(2),
		td:last-child {
			grid-column: 1 / -1;
		}
		th:first-child {
			font-size: 1.1875rem;
			line-height: 1.45;
			background: none;
		}
		td:nth-child(2) {
			margin: 4px 0 12px;
		}
		.kind {
			display: inline;
		}
		.kind::before {
			content: ' · ';
		}
		td:nth-child(3),
		td:nth-child(4) {
			font-size: 1rem;
			font-weight: 650;
			line-height: 1.55;
			padding-bottom: 6px;
		}
		td:nth-child(4) {
			color: var(--teal);
		}
		td:last-child {
			font-size: 0.875rem;
			color: var(--muted);
		}
		.cell-label {
			display: block;
			color: var(--muted);
			font-size: 0.8125rem;
			font-weight: 550;
		}
		td:nth-child(2) .cell-label {
			display: none;
		}
		td:last-child .cell-label {
			display: inline;
			margin-right: 8px;
		}
		td:last-child a {
			max-width: 100%;
		}
	}
</style>
