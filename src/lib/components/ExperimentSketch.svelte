<script lang="ts">
	import type { Article } from '$lib/content/articles';
	let { diagram }: { diagram: Article['diagram'] } = $props();
</script>

<!-- Illustrations for the jump links. Measurements belong to the experiment. -->
{#snippet world(x: number, y: number, r: number)}
	<g transform={`translate(${x} ${y}) scale(${r / 16})`} stroke="none">
		<circle r="16" fill="#4a98a6" />
		<path d="M-13-7Q-6-18 4-14L1-10-3-9-4-3-9-4ZM1-4 9-3 12 2 6 10 2 11 1 6-3 2Z" fill="#b3d6b0" />
		<circle r="16" stroke="#bde2de" />
	</g>
{/snippet}
{#snippet moon(x: number, y: number, r: number)}
	<g transform={`translate(${x} ${y}) scale(${r / 10})`} stroke="none">
		<circle r="10" fill="#e2daca" />
		<path d="M3-9A10 10 0 0 1-3 9Q10 6 3-9" fill="#b7b4a9" />
		<circle cx="-3" cy="-3" r="2.5" fill="#ada99f" /><circle cx="1" cy="4" r="1.6" fill="#ada99f" />
	</g>
{/snippet}
{#snippet wheels()}
	{#each [-11, 11] as x (x)}
		<circle cx={x} cy="6" r="4" stroke="#f6ecda" fill="#102832" />
	{/each}
{/snippet}
{#snippet sun(x: number, y: number)}
	<g transform={`translate(${x} ${y})`} stroke="#ffd29a">
		<circle r="8.5" fill="#ffd29a" />
		{#each Array(12).keys() as i (i)}<path d="M0-11v-3" transform={`rotate(${i * 30})`} />{/each}
	</g>
{/snippet}

<svg
	width="144"
	height="72"
	viewBox="0 0 144 72"
	fill="none"
	stroke="#9ac6c9"
	stroke-linecap="round"
	stroke-linejoin="round"
	stroke-width="1.6"
	aria-hidden="true"
	focusable="false"
>
	{#if diagram === 'siren'}
		<path d="M-1 24h146v28H-1" fill="#27464f" stroke="none" />
		<path d="M0 39h144" stroke-dasharray="7 7" />
		{#each [0, 1, 2, 3, 4, 5] as n (n)}
			<circle cx={64 - n * 7} cy="37" r={27 + n * 13} stroke-width="1.1" stroke="#ffc784" />
		{/each}
		<g transform="translate(64 37)">
			<path d="M-18 4V-11h25l5 6 6 2v7Z" fill="#fff1d8" stroke="#fff1d8" />
			<path d="M6-9h1l5 6H6Z" fill="#296b74" stroke="#296b74" />
			<path d="M-12-4h8m-4-4v8" stroke="#287880" stroke-width="3" />
			<path d="M-6-14h6" stroke="#f5a36a" stroke-width="4" />
			{@render wheels()}
		</g>
	{:else if diagram === 'raindrop'}
		<g fill="#8bc7c9" stroke="#d2f1e8">
			<circle cx="24" cy="37" r="7" />
			<ellipse cx="61" cy="37" rx="14.4" ry="12.9" />
			<path d="M87 42c0-12 10-22 22-22s22 10 22 22c0 10-44 10-44 0Z" />
		</g>
		<path d="M21 35l1-1m33-2 4-2m39 2q3-4 8-5" stroke="#fff" stroke-width="2.8" />
	{:else if diagram === 'moon-drive'}
		<path d="M18 48h110M18 51v-6m110 6v-6" />
		{@render world(22, 27, 14)}
		{@render moon(121, 27, 8)}
		<g transform="translate(73 38)">
			<path d="M-19 3v-8l6-2 5-7H6l6 8 7 2v7Z" fill="#ffc889" stroke="#ffc889" />
			<path d="M-10-6l4-6H5l4 6Z" stroke="none" fill="#245b67" />
			{@render wheels()}
		</g>
	{:else if diagram === 'space-sound'}
		{#each [31, 113] as x (x)}
			<g transform={`translate(${x} 36)`} stroke="#ffcf94">
				<circle cy="-14" r="3" />
				<path d="M-13 10Q-9 4-9-4a9 9 0 0 1 18 0Q9 4 13 10Z" fill="#f6c181" />
				<path d="M-4 13q4 7 8 0" />
			</g>
		{/each}
		{#each [53, 58, 63, 72, 81, 86, 91] as x (x)}
			<path d={`M${x} 24v24`} stroke-dasharray="0.4 5.5" stroke-width="2.6" />
		{/each}
	{:else if diagram === 'drinking-straw' || diagram === 'motion'}
		<path d="M46 20l5 39h42l5-39" />
		<path
			d={diagram === 'motion' ? 'M49 39l46-12-4 30H53Z' : 'M50 36h44l-3 21H53Z'}
			fill="#5badb4"
			stroke="none"
		/>
		{#if diagram === 'motion'}
			<path
				d="M49 39l46-12M16 34h20m-5-5 5 5-5 5m-8 5h12M108 20h19m-5-5 5 5-5 5"
				stroke="#ffcf94"
			/>
		{:else}
			<path d="M75 51V10h28" stroke="#f0ddbc" stroke-width="9" />
			<path d="M75 51V18" stroke="#5badb4" stroke-width="5" />
			<path d="M58 14v13m-4-4 4 4 4-4" stroke="#ffcf94" />
		{/if}
	{:else if diagram === 'ball-orbit'}
		<ellipse cx="71" cy="36" rx="42" ry="28" transform="rotate(-12 71 36)" stroke="#ffc481" />
		<circle cx="100" cy="12" r="4" stroke="none" fill="#ffc481" />
		{@render world(41, 42, 11)}
	{:else if diagram === 'train-jump'}
		<path d="M0 60h144M12 50h120v-31q0-7-7-7H12Z" fill="#214953" />
		<path d="M20 43V20h69v23Zm80 0V20h22v23Z" stroke="#78b9b7" />
		<path d="M31 42Q55 2 79 42" stroke="#ffcb8b" stroke-dasharray="3 4" />
		<circle cx="55" cy="22" r="4" fill="#ffcb8b" stroke="none" />
		<path d="M55 27v8m-5-8 5 4 5-4m-9 12 4-4 4 4" stroke="#fff1d8" stroke-width="2" />
		<circle cx="30" cy="55" r="4" /><circle cx="112" cy="55" r="4" />
	{:else if diagram === 'submarine'}
		<path d="M0 19q8-5 16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0" />
		<path d="M23 42l-9-7v17l9-9M23 43c10-17 76-17 83 0-7 17-73 17-83 0Z" fill="#71b2b3" />
		<path d="M46 32l5-6h15l5 6M24 42c10-16 71-16 81 0Z" stroke="#ffd49f" fill="#ffd49f" />
		<path d="M121 23v34m-5-29 5-5 5 5m-10 24 5 5 5-5" stroke="#ffd49f" />
		{#each [43, 56, 69, 82] as x (x)}<circle
				cx={x}
				cy="42"
				r="3"
				stroke="#daede7"
				fill="#14373e"
			/>{/each}
	{:else if diagram === 'gravity-jump'}
		{#each [42, 14, 32] as y, i (y)}
			<g transform={`translate(${i * 44 + 28} ${y})`}>
				<circle r="6" fill="#fff1d8" />
				<path d="M-3 0h6" stroke="#214953" stroke-width="3.6" />
				<path d="M-4 7h8v7h-8Z" fill="#ffd49f" stroke="none" />
				<path d="M-3 13v5m6-5v5m-8-10-3 4M5 8l3 4" stroke="#fff1d8" stroke-width="2.5" />
			</g>
		{/each}
		<path d="M9 62h126M50 10v48M94 10v48" stroke-dasharray="2 4" />
	{:else if diagram === 'thunder'}
		<path d="M23 25a9 9 0 1 1 8-15 13 13 0 0 1 22 2 7 7 0 0 1 1 14Z" fill="#9ac6c9" />
		<path d="M34 25l-8 15h9l-5 17 18-23h-9l6-9Z" fill="#ffd49f" stroke="none" />
		<path d="M56 32q8 9 0 18m12-24q14 15 0 30m12-36q19 20 0 42M112 55V24l15 5-15 6" />
	{:else if diagram === 'winter-days' || diagram === 'sky-colors'}
		<path d="M9 54h126M22 50Q65-26 122 50" stroke-dasharray="3 4" />
		{#if diagram === 'winter-days'}<path d="M41 50q30-35 60 0" />{@render sun(71, 33)}
		{:else}{@render sun(45, 21)}<circle cx="112" cy="46" r="7" fill="#f3a271" stroke="none" />{/if}
		<path d="M0 61q36-18 75-6t69-5v22H0Z" stroke="none" fill="#50837f" />
	{:else if diagram === 'floating'}
		<path d="M15 10h48v44H15Zm66 10h48v44H81Z" fill="#244c56" />
		<path d="M39 22v16m66-6v19" stroke-dasharray="2 4" />
		<circle cx="39" cy="44" r="6" stroke="none" fill="#ffd59f" />
		<circle cx="105" cy="32" r="6" stroke="none" fill="#ffd59f" />
	{:else if diagram === 'moon-face'}
		<circle cx="72" cy="36" r="29" stroke-dasharray="2 4" />
		{@render world(72, 36, 13)}{@render moon(101, 36, 10)}
		<path d="M91 36l7-4v8Z" fill="#b74923" stroke="none" />
	{:else if diagram === 'starlight'}
		{@render sun(24, 36)}{@render world(118, 36, 13)}
		<path d="M41 36h65" stroke-dasharray="3 5" />
		<path d="M40 36h31" stroke="#ffcb8b" stroke-width="2" />
		<circle cx="71" cy="36" r="4" fill="#fff4d4" stroke="#ffc481" />
	{:else if diagram === 'atomic-space'}
		<circle cx="45" cy="33" r="21" stroke="#bde2de" stroke-width="3" />
		<path d="M60 48l14 13" stroke="#bde2de" stroke-width="6" />
		<path d="M45 33h85M45 25v16m85-16v16" stroke-dasharray="3 4" />
		<circle cx="45" cy="33" r="5" fill="#ffc481" stroke="none" />
	{:else if diagram === 'moon'}
		<g transform="translate(28 36) rotate(-15)" stroke="#4b4541">
			<circle r="19" fill="#efad6e" />
			<path d="M0-19v38M-19 0h38M-13-13q14 13 0 26M13-13q-14 13 0 26" />
		</g>
		<path d="M52 36h51" stroke-dasharray="3 4" />
		<circle cx="114" cy="36" r="5.2" stroke="none" fill="#d5e390" />
	{:else if diagram === 'atom'}
		<circle cx="45" cy="36" r="23" stroke="none" fill="#fff6e8" />
		<path d="M28 32q3-10 13-12" stroke="#b7cbc7" stroke-width="3" />
		{@render moon(100, 36, 21)}
	{/if}
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: auto;
	}
</style>
