<script lang="ts">
	import { onMount } from 'svelte';
	type Question = {
		title: string;
		options: string[];
		correct: number;
		explanation: string;
		hint: string;
	};
	let { heading, label, questions }: { heading: string; label: string; questions: Question[] } =
		$props();
	let ready = $state(false);
	let answers = $state<(number | undefined)[]>([]);
	onMount(() => {
		ready = true;
	});
</script>

<aside class="quiz" aria-label={label}>
	<h2>{heading}</h2>
	{#each questions as question, i (question.title)}
		<fieldset>
			<legend>{question.title}</legend>
			{#if ready}
				{#each question.options as option, j (option)}
					<button type="button" aria-pressed={answers[i] === j} onclick={() => (answers[i] = j)}
						>{option}</button
					>
				{/each}
				<p role="status">
					{answers[i] === undefined
						? ''
						: answers[i] === question.correct
							? '맞아요. ' + question.explanation
							: question.hint}
				</p>
			{:else}
				<details>
					<summary>생각한 뒤 정답 보기</summary>
					<p>{question.explanation}</p>
				</details>
			{/if}
		</fieldset>
	{/each}
</aside>

<style>
	.quiz {
		background: var(--soft-teal);
		padding: clamp(16px, 4vw, 24px);
		border-radius: 10px;
		margin-block: 32px;
	}
	h2 {
		font-size: 22px;
		margin: 0 0 20px;
	}
	fieldset {
		padding: 0;
		margin: 0;
		border: 0;
		min-width: 0;
	}
	fieldset + fieldset {
		margin-top: 24px;
	}
	legend {
		padding: 0;
		margin-bottom: 6px;
		font-weight: 650;
	}
	button {
		display: block;
		width: 100%;
		text-align: left;
		font: inherit;
		font-size: 15px;
		color: var(--ink);
		background: transparent;
		border: 1px solid var(--teal);
		border-radius: 5px;
		min-height: 44px;
		padding: 8px 12px;
		margin-top: 6px;
		cursor: pointer;
	}
	button[aria-pressed='true'] {
		color: white;
		background: var(--teal);
	}
	p {
		font-size: 15px;
		margin: 8px 0 0;
	}
	p:empty {
		margin: 0;
	}
	summary {
		cursor: pointer;
		padding-block: 10px;
	}
</style>
