import type { Article } from './articles';
import type { ScienceSource } from '../data/science';

export const spaceSoundSources: ScienceSource[] = [
	{
		id: 'sound-bell',
		label: 'Exploratorium · No Sound Through Empty Space',
		url: 'https://annex.exploratorium.edu/xref/exhibits/no_sound_through_empty_spa.html',
		basis: '용기에서 공기를 빼면서 종의 움직임과 들리는 소리를 비교하는 전시예요.'
	},
	{
		id: 'sound-air',
		label: 'OpenStax · Sound Waves',
		url: 'https://openstax.org/books/university-physics-volume-1/pages/17-1-sound-waves',
		basis: '공기가 제자리 근처에서 앞뒤로 떨며 압력의 변화를 전달하는 원리를 설명해요.'
	},
	{
		id: 'sound-light',
		label: 'NASA Science · Anatomy of an Electromagnetic Wave',
		url: 'https://science.nasa.gov/ems/02_anatomy/',
		basis: '소리와 달리 빛과 전파는 물질이 없는 공간도 지나갈 수 있어요.'
	},
	{
		id: 'sound-radio',
		label: 'NASA · Spacewalk Spacesuit Basics',
		url: 'https://www.nasa.gov/centers-and-facilities/johnson/spacewalk-spacesuit-basics/',
		basis: '우주복의 마이크와 무전기, 이어폰이나 스피커가 하는 일을 알아볼 수 있어요.'
	},
	{
		id: 'sound-gas',
		label: 'NASA · New NASA Black Hole Sonifications With a Remix',
		url: 'https://www.nasa.gov/missions/chandra/new-nasa-black-hole-sonifications-with-a-remix/',
		basis: '은하단의 가스에서 찾아낸 압력파와 관측 자료를 들을 수 있게 바꾼 사례예요.'
	}
].map((source) => ({ ...source, accessedAt: '2026-12-12' }));

export const spaceSoundArticle: Article = {
	slug: 'can-you-hear-sound-in-space',
	date: '2026-12-12',
	title: '우주에서는 폭발이 일어나도 소리가 들리지 않을까?',
	category: '빛과 소리',
	categoryId: 'light-and-sound',
	diagram: 'space-sound',
	intro:
		'우주선 창밖 저 멀리서 무언가가 번쩍 터졌어요. 번개를 본 뒤 천둥이 들리듯, 조금 기다리면 “쾅!” 소리도 들릴까요?',
	opening: [
		'번개가 친 곳에서 내 귀까지는 공기가 쭉 이어져 있어요. 그런데 우주에서는 그 사이가 텅 비어 있을 수도 있어요.'
	],
	takeaway: '작은 종 두 개로 공기가 있을 때와 없을 때를 비교해 봐요.',
	sourceIds: spaceSoundSources.map((source) => source.id),
	sections: [
		{
			title: '종을 치면 무엇이 떨릴까요?',
			text: '종을 살짝 치면 “딩!” 하고 울려요. 이때 종의 몸통이 아주 작고 빠르게 떨려요. 종 옆에 있는 공기도 따라서 앞뒤로 흔들리지요.',
			paragraphs: [
				'그 옆의 공기, 또 그 옆의 공기가 차례로 흔들려요. 이 떨림이 귀 안의 얇은 막인 고막까지 전해지면 우리에게 종소리가 들려요.'
			],
			sourceIds: ['sound-air']
		},
		{
			title: '종과 귀 사이에 공기가 없다면?',
			text: '그림에서 귀 대신 소리를 받는 장치를 ‘감지기’라고 해요. 두 그림 모두 종과 감지기 사이의 거리는 같아요. 한쪽은 공기로 채우고, 다른 쪽은 아무것도 없는 ‘진공’으로 만들었어요.',
			paragraphs: [
				'먼저 ‘비교 실험 시작’을 눌러 소리 없이 지켜보세요. 종 옆의 불빛이 켜지면 어느 쪽 감지기가 반응하나요? 두 가지 ‘듣기’ 버튼을 번갈아 눌러 귀로도 비교해 보세요.'
			],
			sourceIds: ['sound-bell'],
			visual: 'bell-comparison'
		},
		{
			title: '불빛은 왜 양쪽에서 다 보일까요?',
			text: '두 종은 똑같이 떨렸어요. 한쪽에서는 공기가 떨림을 감지기까지 전했어요. 진공 쪽에서는 종이 아무리 떨려도 그 옆에서 떨림을 이어받을 게 없었지요.',
			paragraphs: [
				'빛은 공기가 없어도 나아갈 수 있어요. 그래서 두 곳 모두에서 작은 불빛을 볼 수 있었어요.',
				'다시 우주선 창밖을 떠올려 보세요. 폭발이 일어난 곳과 우주선 사이가 진공이라면 어떨까요?'
			],
			keyPoint: '번쩍이는 빛은 보여요. 하지만 아무리 기다려도 폭발 소리는 진공을 건너올 수 없어요.',
			sourceIds: ['sound-light', 'sound-gas'],
			details: {
				title: '그런데 ‘우주의 소리’라는 영상도 있잖아요?',
				paragraphs: [
					'우주에도 가스가 모인 곳이 있어요. 그곳에서는 가스가 떨림을 전해요. 과학자들은 은하들이 모인 곳에서 찾은 아주 느린 떨림을 우리 귀로 들을 수 있게 음을 높여 들려주기도 해요.',
					'망원경으로 얻은 빛의 밝기 같은 자료에 음높이를 붙여 듣는 방법도 있어요. 이런 영상을 들을 때는 무엇을 소리로 바꾸었는지 설명을 함께 읽어 보세요.'
				]
			}
		},
		{
			title: '우주선 안에서 친구가 부르면요?',
			text: '옆자리에 앉은 친구가 “여기 봐!” 하고 불러요. 우주선 안은 숨 쉴 공기로 차 있어요. 친구의 목소리가 그 공기를 따라 내 귀까지 올 수 있어요.',
			paragraphs: [
				'물속에서는 물이, 금속 안에서는 금속이 떨림을 전해요. 소리가 들릴지 궁금하다면 이렇게 생각해 보세요. ‘내 귀까지 떨림을 전해 줄 게 있을까?’'
			],
			sourceIds: ['sound-air', 'sound-light']
		},
		{
			title: '우주선 밖에서 두 사람은 어떻게 이야기할까요?',
			text: '우주복을 입은 두 사람이 서로 떨어져서 일하고 있어요. 한 사람이 “준비됐어!” 하고 말하면 마이크가 목소리를 받아요. 무전기는 이 말을 ‘전파’에 실어 보내요.',
			paragraphs: [
				'전파는 눈에 보이지 않지만 빛처럼 진공을 건널 수 있어요.',
				'상대방의 무전기가 전파를 받으면 이어폰이 떨리며 목소리를 다시 만들어요. 우주복 안의 공기를 따라 “준비됐어!” 하는 소리가 귀에 닿지요.'
			],
			sourceIds: ['sound-radio'],
			visual: 'suit-radio'
		}
	],
	closing: {
		title: '친구 목소리가 닿기까지',
		paragraphs: [
			'지구에서 친구가 이름을 부르면 우리는 금방 돌아봐요. 그 짧은 순간에도 친구와 나 사이의 공기가 차례차례 떨리며 목소리를 건네고 있어요.'
		]
	}
};

export const spaceSoundQuestions = [
	{
		title: '진공 속에서 종을 치면 어떻게 될까요?',
		options: [
			'종이 가만히 멈춰 있어요.',
			'종은 떨리고 소리 감지기는 조용해요.',
			'표시등의 빛도 보이지 않아요.'
		],
		correct: 1,
		explanation: '종은 떨려요. 두 장치 사이가 비어 있어서 그 떨림이 감지기까지 건너갈 수 없어요.',
		hint: '두 번째 장면에서 종의 움직임과 감지기의 표시를 따로 살펴보세요.'
	},
	{
		title: '우주선 안에서 친구가 “안녕!” 하면 들릴까요?',
		options: ['네. 안에 있는 공기가 떨림을 전해요.', '아니요. 우주에 가면 모든 소리가 사라져요.'],
		correct: 0,
		explanation: '우주선 안에는 숨 쉴 공기가 있어요. 그 공기가 친구의 목소리를 내 귀까지 전해요.',
		hint: '친구와 나 사이를 무엇이 채우고 있는지 생각해 보세요.'
	}
];
