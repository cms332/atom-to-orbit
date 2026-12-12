<script lang="ts">
	import ArticleQuiz from './ArticleQuiz.svelte';
	const questions = [
		{
			title: '한 모금 빨 때 무엇이 달라질까요?',
			options: ['컵 바깥의 공기 압력이 높아져요.', '빨대 위쪽의 공기 압력이 낮아져요.'],
			correct: 1,
			explanation: '바깥 공기는 계속 같은 세기로 누르고, 입 안과 빨대 위쪽의 압력이 낮아져요.',
			hint: '컵은 그대로 두었어요. 입을 댄 곳을 생각해 보세요.'
		},
		{
			title: '물이 올라온 뒤 입을 떼면 어떻게 될까요?',
			options: ['빨대 속 물이 컵 수면 높이로 내려와요.', '물이 빨대를 따라 더 높이 올라가요.'],
			correct: 0,
			explanation:
				'빨대 위쪽이 다시 바깥 공기에 열려요. 양쪽 압력이 같아져서 두 물 표면의 높이도 같아져요.',
			hint: '위쪽이 다시 열리면 두 곳의 공기 압력은 어떻게 될까요?'
		}
	];
</script>

<ArticleQuiz heading="한 모금을 떠올려 봐요" label="빨대 이야기 확인 문제" {questions} />
