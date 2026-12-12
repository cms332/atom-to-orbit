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
	takeaway: '‘출발’을 누르고 잠깐 달리다가 ‘차 멈추기’를 눌러 보세요.',
	sourceIds: graphSources.map((s) => s.id),
	sourceNote:
		'도로의 길이와 12초 동안의 운전 계획은 A2O에서 정했어요. 실험에 나오는 거리와 속력은 이 조건으로 계산했어요.',
	sections: [
		{
			title: '차를 멈추면 기록도 멈출까요?',
			text: '차를 멈춘 뒤에 시계를 보세요. 숫자가 계속 커지지요? 그래프의 점도 오른쪽으로 가요. 그런데 아까와 높이가 똑같아요.',
			paragraphs: [
				'그래프에서 오른쪽으로 한 칸씩 가는 건 시간이 흐른다는 뜻이에요. 점이 얼마나 높이 있는지 보면 차가 지금까지 몇 m를 갔는지 알 수 있어요. 이렇게 지나온 길의 길이를 ‘이동 거리’라고 해요.',
				'차가 서 있는 동안에도 시간은 흘러요. 그동안 더 간 거리는 0m예요. 그래서 선이 옆으로 쭉 이어져요. 다시 달리면 선은 어떻게 될까요?'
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
			title: '어느 쪽이 더 빨랐을까요?',
			text: '‘예시 기록 보기’에서 예시 자동차의 처음 4초와 마지막 4초를 비교해 보세요. 두 구간의 가로 폭이 똑같죠? 걸린 시간이 같기 때문이에요.',
			paragraphs: [
				'처음에는 0m에서 8m까지 갔어요. 마지막에는 8m에서 24m까지 갔어요. 마지막 4초에 새로 간 거리는 24m에서 8m를 뺀 16m예요.',
				'같은 시간 동안 8m를 간 차와 16m를 간 차 중 어느 쪽이 더 빠를까요? 16m를 간 쪽이에요. 그 구간의 선도 두 배나 많이 올라갔어요.',
				'그럼 점 하나만 볼까요? 2초에는 4m, 6초에는 8m에 있어요. 6초의 점이 더 높은데도 그때 차는 가만히 서 있어요. 점 양옆의 선을 살펴보면 그 까닭이 보여요.'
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
			text: '‘그래프로 운전하기’를 골라 보세요. 새 그래프의 세로 눈금은 속력, 곧 차가 얼마나 빠르게 달리는지를 나타내요. 여기서는 선을 올리면 차가 더 빨라져요.',
			paragraphs: [
				'먼저 선을 그대로 두고 ‘내 계획대로 출발’을 눌러 보세요. 속력 그래프는 평평한데 이동 거리 그래프는 쭉 올라가요.',
				'이번에는 가운데 선을 0까지 내리고, 마지막 선은 첫 선보다 높여 보세요. 차가 언제 멈출까요? 이동 거리 그래프는 어디에서 가장 가파를까요?'
			],
			keyPoint:
				'평평한 선을 만나면 세로 눈금부터 읽어 보세요. 이동 거리가 그대로인지, 속력이 그대로인지 알 수 있어요.',
			details: {
				title: '속력 그래프가 평평한데 왜 계속 달리나요?',
				paragraphs: [
					'선이 2m/s에서 평평하면 차는 계속 1초에 2m씩 가요. 0m/s에서 평평하면 1초가 지나도 0m를 더 가요. 그때 차는 멈춰 있지요.'
				]
			},
			sourceIds: ['graph-plan']
		},
		{
			title: '4초를 쉬고도 24m까지 갈 수 있을까요?',
			text: '예시 자동차는 처음 4초에 8m를 갔어요. 4초 동안 쉬고 나서 마지막 4초에 16m를 더 갔지요. 모두 더하면 24m예요.',
			paragraphs: [
				'‘그래프로 운전하기’에서 세 구간의 속력을 차례로 4m/s, 0m/s, 2m/s로 정해 보세요. 이번엔 16m에서 쉬었다가 8m를 더 가요. 쉬는 자리는 달라도 도착하는 곳은 같아요.'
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
			title: '둘 다 24m에 있다면 똑같이 달렸을까요?',
			text: '한 차는 12초 내내 2m/s로 달렸어요. 다른 차는 예시 자동차처럼 중간에 4초를 기다렸어요. 두 차 모두 마지막에는 24m에 있어요.',
			paragraphs: [
				'두 차의 거리 기록에서 마지막 점은 딱 겹쳐요. 그런데 8초로 돌아가면 첫 차는 16m, 기다린 차는 아직 8m에 있어요. 마지막 점 하나로는 알 수 없던 이야기가 선에 남아 있지요.'
			],
			keyPoint:
				'이동 거리 그래프에서는 선의 기울기를, 속력 그래프에서는 선의 높이를 보면 언제 빨랐는지 알 수 있어요.',
			details: {
				title: '두 차의 평균 속력은 같을까요?',
				paragraphs: [
					'전체 이동 거리를 걸린 시간으로 나누면 평균 속력이 나와요. 두 차 모두 24m를 12초 동안 갔으니 평균 속력은 2m/s예요. 쉬었던 시간도 12초에 들어가요. 그래서 중간에 멈춘 차도 꾸준히 달린 차와 평균 속력이 같을 수 있어요.'
				]
			},
			sourceIds: ['graph-speed']
		}
	]
};
