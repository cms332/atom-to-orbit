<script lang="ts">
	import { jumpAt, type JumpTrajectory } from '$lib/data/gravity-jump';
	let {
		paths,
		time,
		compact = false
	}: { paths: JumpTrajectory[]; time: number; compact?: boolean } = $props();
</script>

<div
	class="scene"
	class:compact
	aria-label="지구, 달, 화성의 발밑 높이를 같은 눈금으로 비교한 그림"
	role="group"
>
	<div class="axis" aria-hidden="true">
		{#each [0, 1, 2, 3, 4] as tick (tick)}
			<span style:--tick={tick}>{tick}m</span>
		{/each}
	</div>
	{#each paths as path (path.id)}
		{@const pos = jumpAt(path, time)}
		<div class="world" data-world={path.id}>
			<div class="arena">
				<div class="phase">{pos.phase}</div>
				{#each [0, 1, 2, 3, 4] as tick (tick)}
					<i class="tick" style:--tick={tick} aria-hidden="true"></i>
				{/each}
				<div class="ground" aria-hidden="true">
					<svg viewBox="0 0 160 18" preserveAspectRatio="none" width="100%" height="100%">
						{#if path.id === 'earth'}
							<path
								d="M0 2h160M11 6l3 2 4-3m34 7 7-1m37-6 4 2 4-3m28 9 7-1"
								stroke="#578474"
								fill="none"
							/>
						{:else if path.id === 'moon'}
							<g fill="#85939d"
								><ellipse cx="21" cy="8" rx="10" ry="2" /><ellipse
									cx="98"
									cy="5"
									rx="6"
									ry="1.4"
								/><ellipse cx="137" cy="13" rx="12" ry="2" /></g
							>
						{:else}
							<path d="m12 8 4-4 6 2 3 3zm52 4 6-2 4 2zm47-5 5-3 4 4z" fill="#a96850" /><path
								d="m0 14 28-1m91 1 41-2"
								stroke="#b9795d"
							/>
						{/if}
					</svg>
				</div>
				<div class="jumper" style:--height={pos.meters} data-height={pos.meters} aria-hidden="true">
					<svg viewBox="0 0 52 80" width="100%" height="100%">
						<g stroke="#294852" stroke-width="1.8" stroke-linejoin="round">
							<rect x="10" y="26" width="11" height="25" rx="3" fill="#86a7a7" />
							<path d="m17 50 9 1-2 22-8 1zm11 1 9-1 1 24-8-1z" fill="#d8e6df" />
							<path d="m17 71 8-1-1 8H11v-3zm13-1 8 1 4 4v3H30z" fill="#45616a" />
							<path d="m17 31 4-3 13 1 4 5-1 18q-10 5-22 0z" fill="#f7f3de" />
							<path d="m16 32 5 4-9 15-5-3zm21-1-5 6 10 13 5-4z" fill="#edf0df" />
							<path d="m7 45 7 4-2 3q-2 2-5 0l-2-2zm33 3 6-5 3 4-2 4-4 1z" fill="#d3aa7b" />
							<circle cx="26" cy="17" r="15" fill="#f6f2df" />
							<rect x="14.5" y="10.5" width="23" height="14" rx="6.5" fill="#345e68" />
						</g>
						<path
							d="M18 16q1-3 4-3h7"
							fill="none"
							stroke="#b6dddd"
							stroke-width="1.9"
							stroke-linecap="round"
						/>
						<rect x="21" y="36.5" width="11" height="6.5" rx="1.2" fill="#426773" />
						<circle cx="24" cy="40" r="1.2" fill="#edbd80" /><path
							d="M27 40h3m-13 6h18m-17 18h6m7 0h6"
							stroke="#8da4a5"
							stroke-width="1.5"
						/>
						<path d="M11 79h13m6 0h12" stroke="#294852" stroke-width="2" />
					</svg>
				</div>
			</div>
			<strong>{path.name}</strong>
		</div>
	{/each}
</div>

<style>
	.scene {
		--meter: clamp(48px, 7vw, 62px);
		--soil: 17px;
		--air: calc(var(--meter) * 5.4);
		display: grid;
		grid-template-columns: 27px repeat(3, minmax(0, 1fr));
		gap: 5px;
		align-items: start;
	}
	.axis,
	.arena {
		height: calc(var(--air) + var(--soil));
		position: relative;
	}
	.axis span {
		position: absolute;
		right: 1px;
		bottom: calc(var(--soil) + var(--meter) * var(--tick));
		transform: translateY(50%);
		font: 12px/1 monospace;
		color: #e0ebe8;
	}
	.arena {
		border-radius: 10px 10px 0 0;
		overflow: hidden;
		background: var(--sky);
	}
	.world[data-world='earth'] {
		--sky: #dfede7;
		--land: #86b09b;
	}
	.world[data-world='moon'] {
		--sky: #e2e6eb;
		--land: #a9b2b8;
	}
	.world[data-world='mars'] {
		--sky: #f4e5d7;
		--land: #ce9374;
	}
	.world {
		text-align: center;
		min-width: 0;
	}
	.world strong {
		display: block;
		margin-top: 6px;
		font-size: 16px;
		color: #f2f6ef;
	}
	.phase {
		position: relative;
		z-index: 1;
		display: inline-block;
		line-height: 1.5;
		padding: 5px 0 0;
		font-size: clamp(12px, 1.5vw, 14px);
		color: #294953;
		font-weight: 650;
	}
	.tick {
		position: absolute;
		inset-inline: 0;
		bottom: calc(var(--soil) + var(--meter) * var(--tick));
		border-top: 1px dashed #94a9ab;
	}
	.ground {
		position: absolute;
		inset: auto 0 0;
		height: var(--soil);
		background: var(--land);
	}
	.jumper {
		position: absolute;
		left: 50%;
		width: calc(var(--meter) * 0.78);
		height: calc(var(--meter) * 1.2);
		bottom: calc(var(--soil) + var(--meter) * var(--height));
		transform: translateX(-50%);
	}
	.jumper svg,
	.ground svg {
		display: block;
	}
	.scene.compact {
		--meter: 22px;
		--soil: 8px;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 3px;
		max-width: 380px;
		margin: auto;
	}
	.compact .axis,
	.compact .phase {
		display: none;
	}
	.compact .world strong {
		font-size: 12px;
		margin-top: 3px;
	}
	@media (max-width: 460px) {
		.scene:not(.compact) {
			grid-template-columns: 23px repeat(3, minmax(0, 1fr));
			gap: 3px;
		}
		.axis span {
			font-size: 11px;
		}
		.world strong {
			font-size: 14px;
		}
	}
</style>
