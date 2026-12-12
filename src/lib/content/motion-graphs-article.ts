import type { ScienceSource } from '../data/science';
import type { Article } from './articles';

export const graphSources: ScienceSource[] = [
	{
		id: 'graph-distance',
		label: 'OpenStax · Physics 2.1, Relative Motion, Distance, and Displacement',
		url: 'https://openstax.org/books/physics/pages/2-1-relative-motion-distance-and-displacement',
		basis:
			'이동 거리는 실제로 지나온 길의 길이예요. 여기서는 차가 0m에서 오른쪽으로만 가므로 도로의 눈금으로 이동 거리를 읽을 수 있어요.'
	},
	{
		id: 'graph-speed',
		label: 'OpenStax · Physics 2.2, Speed and Velocity',
		url: 'https://openstax.org/books/physics/pages/2-2-speed-and-velocity',
		basis:
			'일정한 속력으로 갈 때 시간과 이동 거리가 어떻게 이어지는지, 전체 주행의 평균 속력은 어떻게 구하는지 설명해요.'
	},
	{
		id: 'graph-slope',
		label: 'OpenStax · Physics 2.3, Position vs. Time Graphs',
		url: 'https://openstax.org/books/physics/pages/2-3-position-vs-time-graphs',
		basis:
			'위치와 시간을 그린 그래프에서 기울기로 움직임을 읽는 법을 다뤄요. 이 실험에서는 차가 한 방향으로만 가는 경우에 적용했어요.'
	},
	{
		id: 'graph-plan',
		label: 'OpenStax · Physics 2.4, Velocity vs. Time Graphs',
		url: 'https://openstax.org/books/physics/pages/2-4-velocity-vs-time-graphs',
		basis:
			'속도와 시간을 그린 그래프에서 수평선과 선 아래 넓이의 뜻을 설명해요. 한 방향으로만 달릴 때는 속력과 시간을 곱해 간 거리를 구할 수 있어요.'
	}
].map((source) => ({ ...source, accessedAt: '2026-12-12' }));

export const graphArticle: Article = {
	slug: 'how-to-read-motion-graphs',
	date: '2026-12-12',
	title: '그래프만 보고 자동차의 움직임을 알아맞힐 수 있을까?',
	category: '힘과 운동',
	categoryId: 'force-and-motion',
	diagram: 'motion-graphs',
	intro:
		'작은 자동차를 달리게 해 보세요. 차가 움직이면 그래프에 선이 그려져요. 나중에 그 선만 보고도 차가 언제 멈췄는지 알 수 있을까요?',
	takeaway: '‘출발’을 누르고 잠깐 달리다가 ‘차 멈추기’를 눌러 보세요. 그래프의 점은 어디로 가나요?',
	sourceIds: graphSources.map((s) => s.id),
	sourceNote:
		'도로의 길이와 12초 동안의 운전 계획은 A2O에서 정했어요. 실험에 나오는 거리와 속력은 이 조건으로 계산했어요.',
	sections: [
		{
			title: '차를 멈추면 기록도 멈출까요?',
			text: '‘차 멈추기’를 누르면 차는 서 있어요. 그런데 ‘지난 시간’의 숫자는 계속 커지고, 그래프에는 옆으로 선이 그어져요.',
			paragraphs: [
				'이 그래프는 왼쪽에서 오른쪽으로 읽어요. 아래쪽 눈금은 출발한 뒤 몇 초가 지났는지 알려 줘요. 왼쪽 눈금은 차가 지금까지 몇 m를 갔는지, 곧 ‘이동 거리’를 알려 줘요.',
				'예를 들어 차가 8m에서 멈추면 1초 뒤에도, 2초 뒤에도 이동 거리는 8m예요. 그래서 점이 8m 눈금을 따라 옆으로만 움직여요.'
			],
			details: {
				title: '선이 올라가면 차가 언덕을 오르는 걸까요?',
				paragraphs: [
					'위쪽 도로를 보세요. 처음부터 끝까지 평평해요. 그 위에서 8m를 달렸다면 그래프의 점은 8m 눈금에 있어요. 차가 땅에서 8m나 떠 있다는 뜻은 아니에요.'
				]
			},
			sourceIds: ['graph-distance', 'graph-slope']
		},
		{
			title: '선이 더 높은 곳에서 차가 더 빨랐을까요?',
			text: '‘예시 기록 보기’에서 ‘완성 기록 보기’를 누르세요. 그래프의 첫 칸을 누르면 2초가 지났을 때의 모습이 보여요. 차는 4m 지점을 지나고 있어요.',
			paragraphs: [
				'이번엔 가운데 칸을 눌러 보세요. 6초에는 8m에 있어요. 아까보다 점은 높은데 차는 멈춰 있네요. 얼마나 빨리 달렸는지 알려면 점 양옆의 선을 살펴봐야 해요.',
				'처음 4초에 8m를 간 뒤 4초 동안 쉬었어요. 마지막 4초에는 8m에서 24m까지 달렸어요. 마지막에 더 간 거리는 24m에서 8m를 뺀 16m예요.',
				'마지막 4초에는 처음 4초보다 두 배나 멀리 갔어요. 그래프에서도 마지막 선이 처음 선보다 더 가파르게 올라가요.'
			],
			keyPoint:
				'선이 얼마나 가파른지를 ‘기울기’라고 해요. 이동 거리 그래프에서는 선이 가파를수록 차가 빨라요.',
			details: {
				title: '2m/s는 무슨 뜻인가요?',
				paragraphs: [
					'‘초속 2미터’라고 읽어요. 1초에 2m씩 가는 빠르기예요. 이대로 2초를 가면 4m, 3초를 가면 6m, 4초를 가면 8m예요.',
					'거꾸로 4초 동안 8m를 갔다면 8을 4로 나누면 돼요. 1초에 평균 2m씩 간 셈이지요.'
				]
			},
			sourceIds: ['graph-speed', 'graph-slope']
		},
		{
			title: '그래프로 자동차를 움직여 볼까요?',
			text: '‘그래프로 운전하기’를 고르면 그래프가 두 개 보여요. 위 그래프는 차의 빠르기인 ‘속력’을 정하는 곳이에요. 아래 그래프는 차가 간 거리를 기록하는 곳이에요.',
			paragraphs: [
				'처음에는 위 그래프의 선이 2m/s에 있어요. 1초에 2m씩 가라는 뜻이에요. 그대로 ‘내 계획대로 출발’을 누르면 위의 선은 평평한데 아래의 선은 쭉 올라가요.',
				'이번에는 가운데 4초의 속력을 ‘−’로 0까지 낮춰 보세요. 마지막 4초는 ‘＋’로 4m/s까지 올리고 다시 출발해 보세요. 아까 본 예시 기록과 같은 선이 그려져요.'
			],
			keyPoint:
				'이동 거리 그래프에서 평평한 선은 차가 멈췄다는 뜻이에요. 속력 그래프에서 평평한 선은 빠르기가 그대로라는 뜻이에요.',
			details: {
				title: '속력 그래프가 평평한데 왜 계속 달리나요?',
				paragraphs: [
					'선이 2m/s에서 평평하면 차는 계속 1초에 2m씩 가요. 0m/s에서 평평하면 1초가 지나도 0m를 더 가요. 그때 차는 멈춰 있지요.'
				]
			},
			sourceIds: ['graph-plan']
		},
		{
			title: '먼저 빨리 달리면 어디에서 쉴까요?',
			text: '예시 자동차는 8m를 달려서 쉬었어요. 이번에는 처음에 더 빨리 달리고, 나중에 천천히 달려 보면 어떨까요?',
			paragraphs: [
				'‘그래프로 운전하기’에서 세 구간을 차례로 4m/s, 0m/s, 2m/s로 바꿔 보세요. 이번엔 16m에서 쉬었다가 8m를 더 가요. 쉬는 자리는 달라도 두 차 모두 12초 만에 24m에 도착해요.'
			],
			details: {
				title: '출발하기 전에 어디까지 갈지 알 수 있나요?',
				paragraphs: [
					'같은 빠르기로 달릴 때는 속력에 시간을 곱하면 그동안 간 거리가 나와요. 예를 들어 처음 4초를 2m/s로 달리면 8m를 가요. 그다음 4초는 기다리니까 0m, 마지막 4초를 4m/s로 달리면 16m를 더 가요.',
					'세 구간에서 간 거리를 더해 볼까요? 8m + 0m + 16m, 모두 24m예요.'
				]
			},
			sourceIds: ['graph-speed', 'graph-plan']
		},
		{
			title: '마지막 점 하나로는 알 수 없는 것',
			text: '12초 동안 24m를 간 차가 또 있어요. 처음부터 끝까지 1초에 2m씩 달린 차예요. 한 번도 쉬지 않았지요.',
			paragraphs: [
				'이 차와 중간에 쉬었던 예시 자동차의 마지막 점은 딱 겹쳐요. 그런데 8초로 돌아가면 쉬지 않은 차는 16m, 예시 자동차는 아직 8m에 있어요. 그동안 어떻게 달렸는지 선에 다 남아 있지요.'
			],
			keyPoint:
				'이동 거리 그래프에서는 선의 기울기를, 속력 그래프에서는 선의 높이를 보면 언제 빨랐는지 알 수 있어요.',
			details: {
				title: '두 차의 평균 속력은 같을까요?',
				paragraphs: [
					'두 차 모두 12초 동안 24m를 갔어요. 쉬었던 시간까지 넣어서 1초에 몇 m씩 간 셈인지 알아볼까요?',
					'전체 이동 거리 24m를 걸린 시간 12초로 나누면 2m/s예요. 이렇게 구한 ‘평균 속력’은 두 차가 같아요.'
				]
			},
			sourceIds: ['graph-speed']
		}
	]
};
