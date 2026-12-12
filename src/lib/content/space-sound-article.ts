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
		'우주 영화에서 멀리 있는 우주선이 번쩍 터지면 “쾅!” 하는 소리도 들려요. 내가 정말 우주선 창가에 있다면, 그 빛과 소리는 어디까지 건너올까요?',
	opening: [
		'창밖의 빛은 눈으로 보았어요. 이제 귀를 기울여요. 한참을 기다리면 폭발 소리도 도착할까요? 작은 종 두 개로 단서를 찾아봐요.'
	],
	takeaway: '두 종을 똑같이 쳐도 한쪽 소리만 들리게 할 수 있을까요?',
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
			title: '두 감지기 중 어느 쪽이 반응할까요?',
			text: '같은 종을 하나씩 놓고, 같은 거리만큼 떨어진 곳에 소리를 받는 장치를 놓았어요. 이 장치를 ‘감지기’라고 불러요. 두 장면에서 다른 것은 종과 감지기 사이에 공기가 있느냐는 것뿐이에요.',
			paragraphs: [
				'종 옆의 작은 불빛은 실험이 시작됐다는 표시예요. 두 종을 함께 치고, 불빛과 감지기를 차례로 살펴보세요.'
			],
			sourceIds: ['sound-bell'],
			visual: 'bell-comparison'
		},
		{
			title: '멀리서 번쩍한 빛은 왜 보일까요?',
			text: '공기가 있는 쪽에서는 종의 떨림이 이웃한 공기를 따라 감지기까지 닿았어요. 다른 쪽에서도 종은 떨렸지만 그 떨림을 다음으로 전해 줄 물질이 없었어요.',
			paragraphs: [
				'물질이 거의 없거나 전혀 없는 공간을 ‘진공’이라고 해요. 빛은 진공도 건널 수 있어요. 그래서 두 곳 모두에서 표시등을 볼 수 있었지요.',
				'우주선 창밖도 마찬가지예요. 멀리서 난 폭발과 우리 사이가 진공이라면 번쩍이는 빛은 보여도, 그 틈을 건너오는 폭발 소리는 들을 수 없어요.'
			],
			sourceIds: ['sound-light', 'sound-gas'],
			details: {
				title: '그런데 ‘우주의 소리’라는 영상도 있잖아요?',
				paragraphs: [
					'우주에도 가스가 모인 곳이 있어요. 그곳에서는 가스가 떨림을 전할 수 있어요. 과학자들은 은하단의 가스에서 찾아낸 아주 느린 떨림을 훨씬 높은 소리로 바꾸어 들려주기도 해요.',
					'망원경으로 얻은 빛의 밝기 같은 자료에 음높이를 붙여 듣는 방법도 있어요. 이런 영상을 들을 때는 무엇을 소리로 바꾸었는지 설명을 함께 읽어 보세요.'
				]
			}
		},
		{
			title: '우주선 안에서 친구가 부르면요?',
			text: '옆자리에 앉은 친구가 “여기 봐!” 하고 불러요. 우주선 안은 숨 쉴 공기로 차 있어요. 친구의 목소리가 그 공기를 따라 내 귀까지 올 수 있어요.',
			paragraphs: [
				'물속에서는 물이, 금속 안에서는 금속이 떨림을 전해요. 소리를 들을 수 있을지 궁금할 때는 소리가 나는 곳에서 듣는 곳까지 무엇이 이어져 있는지 떠올려 보세요.'
			],
			sourceIds: ['sound-light']
		},
		{
			title: '우주복 밖의 빈틈은 어떻게 건널까요?',
			text: '우주선 밖에서 일하는 두 사람이 떨어져 있어요. 한 사람이 “준비됐어!” 하면 우주복 안의 마이크가 목소리를 받아요. 무전기는 그 말의 정보를 ‘전파’에 실어 보내요.',
			paragraphs: [
				'전파는 눈에 보이지 않지만 빛처럼 진공을 건널 수 있어요. 다른 우주복의 무전기가 신호를 받으면 이어폰이 다시 떨려요. 이제 우주복 안의 공기를 통해 “준비됐어!”라는 소리가 귀에 닿아요.'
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
