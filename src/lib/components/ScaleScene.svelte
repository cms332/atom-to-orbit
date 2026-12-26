<script lang="ts">
	import type { Snippet } from 'svelte';
	import { objects, sourceById } from '$lib/data/science';
	import { cameraSlot, scaleArt } from '$lib/data/scale-art';
	import { converted, objectLength } from '$lib/utils/scales';
	import {
		circleSurface,
		sceneFrame,
		sceneReference,
		sceneLength,
		REFERENCE_PIXELS,
		REFERENCE_WIDTH_RATIO,
		SCENE_PADDING,
		SCENE_HEADROOM
	} from '$lib/utils/scale-scene';
	import ScaleGlyph from './ScaleGlyph.svelte';
	import SunGlow from './SunGlow.svelte';
	let { exponent, controls }: { exponent: number; controls?: Snippet } = $props();
	// clientWidth rounds to a whole pixel, which shrinks the SVG on fractional grid tracks.
	let sceneRect = $state<DOMRectReadOnly>();
	let width = $derived(Math.max(200, sceneRect?.width ?? 520));
	let referencePixels = $derived(sceneReference(width));
	let toolsHeight = $state(0);
	let headroom = $derived(controls ? Math.max(SCENE_HEADROOM, toolsHeight + 8) : 0);
	let height = $derived(referencePixels + SCENE_PADDING + headroom);
	let baseline = $derived(referencePixels + 40 + headroom);
	let scale = $derived(referencePixels / 10 ** exponent);
	const pairs = [
		['venus', 'earth'],
		['neptune', 'uranus']
	]
		.map(([first, second]) =>
			objects.findIndex((object, i) => object.id === first && objects[i + 1]?.id === second)
		)
		.filter((i) => i >= 0);
	let frame = $derived(sceneFrame(cameraSlot(objects, exponent), pairs));
	let gap = $derived(Math.min(242, width / 2.24));
	let bodies = $derived(
		objects
			.map((object, index) => ({
				...object,
				companion:
					frame.first !== undefined && (index === frame.first || index === frame.first + 1),
				art: scaleArt[object.id],
				size: sceneLength(object.meters, exponent, referencePixels),
				x: width / 2 + (index - frame.slot) * gap
			}))
			.reverse()
	);
	// Labels appear only while both discs and their measuring lines fit.
	let comparison = $derived.by(() => {
		if (frame.first === undefined) return [];
		const visible = bodies.filter((b) => b.companion);
		return visible.every(
			(b) =>
				b.x - b.size / 2 > 0 &&
				b.x + b.size / 2 < width &&
				b.size > referencePixels * 0.75 &&
				b.size < Math.min(gap - 4, referencePixels * 1.16)
		)
			? visible.reverse()
			: [];
	});
	let difference = $derived(
		comparison.length === 2 ? converted(comparison[1].meters - comparison[0].meters, 3) : ''
	);
	let comparisonLabel = $derived(
		comparison.map((body) => body.nameKo + ' 지름 약 ' + objectLength(body)).join(', ')
	);
</script>

<div
	class="scale-scene"
	bind:contentRect={sceneRect}
	style:--reference-limit={`${REFERENCE_PIXELS}px`}
	style:--reference-width-ratio={REFERENCE_WIDTH_RATIO}
	style:--scene-padding={`${SCENE_PADDING}px`}
	style:--scene-headroom={`${headroom}px`}
>
	<div class="scene-viewport">
		{#if controls}
			<div class="scene-controls" bind:offsetHeight={toolsHeight}>
				{@render controls()}
				{#if difference}
					<span class="difference">지름 차이 <strong>약 {difference}</strong></span>
				{/if}
			</div>
		{/if}
		<svg
			viewBox={`0 0 ${width} ${height}`}
			role="img"
			aria-label={`같은 축척으로 비교하는 굵기·지름·길이·높이. ${comparisonLabel} 그림 속 간격은 실제 거리와 달라요. 시야 너비 ${converted(width / scale)}.`}
			data-testid="scale-scene"
			data-reference-pixels={referencePixels}
			data-headroom={headroom}
		>
			{#each bodies as body (body.id)}
				{#if body.size >= 0.15 && body.size < width * 6}
					{@const drawnWidth = (body.size * body.art.width) / 100}
					{@const drawnHeight = (body.size * body.art.height) / 100}
					{#if body.id === 'sun'}
						<g
							data-testid="sun-glow"
							pointer-events="none"
							aria-hidden="true"
							opacity={(body.companion ? 1 : 1 - frame.strength) *
								Math.min(1, ((referencePixels * 1.8) / body.size) ** 3) *
								Math.max(0, Math.min(1, (width * 6 - body.size) / (width * 3)))}
							transform={`translate(${body.x - body.size / 2} ${baseline - body.size}) scale(${body.size / 100})`}
						>
							<SunGlow />
						</g>
					{/if}
					<g
						data-object={body.id}
						data-length={body.size}
						data-meters={body.meters}
						data-measure-axis={body.art.axis}
						fill={body.art.color}
						opacity={(body.companion ? 1 : 1 - frame.strength) *
							Math.min(1, ((referencePixels * 1.8) / body.size) ** 3) *
							Math.max(0, Math.min(1, (width * 6 - body.size) / (width * 3)))}
						aria-hidden="true"
					>
						{#if body.art.round && body.size > width * 5 && body.size / 2 > Math.max(Math.abs(body.x), Math.abs(width - body.x))}
							<path d={circleSurface(body.size / 2, body.x, baseline, width)} />
						{:else}
							<svg
								x={body.x - drawnWidth / 2}
								y={baseline - drawnHeight}
								width={drawnWidth}
								height={drawnHeight}
								viewBox={`0 0 ${body.art.width} ${body.art.height}`}
								overflow={body.art.allowOverflow ? 'visible' : 'hidden'}
							>
								<ScaleGlyph id={body.id} />
							</svg>
							{#if body.art.axis === 'y'}
								<path
									data-testid="measurement-guide"
									d={`M${body.x - drawnWidth / 2 - 5} ${baseline - drawnHeight}v${body.size}m-3 0h6m-6 ${-body.size}h6`}
									fill="none"
									stroke="#E6BB82"
									stroke-width=".8"
								/>
							{/if}
						{/if}
					</g>
				{/if}
			{/each}
			{#if comparison.length}
				{@const [left, right] = comparison}
				<g class="height-guides" aria-hidden="true" stroke="#bcd4d6" fill="none" stroke-width="1">
					<path
						stroke-dasharray="3 4"
						d={`M${left.x} ${baseline - left.size}h${gap / 2} M${right.x} ${baseline - right.size}h${-gap / 2}`}
					/>
					<path
						stroke="#ffd59f"
						d={`M${left.x + gap / 2} ${baseline - left.size}v${left.size - right.size}m-4 0h8m0 ${right.size - left.size}h-8`}
					/>
				</g>
				{#each comparison as body (body.id)}
					<g class="diameter" transform={`translate(${body.x} ${baseline})`} aria-hidden="true">
						<path
							d={`M${-body.size / 2} 7v7m0 -3.5h${body.size}m0 -3.5v7`}
							fill="none"
							stroke="#a0c0c4"
						/>
						<text y="32" text-anchor="middle">{body.nameKo}</text>
						<text y="49" text-anchor="middle">약 {objectLength(body)}</text>
					</g>
				{/each}
			{:else}
				<g fill="none" stroke="#C2D2D5" stroke-width="1" aria-hidden="true">
					<path
						d={`M12 ${height - 24}H${12 + referencePixels}M12 ${height - 28}V${height - 20}M${12 + referencePixels} ${height - 28}V${height - 20}`}
					/>
				</g>
				<text
					x={20 + referencePixels}
					y={height - 20}
					fill="#C2D2D5"
					font-size="12"
					aria-hidden="true">{converted(Number((10 ** exponent).toPrecision(3)))}</text
				>
			{/if}
		</svg>
	</div>
	<div class="scene-caption">
		{#if comparison.length}<span>같은 비율로 그린 지름</span><span class="pair-sources"
				>자료{#each comparison as body (body.id)}<a
						href={sourceById(body.sourceId).url}
						aria-label={body.nameKo + ' 지름 자료'}>{body.nameKo}</a
					>{/each}</span
			>
		{:else}<span>같은 비율로 비교</span><span
				>화면 너비 약 {converted(Number((width / scale).toPrecision(3)))}</span
			>{/if}
	</div>
</div>

<style>
	.scale-scene {
		min-width: 0;
		container-type: inline-size;
	}
	.scene-viewport {
		position: relative;
		isolation: isolate;
	}
	.scene-viewport::before {
		content: '';
		pointer-events: none;
		position: absolute;
		z-index: -1;
		inset: 0;
		background:
			radial-gradient(circle, #b3d8dd35 0.9px, transparent 1.1px) center / 22px 22px,
			radial-gradient(ellipse 74% 75% at 50% 54%, #1e4853, transparent);
		mask-image:
			linear-gradient(to bottom, transparent, #000 27%, #000 76%, transparent 97%),
			linear-gradient(to right, transparent, #000 10%, #000 90%, transparent);
		mask-composite: intersect;
	}
	.scene-viewport > svg {
		width: 100%;
		height: calc(
			min(var(--reference-limit), 100cqw / var(--reference-width-ratio)) + var(--scene-padding) +
				var(--scene-headroom)
		);
		display: block;
		overflow: hidden;
	}
	.scene-controls {
		position: absolute;
		/* Include the owner's 2px optical correction relative to the heading. */
		left: -12px;
		top: 8px;
		right: 0;
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 4px 8px;
		z-index: 1;
	}
	text {
		font-family: var(--font-mono);
	}
	.difference {
		margin-inline-start: auto;
		overflow-wrap: anywhere;
		color: var(--on-deep-muted);
		font: 500 0.8125rem/1.5 var(--font-sans);
		text-align: end;
		max-width: 100%;
		pointer-events: none;
	}
	.difference strong {
		color: var(--instrument-accent);
		font-size: 1rem;
		display: block;
	}
	.pair-sources {
		display: inline-flex;
		gap: 6px;
		align-items: center;
	}
	.pair-sources a {
		display: inline-flex;
		min-width: 44px;
		min-height: 44px;
		margin-block: -12px;
		justify-content: center;
		align-items: center;
		text-underline-offset: 3px;
	}
	.diameter text {
		font: 700 15px var(--font-sans);
		fill: var(--on-deep);
	}
	.diameter text:last-child {
		font: 550 13px var(--font-sans);
		font-variant-numeric: tabular-nums;
		fill: #ffd59f;
	}
	.scene-caption {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0 6px;
		color: var(--on-deep-muted);
		font-size: 13px;
		line-height: max(20px, 1.5em);
		margin-top: 8px;
	}
	@container (max-width: 380px) {
		.scene-caption {
			font-size: 12px;
		}
		.diameter text:last-child {
			font-size: 12px;
		}
	}
	@container (max-width: 330px) {
		.pair-sources {
			gap: 0;
		}
		.difference strong {
			font-size: 0.875rem;
		}
	}
	@container (max-width: 15em) {
		.scene-caption {
			gap: 8px 14px;
		}
		.pair-sources {
			gap: 10px;
		}
		.pair-sources a {
			margin-block: 0;
		}
	}
	@container (max-width: 285px) {
		.scene-caption {
			font-size: 12px;
		}
		.diameter text:last-child {
			font-size: 11.5px;
		}
	}
</style>
