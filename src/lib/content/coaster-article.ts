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
	intro:
		'롤러코스터가 첫 언덕을 빠르게 내려와요. 이 기세로 달리면 처음보다 더 높은 언덕도 넘을 수 있을까요?',
	takeaway: '‘차를 놓아보기’를 누르고, 차가 어디에서 가장 빨라지는지 살펴보세요.',
	sourceIds: coasterSources.map((s) => s.id),
	sourceNote:
		'레일 모양과 마찰의 세기는 두 실험을 비교하려고 A2O에서 정했어요. 높이와 빠르기, 에너지 수치는 이 레일에서 계산한 값이에요.',
	sections: [
		{
			title: '3m 언덕을 넘은 차가 4.5m 언덕도 넘을까요?',
			text: '바닥에서 4m 높이에 있는 깃발 옆에서 차를 살며시 놓아요. 첫 실험에서는 바퀴와 레일이 서로 스칠 때 생기는 마찰을 빼고 생각해요.',
			paragraphs: [
				'차는 내리막을 달리면서 점점 빨라져요. 바닥에서 가장 빠르고 건너편 언덕을 오를 때는 점점 느려져요. 그래도 3m 꼭대기에서는 아직 움직이고 있어서 언덕을 넘어가요.',
				'이번에는 ‘언덕 바꾸기’에서 ‘4.5m 언덕’을 고르고 차를 다시 놓아 보세요. 차가 멈춘 곳에서 점선을 따라 왼쪽으로 가면 출발 깃발에 닿아요. 딱 4m까지 올라간 거예요.',
				'그림은 여기까지 보여 줘요. 차는 이곳에서 잠깐 멈췄다가 비탈을 따라 다시 내려와요.'
			],
			keyPoint:
				'차를 가만히 놓고 도중에 모터로 힘을 보태지 않으면, 마찰이 없어도 출발한 높이보다 더 올라갈 수는 없어요.',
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
			title: '차가 내려갈 때 막대의 색이 바뀌어요',
			text: '‘에너지 보기’에서 ‘출발’을 눌러 보세요. 차가 가만히 있는데도 막대가 길어요. 높은 곳에 있는 덕분에 차가 가진 에너지를 ‘위치 에너지’라고 해요.',
			paragraphs: [
				'‘바닥’을 누르면 막대의 색이 바뀌어요. 바닥을 높이 0으로 정해서 여기서 위치 에너지는 0이에요. 대신 차가 씽씽 달리지요. 차가 움직이면서 갖는 에너지를 ‘운동 에너지’라고 해요.',
				'내려올 때는 위치 에너지가 줄어든 만큼 운동 에너지가 늘어요. ‘다음 언덕’을 누르면 반대로 차가 느려지면서 위치 에너지가 다시 늘어난 걸 볼 수 있어요.'
			],
			keyPoint:
				'마찰이 없으면 막대의 색이 바뀌어도 전체 길이는 같아요. 두 에너지를 더한 양이 그대로인 거예요.',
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
			text: '양손을 비벼 보세요. 손바닥이 따뜻해지지요? 두 물체가 서로 비벼질 때 움직임을 방해하는 힘을 ‘마찰력’이라고 해요. 이때 열도 나요.',
			paragraphs: [
				'‘마찰 비교’에서 ‘마찰 없음’과 ‘마찰 있음’을 차례로 골라 차를 놓아 보세요. 둘 다 4m에서 출발해요. 마찰이 있으면 차는 약 2.82m까지만 올라가요. 3m 꼭대기까지 약 18cm가 모자라요.',
				'막대에 새로 생긴 부분은 열로 바뀐 에너지예요. 그만큼 차가 언덕을 오르는 데 쓸 에너지가 줄었어요. 열로 바뀐 부분까지 합치면 막대 길이는 처음과 같아요.'
			],
			sourceIds: ['coaster-path', 'coaster-energy']
		},
		{
			title: '출발 높이를 바꾸면 어떻게 될까요?',
			text: '‘출발 높이’에서는 마찰이 있어요. 이번에는 조절기를 움직여 차가 출발하는 곳을 4m에서 5m로 높여 보세요. 위치 에너지 막대도 길어지지요?',
			paragraphs: [
				'4m에서 출발한 차는 3m 언덕을 오르다 멈췄어요. 5m에서 출발한 차는 같은 언덕을 넘어가요. 처음에 위치 에너지가 더 커서 일부가 열로 바뀌어도 언덕을 넘을 만큼 남았거든요.'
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
