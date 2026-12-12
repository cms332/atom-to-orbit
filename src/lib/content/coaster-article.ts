import type { ScienceSource } from '../data/science';
import type { Article } from './articles';

export const coasterSources: ScienceSource[] = [
	{
		id: 'coaster-ride',
		label: 'OpenStax · Physics 9.2, Mechanical Energy and Conservation of Energy',
		url: 'https://openstax.org/books/physics/pages/9-2-mechanical-energy-and-conservation-of-energy',
		basis: '롤러코스터가 내려가고 올라갈 때 위치 에너지와 운동 에너지가 어떻게 바뀌는지 보여 줘요.'
	},
	{
		id: 'coaster-path',
		label: 'OpenStax · University Physics 8.2, Conservative and Non-Conservative Forces',
		url: 'https://openstax.org/books/university-physics-volume-1/pages/8-2-conservative-and-non-conservative-forces',
		basis:
			'중력이 한 일은 높이 차이로 알 수 있어요. 마찰이 한 일을 구하려면 어떤 길을 지나왔는지도 알아야 해요.'
	},
	{
		id: 'coaster-energy',
		label: 'OpenStax · University Physics 8.3, Conservation of Energy',
		url: 'https://openstax.org/books/university-physics-volume-1/pages/8-3-conservation-of-energy',
		basis: '마찰이 있을 때도 열로 바뀐 에너지까지 포함해 전체 에너지의 변화를 계산할 수 있어요.'
	}
].map((source) => ({ ...source, accessedAt: '2026-12-12' }));

export const coasterArticle: Article = {
	slug: 'how-high-can-a-roller-coaster-go',
	date: '2026-12-12',
	title: '롤러코스터는 어디까지 올라갈 수 있을까?',
	category: '힘과 운동',
	categoryId: 'force-and-motion',
	diagram: 'coaster',
	intro: '4m 높이에 작은 차가 기다리고 있어요. 건너편 언덕을 출발점보다 더 높이면 어떻게 될까요?',
	takeaway: '먼저 차를 놓아 보세요. 어디에서 가장 빨라질까요?',
	sourceIds: coasterSources.map((s) => s.id),
	sourceNote:
		'레일 모양과 마찰의 세기는 두 실험을 비교하려고 A2O에서 정했어요. 높이와 빠르기, 에너지 수치는 이 레일에서 계산한 값이에요.',
	sections: [
		{
			title: '차가 깃발보다 높이 올라갈까요?',
			text: '깃발이 있는 곳은 바닥에서 4m 높이예요. 여기서 가만히 놓아준 차는 내려가면서 점점 빨라져요. 마찰이 없을 때는 바닥에서 가장 빠르지요.',
			paragraphs: [
				'건너편 언덕을 오를 때는 점점 느려져요. 그래도 3m 꼭대기에서는 아직 달리고 있어서 언덕을 훌쩍 넘어가요.',
				'‘언덕 바꾸기’에서 4.5m 언덕을 골라 보세요. 차가 잠깐 멈춘 곳에서 왼쪽으로 점선을 따라가면 어디에 닿나요? 바로 출발 깃발이에요!',
				'이 순간을 보려고 그림을 멈췄어요. 시간이 계속 흐르면 차는 비탈을 따라 다시 내려와요.'
			],
			keyPoint:
				'처음에 밀어 주지 않고 도중에 모터도 쓰지 않으면, 마찰이 없어도 출발한 높이보다 더 올라갈 수는 없어요.',
			details: {
				title: '더 가파르게 내려오면 더 높이 올라갈 수 있나요?',
				paragraphs: [
					'마찰이 없을 때 같은 높이에서 가만히 놓아준 차 두 대를 떠올려 보세요. 한쪽 길이 더 가파르면 바닥에 닿는 시간은 다를 수 있어요. 그래도 똑같은 높이만큼 내려왔다면 두 차의 빠르기는 같아요.',
					'마찰이 있으면 길을 얼마나 멀리 달렸는지도 중요해요. 같은 힘으로 움직임을 방해해도 더 긴 길을 달릴수록 열로 바뀌는 에너지가 많아지거든요.'
				]
			},
			sourceIds: ['coaster-ride', 'coaster-path']
		},
		{
			title: '바닥에서 막대의 한쪽이 사라졌어요',
			text: '‘에너지 보기’에서 ‘출발’과 ‘바닥’을 번갈아 눌러 보세요. 높은 곳에 있을 때 길었던 부분이 바닥에서는 쏙 사라져요. 그 자리를 무엇이 채웠나요?',
			paragraphs: [
				'높이 때문에 갖는 에너지를 ‘위치 에너지’, 움직일 때 갖는 에너지를 ‘운동 에너지’라고 해요. 바닥을 높이 0으로 정했기 때문에 그곳에서 위치 에너지는 0이에요.',
				'그때 차는 씽씽 달리고 있어요. 내려오면서 줄어든 위치 에너지만큼 운동 에너지가 늘어난 거예요. 다시 올라갈 때는 운동 에너지가 위치 에너지로 바뀌어요.'
			],
			keyPoint: '마찰이 없는 동안에는 두 부분을 합친 막대의 끝이 늘 같은 자리에 있어요.',
			details: {
				title: '처음에 차를 높이 올리는 에너지는 어디서 오나요?',
				paragraphs: [
					'장난감 차를 손으로 들어 올릴 때는 우리 몸이 에너지를 써요. 놀이공원에서는 기계가 차를 높은 곳까지 끌어 올리기도 해요.',
					'화면 속 실험은 차를 이미 올려놓은 순간부터 시작해요. 더 높이 올려놓을수록 처음의 위치 에너지도 더 커요.'
				]
			},
			sourceIds: ['coaster-ride']
		},
		{
			title: '방금 넘은 언덕을 왜 못 넘을까요?',
			text: '‘마찰 비교’에서는 두 번 다 4m 높이에서 출발해 3m 언덕을 향해요. 이번에는 마찰을 켜 보세요. 차가 꼭대기 조금 아래인 약 2.82m에서 멈춰요.',
			paragraphs: [
				'양손을 비비면 손바닥이 따뜻해지지요? 차와 레일이 서로 스칠 때도 마찰로 열이 나요. 막대에 새로 생긴 부분은 출발한 뒤 열로 바뀐 에너지예요.',
				'그만큼 차가 다시 올라가는 데 쓸 수 있는 에너지는 줄었어요. 열로 바뀐 부분까지 모두 합치면 막대 길이는 처음과 같아요.'
			],
			sourceIds: ['coaster-path', 'coaster-energy']
		},
		{
			title: '마찰이 있어도 언덕을 넘으려면?',
			text: '‘마지막 도전’에서는 오른쪽 언덕은 그대로 두고 출발 깃발을 옮길 수 있어요. 출발점을 조금씩 높여 보세요. 처음 막대의 길이가 어떻게 달라지나요?',
			paragraphs: [
				'처음에 위치 에너지가 충분히 크면 일부가 열로 바뀌고도 꼭대기를 넘어갈 만큼 운동 에너지가 남아요. 한 번 넘었다면 깃발을 10cm 낮춰 보세요. 이번에도 넘어갈까요?'
			],
			details: {
				title: '실제 롤러코스터와 모두 같나요?',
				paragraphs: [
					'여기서는 차를 레일 위의 점 하나로 보고, 바퀴가 도는 데 쓰이는 에너지와 공기 저항은 뺐어요. 마찰을 켜면 내리막에서도 오르막에서도 같은 크기의 힘이 움직임을 방해해요.',
					'실제 놀이기구에는 달리는 도중에 차를 더 빠르게 밀어 주는 장치도 있어요. 이렇게 에너지를 더 받으면 출발점보다 높은 곳까지 올라갈 수도 있어요.'
				]
			},
			sourceIds: ['coaster-energy']
		}
	]
};
