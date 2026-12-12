import type { Article } from './articles';
import type { ScienceSource } from '../data/science';

export const ballOrbitSources: ScienceSource[] = [
	{
		id: 'ball-esa',
		label: 'ESA Kids · Space Velocity',
		url: 'https://kids.esa.int/space_velocity/',
		basis: '옆으로 던진 공에서 시작해 위성의 움직임을 설명해요.'
	},
	{
		id: 'ball-circle',
		label: 'OpenStax · Satellite Orbits and Energy',
		url: 'https://openstax.org/books/university-physics-volume-1/pages/13-4-satellite-orbits-and-energy',
		basis: '출발 높이에서 동그란 궤도가 되는 빠르기와 한 바퀴 걸리는 시간을 계산해요.'
	},
	{
		id: 'ball-energy',
		label: 'OpenStax · Gravitational Potential Energy and Total Energy',
		url: 'https://openstax.org/books/university-physics-volume-1/pages/13-3-gravitational-potential-energy-and-total-energy',
		basis: '지구로 돌아오는 길과 계속 멀어지는 길을 에너지로 구분해요.'
	},
	{
		id: 'ball-earth-gm',
		label: 'NASA JPL · Astrodynamic Parameters',
		url: 'https://ssd.jpl.nasa.gov/astro_par.html',
		basis: '지구의 중력 매개변수 GM은 398,600.435507km³/s²예요.'
	}
].map((source) => ({ ...source, accessedAt: '2026-12-03' }));

export const ballOrbitArticle: Article = {
	slug: 'how-fast-to-throw-a-ball-around-earth',
	date: '2026-12-03',
	updated: '2026-12-12',
	title: '얼마나 빠르게 공을 던져야 지구를 한 바퀴 돌 수 있을까?',
	category: '중력과 우주',
	categoryId: 'gravity-and-space',
	diagram: 'ball-orbit',
	intro:
		'같은 높이에서 공을 옆으로 보내요. 처음 빠르기만 바꿔서 땅에 떨어지는 공이 인공위성처럼 지구를 돌게 할 수 있을까요?',
	opening: [
		'운동장에서 친구에게 공을 던져 보았나요? 공은 앞으로 날아가다가 땅에 톡 떨어져요. 같은 높이에서 더 빠르게 옆으로 던지면, 땅에 닿을 때까지 더 멀리 가요.'
	],
	takeaway: '그렇다면 아주 빠른 공은 지구 반대편을 지나 다시 우리에게 돌아올 수도 있을까요?',
	sourceIds: [
		'ball-esa',
		'motion-freefall',
		'ball-circle',
		'motion-orbit-for-kids',
		'ball-energy',
		'float-earth',
		'ball-earth-gm'
	],
	sections: [
		{
			title: '공은 왜 아래로 휠까요?',
			text: '손을 떠난 공은 앞으로 나아가요. 그동안 지구의 중력이 공을 아래로 당겨요. 덕분에 공은 앞으로 가면서도 점점 아래로 휘어지는 길을 따라가요.',
			sourceIds: ['ball-esa']
		},
		{
			title: '공 아래의 땅도 둥글게 굽어 있어요',
			text: '운동장은 평평해 보이지만 우주에서 보면 지구는 둥글어요. 공이 출발한 곳에서 옆으로 곧은 선을 쭉 그어 보세요. 멀리 갈수록 지표면은 그 선 아래로 굽어 있어요.',
			paragraphs: [
				'공이 앞으로 가며 아래로 휘는 만큼 땅도 그 아래로 굽어 있다면, 공은 어디에 닿을까요?'
			],
			sourceIds: ['motion-freefall']
		},
		{
			title: '공의 빠르기를 직접 바꿔 보세요',
			text: '생각 속에서 지표면 위 400km까지 올라가 봐요. 여기서 공기의 방해 없이 공을 옆으로 보내요. 먼저 7.5km/초로 끝까지 날려 보고, 다음에는 7.6km/초를 골라 보세요. 1초에 100m 더 가는 차이로 공의 길이 어떻게 달라질까요?',
			visual: 'ball-orbit'
		},
		{
			title: '지구를 한 바퀴 도는 공',
			text: '지표면 위 400km에서 동그란 길을 만드는 빠르기는 약 7.67km/초예요. ‘원형 궤도에 맞추기’를 누르면 반올림하기 전의 값으로 맞춰 줘요. 공을 보내고 지나온 길을 손가락으로 따라가 보세요.',
			paragraphs: [
				'천체 둘레를 도는 길을 ‘궤도’라고 해요. 원형 궤도에 오른 공은 줄곧 400km 높이에서 같은 빠르기로 날아요. 모형 속 시계로 약 92분 뒤면 출발점으로 돌아와요.'
			],
			sourceIds: ['ball-circle', 'motion-orbit-for-kids']
		},
		{
			title: '도는 동안에도 지구는 계속 당겨요',
			text: '공이 지구 오른쪽에 있을 때 잠깐 멈춰 보세요. 그곳에서 지구의 중심은 왼쪽에 있어요. 공이 지구 반대편으로 가면 지구가 당기는 방향도 달라져요. 어느 곳에서나 중력은 공이 가는 길을 지구 쪽으로 휘게 해요.',
			keyPoint:
				'중력만 받으며 움직이는 것을 자유낙하라고 해요. 같은 높이로 빙글빙글 도는 공도 줄곧 자유낙하하고 있어요.',
			sourceIds: ['motion-freefall']
		},
		{
			title: '더 빠르게 보내면 더 큰 원이 될까요?',
			text: '9km/초로 보낸 공은 처음보다 높이 올라갔다가 다시 가까워져요. 지나온 길은 한쪽으로 길쭉한 동그라미예요. 이런 모양을 ‘타원’이라고 해요.',
			paragraphs: [
				'시간 막대를 천천히 옮기며 높이와 지금 빠르기를 함께 보세요. 타원 궤도에서는 공이 지구에서 멀어질 때 느려지고, 가까워질 때 빨라져요.',
				'7.5km/초로 보낸 공은 땅에 닿았지요. 7.6km/초로 보낸 공은 가장 낮은 곳에서도 땅 위 약 150km를 지나 다시 올라와요.',
				'11km/초에서는 공이 계속 멀어져요. 그동안에도 지구는 공을 당기지만, 이 모형에서 공은 다시 돌아오지 않아요.'
			],
			sourceIds: ['ball-energy']
		}
	],
	closing: {
		title: '우리 머리 위의 인공위성도',
		paragraphs: [
			'운동장에 떨어진 작은 공도, 우리 머리 위를 지나는 인공위성도 지구가 당기는 힘을 받아요. 다음에 공을 던질 때는 공이 손을 떠나 그리는 짧은 길을 눈으로 따라가 보세요. 인공위성의 긴 여행도 같은 법칙을 따르고 있어요.'
		]
	}
};
