<script lang="ts">
	const captions = [
		'수도꼭지에 매달려 있어요.',
		'물방울의 목이 가늘어져요.',
		'목이 끊어져 떨어져요.'
	];
</script>

<figure class="faucet" aria-label="수도꼭지에서 방울이 떨어지는 세 장면">
	{#each captions as caption, i (caption)}
		<div>
			<svg viewBox="0 0 160 132" aria-hidden="true">
				<path d="M18 8H73Q89 8 89 24V31H69V27H18Z" fill="#739293" />
				<path d="M18 11H73Q84 11 85 19" fill="none" stroke="#b5cbca" stroke-width="2" />
				<rect x="66" y="28" width="26" height="7" rx="2.5" fill="#b7c9c7" />
				<g fill="#88c9cd" stroke="#c0e7e4" stroke-width="1.2">
					{#if i === 0}<path d="M70 35C72 44 66 47 66 56C66 73 92 73 92 56C92 47 86 44 88 35Z" />
					{:else if i === 1}<path
							d="M70 35C75 40 78 43 78 51C78 62 64 68 64 78C64 99 94 99 94 78C94 68 80 62 80 51C80 43 83 40 88 35Z"
						/>
					{:else}<path d="M70 35Q79 46 88 35Z" /><ellipse cx="79" cy="99" rx="15.2" ry="14" />{/if}
				</g>
			</svg>
			<p>{caption}</p>
		</div>
	{/each}
</figure>

<style>
	.faucet {
		margin: 24px 0;
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 10px;
	}
	.faucet div {
		background: #15373f;
		color: #e2efea;
		border-radius: 7px;
		padding: 8px 12px 12px;
	}
	.faucet svg {
		display: block;
		width: 100%;
		height: 125px;
	}
	.faucet p {
		color: inherit;
		font-size: 14px;
		line-height: 1.6;
		margin: 5px 0;
		text-align: center;
	}
	@media (max-width: 600px) {
		.faucet {
			grid-template-columns: 1fr;
		}
		.faucet div {
			display: flex;
			align-items: center;
			gap: 8px;
		}
		.faucet svg {
			height: 77px;
			width: 90px;
		}
		.faucet p {
			text-align: left;
		}
	}
</style>
