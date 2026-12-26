<script lang="ts">
	import PlaybackIcon from './PlaybackIcon.svelte';
	import ScaleScene from './ScaleScene.svelte';
	import { trackEvent } from '$lib/analytics';
	import LogAxis from './LogAxis.svelte';
	import { lengthComparison } from '$lib/content/scale-comparisons';
	import { objects, qualifications, sourceById, type ScaleObject } from '$lib/data/science';
	import {
		MAX_EXPONENT,
		MIN_EXPONENT,
		objectLength,
		nearestObject,
		scientific
	} from '$lib/utils/scales';
	import { DEFAULT_EXPONENT } from '$lib/utils/navigation-state';
	import { playbackFrame, playbackPlan } from '$lib/utils/scale-playback';
	import { onMount } from 'svelte';
	import { beforeNavigate } from '$app/navigation';
	let {
		compact = false,
		autoplay = false,
		exponent = $bindable(DEFAULT_EXPONENT),
		onSelectionChange
	}: {
		compact?: boolean;
		autoplay?: boolean;
		exponent?: number;
		onSelectionChange?: (exponent: number, mode: 'push' | 'replace') => void;
	} = $props();
	let selected = $derived(nearestObject(objects, exponent));
	let selectedIndex = $derived(objects.findIndex((o) => o.id === selected.id));
	let source = $derived(sourceById(selected.sourceId));
	let comparison = $derived(!compact ? lengthComparison(selected) : undefined);
	let ready = $state(false);
	let playing = $state(false);
	let animationFrame = 0;
	let catalogue = $state<HTMLDivElement>();
	let listHeight = $state(0);

	// Scroll the catalogue alone. Leaving a running tour alone lets a reader browse
	// elsewhere in the list without the moving cursor repeatedly taking it back.
	$effect(() => {
		if (!catalogue || !listHeight || playing) return;
		const active = catalogue.children[selectedIndex] as HTMLButtonElement;
		const top = active.offsetTop;
		if (top < catalogue.scrollTop || top + active.offsetHeight > catalogue.scrollTop + listHeight) {
			const rowsAbove = Math.floor((listHeight - active.offsetHeight) / (2 * active.offsetHeight));
			catalogue.scrollTop = top - rowsAbove * active.offsetHeight;
		}
	});

	function browseObjects(event: KeyboardEvent, index: number) {
		if (!catalogue || event.altKey || event.ctrlKey || event.metaKey) return;
		const next = { ArrowUp: index - 1, ArrowDown: index + 1, Home: 0, End: objects.length - 1 }[
			event.key
		];
		if (next === undefined) return;
		event.preventDefault();
		if (!objects[next]) return;
		select(objects[next].id);
		(catalogue.children[next] as HTMLButtonElement).focus();
	}
	let resumeFrom: number | null = null;
	function stopPlayback(sync = false, resumable = false) {
		cancelAnimationFrame(animationFrame);
		resumeFrom = resumable && playing ? exponent : null;
		playing = false;
		if (sync) onSelectionChange?.(exponent, 'replace');
	}
	function togglePlayback() {
		if (playing) stopPlayback(true, true);
		else startPlayback();
	}
	function startPlayback() {
		const from =
			resumeFrom !== null && Math.abs(resumeFrom - exponent) < 0.01 && exponent < MAX_EXPONENT
				? exponent
				: MIN_EXPONENT;
		const plan = playbackPlan(
			from,
			objects.map((object) => Math.log10(object.meters)),
			window.matchMedia('(prefers-reduced-motion: reduce)').matches
		);
		exponent = from;
		playing = true;
		resumeFrom = null;
		const started = performance.now();
		function tick(now: number) {
			if (!playing) return;
			const frame = playbackFrame(plan, now - started);
			exponent = frame.exponent;
			if (frame.done) stopPlayback(true);
			else animationFrame = requestAnimationFrame(tick);
		}
		animationFrame = requestAnimationFrame(tick);
	}
	beforeNavigate(() => {
		if (playing) stopPlayback();
	});
	onMount(() => {
		ready = true;
		const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
		// A background tab starts on its first visit, never after a later pause.
		let pendingStart = autoplay;
		const visibilityChanged = () => {
			if (document.hidden) {
				if (playing) stopPlayback(true, true);
			} else if (pendingStart) {
				pendingStart = false;
				startPlayback();
			}
		};
		const motionChanged = () => {
			if (playing) stopPlayback(true, true);
		};
		document.addEventListener('visibilitychange', visibilityChanged);
		motion.addEventListener('change', motionChanged);
		visibilityChanged();
		return () => {
			cancelAnimationFrame(animationFrame);
			document.removeEventListener('visibilitychange', visibilityChanged);
			motion.removeEventListener('change', motionChanged);
		};
	});
	export function select(id: string) {
		stopPlayback();
		const object = objects.find((o) => o.id === id);
		if (object) {
			trackEvent('scale_target_select', { target: object.id, surface: compact ? 'home' : 'scale' });
			exponent = Math.log10(object.meters);
			onSelectionChange?.(exponent, 'push');
		}
	}
	function move(direction: number) {
		const object = objects[selectedIndex + direction];
		if (object) select(object.id);
	}
	function moveCursor(event: KeyboardEvent) {
		const changes: Record<string, number> = {
			ArrowLeft: -0.01,
			ArrowDown: -0.01,
			ArrowRight: 0.01,
			ArrowUp: 0.01,
			PageDown: -1,
			PageUp: 1
		};
		if (event.key !== 'Home' && event.key !== 'End' && !(event.key in changes)) return;
		event.preventDefault();
		stopPlayback();
		exponent =
			event.key === 'Home'
				? MIN_EXPONENT
				: event.key === 'End'
					? MAX_EXPONENT
					: Math.max(
							MIN_EXPONENT,
							Math.min(MAX_EXPONENT, Number((exponent + changes[event.key]).toFixed(12)))
						);
		onSelectionChange?.(exponent, 'replace');
	}
</script>

{#snippet playbackControl()}
	<button
		type="button"
		class="playback-button"
		disabled={!ready}
		onclick={togglePlayback}
		aria-controls={compact ? 'home-range' : 'scale-range'}
		onkeydown={(event) => {
			if (event.key === 'Escape' && playing) stopPlayback(true, true);
		}}
	>
		<PlaybackIcon {playing} />
		{playing ? '일시 정지' : '자동 재생'}
	</button>
{/snippet}

{#snippet objectLabel(object: ScaleObject, reserve = false)}
	<span class="small-label">{object.nameEn}</span>
	<svelte:element this={reserve ? 'span' : 'h2'} class="readout-title"
		>{object.nameKo}</svelte:element
	>
{/snippet}

{#snippet objectValue(object: ScaleObject, reserve = false)}
	<span class="small-label">{object.measurement} · {qualifications[object.approximation]}</span>
	<strong class="converted"
		>{object.approximation === 'standard'
			? '규격'
			: object.approximation === 'maximum'
				? '최대 약'
				: object.approximation === 'nominal'
					? '명목'
					: '약'}
		{objectLength(object)}</strong
	>
	<span class="notation" data-testid={reserve ? undefined : 'selected-value'}
		>{scientific(object.meters)}</span
	>
{/snippet}

{#snippet readout()}
	<div class="readout" aria-live={playing ? 'off' : 'polite'} aria-atomic="true">
		<div>
			<div class="readout-content">{@render objectLabel(selected)}</div>
			{#each objects as object (object.id)}<div class="readout-reserve" aria-hidden="true">
					{@render objectLabel(object, true)}
				</div>{/each}
		</div>
		<div class="value">
			<div class="readout-content">{@render objectValue(selected)}</div>
			{#each objects as object (object.id)}<div class="readout-reserve" aria-hidden="true">
					{@render objectValue(object, true)}
				</div>{/each}
		</div>
	</div>
{/snippet}

<div class="explorer" class:full={!compact}>
	{#if !compact}<div class="mobile-selection">
			<label for="object-picker">탐험할 대상</label><select
				id="object-picker"
				name="object"
				disabled={!ready}
				autocomplete="off"
				value={selected.id}
				onchange={(event) => select(event.currentTarget.value)}
				>{#each objects as object (object.id)}<option value={object.id}
						>{object.nameKo} · {objectLength(object)}</option
					>{/each}</select
			>
		</div>{/if}
	<section class="instrument" class:compact aria-label="로그 스케일 탐험기">
		<div class="instrument-top">
			<span>크기 비교</span><span class="position" aria-hidden="true"
				><b>{String(selectedIndex + 1).padStart(2, '0')}</b> / {objects.length}</span
			>
		</div>
		{@render readout()}
		<div class="visual-context">
			<div class="geometry"><ScaleScene {exponent} controls={playbackControl} /></div>
		</div>
		<div class="axis-heading">
			<label for={compact ? 'home-range' : 'scale-range'}>로그 눈금 탐색</label><span
				>오른쪽 한 칸은 10배</span
			>
		</div>
		<LogAxis {exponent} />
		<input
			id={compact ? 'home-range' : 'scale-range'}
			style:--progress={`${((exponent - MIN_EXPONENT) / (MAX_EXPONENT - MIN_EXPONENT)) * 100}%`}
			name="at"
			disabled={!ready}
			type="range"
			min={MIN_EXPONENT}
			max={MAX_EXPONENT}
			step="any"
			bind:value={exponent}
			onkeydown={moveCursor}
			onpointerdown={() => stopPlayback()}
			oninput={(event) => {
				stopPlayback();
				exponent = Number(event.currentTarget.value);
				onSelectionChange?.(exponent, 'replace');
			}}
			aria-valuetext={`눈금 10의 ${exponent.toFixed(2)}제곱 m, 가장 가까운 대상: ${selected.nameKo}, ${selected.measurement}, ${objectLength(selected)}`}
		/>
		{#if !compact}<div class="object-stepper">
				<button
					class="pressable"
					type="button"
					onclick={() => move(-1)}
					disabled={!ready || selectedIndex === 0}
					><span aria-hidden="true">←</span> 이전 대상</button
				><span>{selectedIndex + 1} / {objects.length}</span><button
					type="button"
					class="pressable"
					onclick={() => move(1)}
					disabled={!ready || selectedIndex === objects.length - 1}
					>다음 대상 <span aria-hidden="true">→</span></button
				>
			</div>{/if}
		{#if comparison}
			<div class="comparison">
				<p>{comparison.text} <strong>약 {comparison.times}배</strong>예요.</p>
				<details>
					<summary>두 길이는 어떻게 비교했나요?</summary>
					<div class="object-context">
						<p>{selected.briefKo}</p>
						<span class="derivation">{selected.derivation}</span>
						<p>
							<strong>{comparison.dividend} ÷ {comparison.divisor} ≈ {comparison.times}</strong><br
							/>두 길이를 같은 단위로 바꾼 뒤 긴 쪽을 짧은 쪽으로 나눴어요. 계산에는 반올림하기 전의
							값을 썼어요.
						</p>
						<div class="calculation-links">
							<a class="source-link" href="#measure-{selected.id}"
								>표에서 {selected.nameKo} 보기 <span aria-hidden="true">↓</span></a
							>
							<a class="source-link" href={sourceById(comparison.other.sourceId).url}
								>{comparison.other.nameKo} 자료 보기 <span aria-hidden="true">↗</span></a
							>
						</div>
					</div>
				</details>
			</div>
		{/if}
		<div class="instrument-links">
			<div class="source-slot">
				<a class="source-link" href={source.url}>{source.label} <span aria-hidden="true">↗</span></a
				>{#each objects as object (object.id)}<span
						class="source-link source-reserve"
						aria-hidden="true">{sourceById(object.sourceId).label} ↗</span
					>{/each}
			</div>
			{#if !compact && selected.articleSlug}<a
					class="source-link"
					href={`/articles/${selected.articleSlug}/`}
					>관련 이야기 읽기 <span aria-hidden="true">↗</span></a
				>{/if}
		</div>
	</section>
	{#if !compact}<aside class="object-panel" aria-label="탐험 대상 선택">
			<h2>무엇을 살펴볼까요?</h2>
			<p class="selection-hint">아래에서 하나를 고르면 눈금이 그곳으로 옮겨 가요.</p>
			<div
				class="object-list"
				role="toolbar"
				aria-label="크기순으로 정렬한 대상"
				aria-orientation="vertical"
				bind:this={catalogue}
				bind:clientHeight={listHeight}
			>
				{#each objects as object, index (object.id)}<button
						tabindex={selected.id === object.id ? 0 : -1}
						onkeydown={(event) => browseObjects(event, index)}
						type="button"
						disabled={!ready}
						aria-pressed={selected.id === object.id}
						onclick={() => select(object.id)}
						><span class="object-name"
							><span class="selection-mark" aria-hidden="true"
								>{selected.id === object.id ? '✓' : String(index + 1).padStart(2, '0')}</span
							>{object.nameKo}</span
						><span class="object-number">{objectLength(object)}</span></button
					>{/each}
			</div>
			<a class="all-data-link" href="#data-title"
				>모든 수치와 출처 확인 <span aria-hidden="true">↓</span></a
			>
			<p class="list-note">그림에서는 크기를 비교해요. 행성 사이의 간격은 실제 거리와 달라요.</p>
		</aside>{/if}
</div>

<style>
	.explorer {
		min-width: 0;
	}
	.full {
		display: grid;
		grid-template-columns: minmax(0, 1.45fr) minmax(300px, 0.8fr);
		gap: 40px;
		align-items: start;
	}
	.mobile-selection {
		display: none;
	}
	.instrument {
		--focus: var(--instrument-focus);
		container-type: inline-size;
		color: var(--on-deep);
		background: var(--deep);
		padding: 26px 28px 16px;
		border-radius: 18px;
		border: 1px solid #31525c;
		overflow: hidden;
	}
	.instrument-top {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 12px;
		align-items: center;
		font: 700 0.9375rem/1.4 var(--font-sans);
		color: var(--on-deep-muted);
	}
	.position {
		font: 500 0.8125rem/1.5 var(--font-mono);
	}
	.position b {
		color: var(--instrument-accent);
		font-size: 1rem;
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: end;
		gap: 18px;
		margin: 16px 0 8px;
	}
	.small-label {
		display: block;
		font-size: 0.8125rem;
		color: var(--on-deep-muted);
		margin-bottom: 5px;
		line-height: 1.5;
	}
	.readout .readout-title {
		display: block;
		word-break: keep-all;
		overflow-wrap: anywhere;
		font-weight: 750;
		text-wrap: balance;
		font-size: 30px;
		line-height: 1.3;
		margin: 0;
		max-width: 230px;
	}
	.full .readout .readout-title {
		max-width: none;
	}
	.value {
		text-align: right;
		min-width: 0;
	}
	.converted {
		display: block;
		font: 700 clamp(1.55rem, 5.2cqw, 2.25rem)/1.25 var(--font-sans);
		font-variant-numeric: tabular-nums;
		color: var(--instrument-accent);
		word-break: keep-all;
		overflow-wrap: anywhere;
	}
	.notation {
		display: block;
		margin-top: 6px;
		font: 500 0.875rem/1.4 var(--font-mono);
		color: var(--on-deep-muted);
		overflow-wrap: anywhere;
	}
	.visual-context {
		display: grid;
		grid-template-columns: 1fr;
		gap: 18px;
		align-items: center;
		padding-bottom: 16px;
		border-bottom: 1px solid #42606a;
		margin-bottom: 24px;
	}
	.geometry {
		height: auto;
		position: relative;
	}
	.comparison {
		margin-top: 20px;
		padding-top: 16px;
		border-top: 1px solid #42606a;
	}
	.comparison > p {
		color: var(--on-deep);
		margin: 0;
		font-size: clamp(1.05rem, 1.45vw, 1.25rem);
		line-height: 1.7;
		text-wrap: pretty;
	}
	.comparison strong {
		color: var(--instrument-accent);
		white-space: nowrap;
	}
	.comparison details {
		border: 0;
		margin: 4px 0 0;
	}
	.comparison summary {
		padding: 8px 0;
		color: var(--on-deep-muted);
		min-height: 44px;
		font-size: 0.9375rem;
		cursor: pointer;
		align-content: center;
	}
	.comparison :focus-visible {
		outline-color: var(--instrument-accent);
	}
	.calculation-links {
		display: flex;
		flex-wrap: wrap;
		gap: 0 20px;
	}
	.object-context p strong {
		font-variant-numeric: tabular-nums;
		white-space: normal;
	}
	.object-context p {
		font-size: 16px;
		color: var(--on-deep-muted);
		line-height: 1.85;
		margin: 0 0 12px;
	}
	.derivation {
		display: block;
		margin-bottom: 12px;
		font: 0.875rem/1.8 var(--font-mono);
		color: var(--on-deep-muted);
		overflow-wrap: anywhere;
	}
	.instrument-links {
		display: flex;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 0 20px;
		border-top: 1px solid #42606a;
		margin-top: 18px;
	}
	.instrument-links .source-link {
		border: 0;
		margin-top: 0;
	}
	.axis-heading {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 12px;
		margin-bottom: 10px;
	}
	.axis-heading label {
		font-size: 14px;
		font-weight: 650;
	}
	.axis-heading > span {
		font-size: 12px;
		color: var(--on-deep-muted);
	}
	input {
		display: block;
		width: 100%;
		min-height: 44px;
		margin: 0;
		cursor: pointer;
		background: transparent;
		appearance: none;
		-webkit-appearance: none;
	}
	input::-webkit-slider-runnable-track {
		height: 5px;
		background: linear-gradient(
			to right,
			var(--instrument-accent) var(--progress),
			#789496 var(--progress)
		);
		border-radius: 8px;
	}
	input::-moz-range-track {
		height: 5px;
		background: linear-gradient(
			to right,
			var(--instrument-accent) var(--progress),
			#789496 var(--progress)
		);
		border-radius: 8px;
	}
	input::-webkit-slider-thumb {
		appearance: none;
		-webkit-appearance: none;
		width: 22px;
		height: 22px;
		border-radius: 50%;
		background: #e6bb82;
		border: 3px solid var(--deep);
		box-shadow: 0 0 0 1px #e6bb82;
		margin-top: -8.5px;
	}
	input::-moz-range-thumb {
		width: 16px;
		height: 16px;
		border-radius: 50%;
		background: #e6bb82;
		border: 3px solid var(--deep);
		box-shadow: 0 0 0 1px #e6bb82;
	}
	.playback-button {
		display: inline-flex;
		align-items: center;
		gap: 9px;
		min-height: 48px;
		max-width: 100%;
		padding: 10px 12px;
		border: 1px solid var(--instrument-accent);
		border-radius: var(--action-radius);
		background: var(--instrument-accent);
		color: var(--control-ink);
		font: 720 17px/1.35 var(--font-sans);
		cursor: pointer;
		outline-offset: 1px;
	}
	.playback-button:disabled {
		opacity: 0.5;
		cursor: default;
	}
	.playback-button:active {
		background: var(--copper);
	}
	.object-stepper {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: 16px;
		margin-top: 22px;
	}
	.object-stepper button {
		min-height: var(--control-height);
		border: 1px solid var(--control-border);
		border-radius: var(--action-radius);
		background: transparent;
		color: var(--on-deep);
		padding: 9px 16px;
		font-size: 13px;
		cursor: pointer;
	}
	.object-stepper button:active:not(:disabled) {
		background: #42656c;
	}
	.object-stepper button:disabled {
		opacity: 0.45;
		cursor: default;
	}
	.object-stepper > span {
		font: 12px var(--font-mono);
		color: var(--on-deep-muted);
	}
	.source-link {
		display: block;
		min-height: 44px;
		margin-top: 18px;
		padding-top: 16px;
		border-top: 1px solid #42606a;
		color: var(--on-deep-muted);
		font-size: 13px;
		text-underline-offset: 4px;
	}
	.source-link:focus-visible {
		color: white;
	}
	.object-panel {
		padding-top: 0;
	}
	.object-panel h2 {
		font-size: 26px;
		margin: 13px 0 10px;
	}
	.selection-hint {
		font-size: 0.9375rem;
		margin: 0 0 23px;
	}
	.object-list {
		position: relative;
		border-top: 1px solid var(--line);
		max-height: clamp(310px, 52vh, 540px);
		overflow-y: auto;
		scrollbar-color: #8ca5a7 transparent;
		scrollbar-width: thin;
	}
	.object-list button {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		min-height: 56px;
		text-align: left;
		border: 0;
		border-bottom: 1px solid var(--line);
		padding: 12px;
		width: 100%;
		outline-offset: -3px;
		background: none;
		color: var(--ink);
		font-size: 16px;
		cursor: pointer;
	}
	.object-list button:focus-visible {
		outline: 2px solid var(--teal);
	}
	.object-list button:active {
		background: #d7e6e1;
	}
	.object-list button[aria-pressed='true'] {
		background: var(--soft-teal);
		box-shadow: inset 3px 0 var(--teal);
		font-weight: 700;
	}
	.object-name {
		display: flex;
		gap: 10px;
		align-items: center;
	}
	.selection-mark {
		width: 2ch;
		font: 500 0.8125rem/1.5 var(--font-mono);
		color: var(--muted);
	}
	[aria-pressed='true'] .selection-mark {
		color: var(--teal);
		font-weight: 800;
	}
	.object-number {
		font: 500 0.875rem var(--font-mono);
		color: var(--muted);
		white-space: nowrap;
	}
	.all-data-link {
		display: flex;
		justify-content: space-between;
		padding: 20px 0;
		min-height: 44px;
		color: var(--teal);
		font-size: 14px;
		text-decoration: none;
	}
	.list-note {
		font-size: 13px;
		border-top: 1px solid var(--line);
		padding-top: 17px;
	}
	@media (hover: hover) and (pointer: fine) {
		.playback-button:hover:not(:disabled) {
			background: color-mix(in srgb, var(--instrument-accent), white 14%);
		}
		.object-stepper button:hover:not(:disabled) {
			background: #31535d;
		}
		.object-stepper button:active:not(:disabled) {
			background: #42656c;
		}
		.source-link:hover {
			color: white;
		}
		.object-list button:hover {
			background: var(--soft-teal);
		}
		.object-list button:active {
			background: #d7e6e1;
		}
	}
	.compact {
		padding: 24px 28px 12px;
	}
	.compact .visual-context {
		display: block;
		padding-bottom: 14px;
		margin: 4px 0 14px;
	}
	.compact .geometry {
		height: auto;
	}
	.compact .readout {
		margin: 14px 0 8px;
	}
	/* Reserve all catalogue labels at the reader's current font size. */
	.readout > div {
		display: grid;
	}
	.readout-content,
	.readout-reserve {
		grid-area: 1 / 1;
		align-self: end;
	}
	.readout-reserve {
		visibility: hidden;
		pointer-events: none;
	}
	.source-slot {
		display: grid;
		min-width: 0;
	}
	.source-slot > * {
		grid-area: 1/1;
	}
	.source-reserve {
		visibility: hidden;
		pointer-events: none;
	}
	.compact .readout .readout-title {
		font-size: 1.6875rem;
		max-width: none;
	}
	.compact .converted {
		font-size: 1.875rem;
	}
	.compact .instrument-links {
		margin-top: 8px;
	}
	.compact .source-link {
		margin-top: 0;
	}
	.compact .axis-heading {
		margin-bottom: 3px;
	}
	.compact .small-label {
		margin-bottom: 4px;
	}
	.compact .axis-heading label {
		font-size: 13px;
	}
	@media (max-width: 1100px) {
		.full {
			grid-template-columns: minmax(0, 1.3fr) minmax(280px, 0.8fr);
			gap: 28px;
		}
		.visual-context {
			grid-template-columns: 1fr;
			gap: 28px;
		}
		.full .geometry {
			height: auto;
		}
		.object-context p {
			font-size: 16px;
		}
	}
	@media (max-width: 900px) {
		.full {
			display: flex;
			flex-direction: column;
			gap: 18px;
		}
		.full .instrument {
			width: 100%;
		}
		.object-panel {
			display: none;
		}
		.mobile-selection {
			display: flex;
			flex-wrap: wrap;
			align-items: center;
			gap: 8px 14px;
			width: 100%;
		}
		.mobile-selection label {
			font-size: 14px;
			font-weight: 650;
		}
		.mobile-selection select {
			min-height: 48px;
			flex: 1 1 210px;
			min-width: 0;
			max-width: 100%;
			padding: 10px;
			color: var(--ink);
			background: var(--surface);
			border: 1px solid #9bb2b5;
			border-radius: 6px;
			font-size: 16px;
		}
		.full .geometry {
			height: auto;
		}
		.full .readout {
			margin-top: 24px;
		}
	}
	@media (max-width: 600px) {
		.full .readout .readout-title {
			font-size: clamp(23px, 6.92vw, 27px);
		}
		.instrument {
			padding: 22px 18px;
			border-radius: 14px;
		}
		.instrument-top {
			font-size: 0.875rem;
		}
		.readout {
			gap: 18px;
		}
		.readout .readout-title {
			font-size: 27px;
		}
		.converted {
			font-size: 1.5rem;
		}
		.value {
			text-align: left;
		}
		.visual-context {
			grid-template-columns: 1fr;
			gap: 29px;
		}
		.full .geometry {
			height: auto;
		}
		.object-context p {
			font-size: 16px;
		}

		.axis-heading {
			align-items: start;
			flex-wrap: wrap;
		}
		.object-stepper {
			gap: 10px;
		}
		.object-stepper button {
			padding-inline: 13px;
		}
		.compact {
			padding: 18px 18px 10px;
		}
		.compact .geometry {
			height: auto;
		}
		.compact .readout {
			margin-top: 12px;
		}
		.compact .readout .readout-title {
			font-size: 24px;
		}
		.compact .converted {
			font-size: 1.5rem;
		}
		.compact .value {
			text-align: right;
		}
		.compact .small-label {
			font-size: 12px;
		}
		.compact .axis-heading > span {
			font-size: 12px;
		}
	}
	@container (max-width: 485px) {
		.readout,
		.compact .readout {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			justify-items: stretch;
			margin: 14px 0 10px;
			gap: 8px;
		}
		.readout > div {
			min-width: 0;
		}
		.readout-content,
		.readout-reserve {
			display: flex;
			align-items: baseline;
			gap: 4px 12px;
			flex-wrap: wrap;
		}
		.readout-content > .small-label,
		.readout-reserve > .small-label {
			margin: 0;
			font-size: 12px;
		}
		.readout > div:first-child .small-label {
			display: none;
		}
		.readout .value .small-label {
			width: 100%;
		}
		.readout .value,
		.compact .readout .value {
			text-align: left;
		}
		.notation {
			margin: 0;
			font-size: 0.8125rem;
		}
		.readout .readout-title,
		.compact .readout .readout-title {
			font-size: 1.375rem;
		}
		.readout .converted,
		.compact .readout .converted {
			font-size: 1.375rem;
		}
		.object-panel h2 {
			font-size: 1.25rem;
		}
	}
	@container (max-width: 280px) {
		.compact .readout {
			gap: 4px;
			margin-block: 8px 2px;
		}
		.compact .readout .value .small-label {
			font-size: 0.75rem;
		}
		.compact .readout-content,
		.compact .readout-reserve {
			gap: 4px 8px;
		}
	}
	@container (max-width: 15em) {
		.compact .readout-reserve,
		.compact .source-reserve {
			display: none;
		}
		.compact .readout {
			margin-top: 20px;
		}
	}
	@media (max-width: 767px) {
		.full .readout-reserve {
			display: none;
		}
		.full .visual-context {
			padding-bottom: 12px;
			margin-bottom: 16px;
		}
	}
	@media (scripting: none) {
		.full {
			display: block;
		}
		.mobile-selection,
		.object-panel,
		.object-stepper,
		.playback-button,
		input[type='range'] {
			display: none;
		}
	}
</style>
