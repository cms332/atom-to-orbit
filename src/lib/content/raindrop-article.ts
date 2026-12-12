import type { Article } from './articles';
import type { ScienceSource } from '../data/science';

export const rainSources: ScienceSource[] = [
	{
		id: 'rain-nasa',
		label: 'NASA GPM · The Anatomy of a Raindrop',
		url: 'https://gpm.nasa.gov/science/anatomy-of-a-raindrop',
		basis: '작은 빗방울이 둥근 까닭과 큰 빗방울의 밑면이 납작해지는 까닭을 설명해요.'
	},
	{
		id: 'rain-outline',
		label: 'Ross & Bradley · 빗방울 윤곽선의 식과 계수',
		url: 'https://arxiv.org/pdf/physics/0209095',
		basis: '식 (1)과 표 1의 반지름별 계수로 옆에서 본 빗방울의 윤곽을 그렸어요.'
	},
	{
		id: 'rain-model',
		label: 'Ekelund 외 · Microwave single-scattering properties of non-spheroidal raindrops',
		url: 'https://amt.copernicus.org/articles/13/6933/2020/',
		basis:
			'작은 구형 방울과 표에 실린 크기 사이를 연결하는 방법, 모양에 따라 달라지는 전자기파의 산란을 다뤄요.'
	},
	{
		id: 'rain-tap',
		label: 'University of Illinois · Raindrops and Teardrops',
		url: 'https://van.physics.illinois.edu/ask/listing/2221',
		basis: '수도꼭지와 물방울 사이에 가느다란 목이 생기고 끊어지는 모습을 설명해요.'
	},
	{
		id: 'rain-ucar',
		label: 'UCAR · The Shape of Raindrops',
		url: 'https://scied.ucar.edu/video/shape-raindrops',
		basis: '큰 방울이 찌그러지고 작은 방울로 나뉘는 모습을 보여 주는 교육 영상이에요.'
	},
	{
		id: 'rain-break',
		label: 'Loftus & Wordsworth · The Physics of Falling Raindrops',
		url: 'https://doi.org/10.1029/2020JE006653',
		basis: '떨어지는 방울이 모양을 유지하거나 나뉘는 데 어떤 조건이 영향을 주는지 살펴봐요.'
	}
].map((s) => ({ ...s, accessedAt: '2026-12-12' }));

export const rainArticle: Article = {
	slug: 'what-shape-are-raindrops',
	date: '2026-12-12',
	title: '빗방울은 정말 눈물방울처럼 생겼을까?',
	category: '물과 얼음',
	categoryId: 'water-and-ice',
	diagram: 'raindrop',
	intro:
		'손가락으로 공중에 빗방울 하나를 그려 보세요. 혹시 위쪽에 뾰족한 꼬리를 그렸나요? 우산에 닿기 직전의 빗방울을 옆에서 크게 보면 어떤 모습일까요?',
	takeaway: '작은 방울과 큰 방울을 번갈아 보세요. 크기 말고 또 무엇이 달라지나요?',
	sourceIds: rainSources.map((s) => s.id),
	sourceNote:
		'연구자들이 빗방울 모양을 조사한 자료를 바탕으로 크기별로 방울을 그렸어요. 흔들리거나 여러 방울로 나뉘는 장면은 보기 쉽게 천천히 보여 줘요.',
	sections: [
		{
			title: '빗방울 옆에서 함께 내려가 봐요',
			text: '‘작은 방울’을 고르고 ‘동그란 모양과 비교’를 켜 보세요. 지름이 0.5mm인 작은 방울은 동그란 점선과 거의 딱 맞아요.',
			paragraphs: [
				'이번에는 ‘큰 방울’을 골라 보세요. 방울의 윗면과 아랫면 중 어디가 점선에서 더 많이 벌어지나요?'
			],
			visual: 'rain-shape',
			sourceIds: ['rain-outline', 'rain-model']
		},
		{
			title: '작은 방울은 왜 둥글까요?',
			text: '물 한 방울을 길쭉하게 늘였을 때와 동그랗게 모았을 때를 떠올려 보세요. 물의 양이 같다면 공처럼 둥글 때 겉면의 넓이가 가장 작아요.',
			paragraphs: [
				'물의 겉면에는 겉넓이를 줄이도록 당기는 힘이 있어요. 이 힘을 ‘표면장력’이라고 해요. 작은 빗방울이 공처럼 둥근 건 이 힘 덕분이에요.'
			],
			details: {
				title: '물방울 겉에 껍질이 있나요?',
				paragraphs: [
					'겉면까지 모두 물이에요. 물을 이루는 아주 작은 알갱이인 물 분자들이 서로 끌어당겨요. 그 덕분에 물의 표면이 팽팽한 막처럼 행동할 수 있어요.'
				]
			},
			sourceIds: ['rain-nasa']
		},
		{
			title: '큰 방울의 아랫면은 누가 밀까요?',
			text: '바람이 없는 날에도 앞으로 달리면 얼굴에 바람이 느껴지지요? 아래로 떨어지는 빗방울도 아랫면부터 공기를 만나요.',
			paragraphs: [
				'‘공기의 흐름 보기’를 켜 보세요. 빗방울과 함께 내려가면서 보면 공기가 아래에서 올라와 양옆으로 지나가요.',
				'공기가 아랫면을 밀면 큰 방울은 작은 방울보다 모양이 더 많이 달라져요. 밑은 납작하고 위는 둥글지요. 꼭 햄버거의 윗빵 같아요.'
			],
			sourceIds: ['rain-nasa', 'rain-ucar']
		},
		{
			title: '수도꼭지 끝에서는 왜 길쭉해질까요?',
			text: '수도꼭지에 물방울 하나가 매달려 있어요. 아래쪽은 물의 무게로 늘어지지만 위쪽은 아직 수도꼭지에 붙어 있어요. 그 사이에 가느다란 목이 생겨요.',
			paragraphs: [
				'뾰족한 꼬리를 그렸다면 가운데 그림과 닮았을 거예요. 가느다란 목이 끊어지면 작은 방울은 잠깐 흔들리다가 다시 동그래질 수 있어요.'
			],
			visual: 'rain-faucet',
			sourceIds: ['rain-tap']
		},
		{
			title: '큰 빗방울 하나가 여러 개가 될까요?',
			text: '떨어지는 방울끼리 만나 하나로 합쳐지기도 해요. 반대로 큰 방울이 흔들리다 잘록해지면서 작은 방울 여러 개로 나뉠 수도 있어요.',
			paragraphs: [
				'큰 방울이 언제 나뉠지는 공기의 흐름이나 다른 방울과 부딪히는 모습에 따라 달라져요. 아래 그림에서는 방울이 여럿으로 나뉘어도 물을 다 합친 양은 처음과 같아요.'
			],
			visual: 'rain-breakup',
			sourceIds: ['rain-ucar', 'rain-break'],
			details: {
				title: '빗방울 모양을 알면 어디에 쓸까요?',
				paragraphs: [
					'기상 레이더는 하늘로 전파를 보내고 빗방울에서 되돌아오는 신호를 받아요. 둥근 방울과 옆으로 넓은 방울은 그 신호에 서로 다른 흔적을 남겨요. 과학자들은 그 차이로 어떤 비가 내리는지 알아봐요.'
				]
			}
		}
	],
	closing: {
		title: '우산에 닿기 직전',
		paragraphs: [
			'처음처럼 손가락으로 빗방울을 그려 볼까요? 이번에는 작은 방울은 동그랗게, 큰 방울은 밑이 납작하게 그려 보세요. 두 방울 다 우산을 톡톡 두드리기 직전의 모습이에요.'
		]
	}
};

export const rainQuestions = [
	{
		title: '공기 속을 떨어지는 빗방울은 모두 같은 모양일까요?',
		options: [
			'모두 위쪽이 뾰족해요.',
			'모두 완전히 둥글어요.',
			'크기와 주변 상황에 따라 달라져요.'
		],
		correct: 2,
		explanation: '작은 방울은 거의 둥글고, 큰 방울은 아랫면이 납작해질 수 있어요.',
		hint: '작은 방울과 큰 방울의 아랫면을 비교해 보세요.'
	},
	{
		title: '수도꼭지에서 길쭉한 목이 생겼을 때, 방울의 위쪽은 어떤가요?',
		options: ['수도꼭지의 물과 아직 이어져 있어요.', '수도꼭지에서 완전히 떨어져 있어요.'],
		correct: 0,
		explanation:
			'아랫부분이 늘어지는 동안 위쪽은 수도꼭지에 붙어 있어요. 목이 끊어져야 방울이 떨어져요.',
		hint: '세 장면 중 가운데 그림에서 위쪽으로 이어진 가느다란 선을 살펴보세요.'
	}
];
