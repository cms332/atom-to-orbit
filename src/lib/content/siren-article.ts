import type { Article } from './articles';
import type { ScienceSource } from '../data/science';

export const sirenSources: ScienceSource[] = [
	{
		id: 'siren-doppler',
		label: 'OpenStax · The Doppler Effect',
		url: 'https://openstax.org/books/university-physics-volume-1/pages/17-7-the-doppler-effect',
		basis: '움직이는 소리원과 가만히 있는 사람이 듣는 음높이의 관계를 설명해요.'
	},
	{
		id: 'siren-waves',
		label: 'Penn State · The Doppler Effect and Sonic Booms',
		url: 'https://www.acs.psu.edu/drussell/Demos/doppler/doppler.html',
		basis: '각 물결이 어디에서 출발하는지, 소리원 앞뒤에서 간격이 어떻게 달라지는지 보여줘요.'
	},
	{
		id: 'siren-listen',
		label: 'UNSW Physclips · The Doppler Effect',
		url: 'https://www.animations.physics.unsw.edu.au/jw/doppler.htm',
		basis:
			'같은 음을 내는 자전거가 마이크 옆을 지나갈 때 소리의 높낮이와 크기가 어떻게 들리는지 비교해요.'
	}
].map((source) => ({ ...source, accessedAt: '2026-12-12' }));

export const sirenArticle: Article = {
	slug: 'why-sirens-change-pitch',
	date: '2026-12-12',
	title: '사이렌 소리는 왜 지나갈 때 달라질까?',
	category: '빛과 소리',
	categoryId: 'light-and-sound',
	diagram: 'siren',
	intro:
		'길옆에 서 있는데 구급차가 다가와요. 차가 내 곁을 지나자 사이렌의 음이 쑥 내려가는 것처럼 들려요. 운전석에서 소리를 바꾼 걸까요?',
	takeaway: '한 가지 음만 내는 차를 지나가게 해 보세요. 내 귀에는 끝까지 같은 음으로 들릴까요?',
	sourceIds: [...sirenSources.map((s) => s.id), 'thunder-speed'],
	sections: [
		{
			title: '같은 ‘삐—’ 소리로 실험해요',
			text: '먼저 ‘기준 소리 듣기’를 눌러 차가 내는 음을 기억해 두세요. 이제 ‘지나가 보기’를 누르고, 길옆에 서 있는 사람의 귀로 들어 봐요.',
			visual: 'siren-pass',
			sourceIds: ['siren-listen']
		},
		{
			title: '다가올 때는 왜 높게 들릴까요?',
			text: '손뼉을 한 번 치면 주변 공기가 떨려요. 그 떨림이 사방으로 퍼져 나가지요. 그림 속 둥근 선 하나도 차에서 나온 떨림이 어디까지 퍼졌는지 보여줘요.',
			paragraphs: [
				'차가 내 쪽으로 다가오는 동안, 다음 떨림은 앞선 떨림보다 나에게 조금 더 가까운 곳에서 출발해요. 그래서 차 앞쪽에서는 선과 선 사이가 좁아요.',
				'내 귀에 떨림이 더 자주 닿아요. 그래서 멈춘 차가 낸 음보다 높게 들려요.'
			],
			sourceIds: ['siren-waves']
		},
		{
			title: '지나간 뒤에는 왜 낮게 들릴까요?',
			text: '이번에는 차가 내 곁을 지나 오른쪽으로 멀어져요. 다음 떨림은 내게서 한층 더 먼 곳에서 출발해요. 차 뒤쪽의 선 사이가 앞쪽보다 넓어진 게 보이나요?',
			paragraphs: [
				'귀에 떨림이 한 번 닿은 뒤, 다음 떨림이 닿기까지 조금 더 기다려야 해요. 그렇게 떨림이 뜸하게 닿으면 더 낮은 음으로 들려요.'
			],
			sourceIds: ['siren-doppler']
		},
		{
			title: '차가 더 빠르게 지나가면요?',
			text: '시속 60km로 한 번, 120km로 한 번 들어 보세요. 어느 쪽에서 높은 음과 낮은 음의 차이가 더 잘 들렸나요?',
			paragraphs: [
				'똑같은 시간 동안 빠른 차는 더 멀리 나아가요. 다음 떨림의 출발점도 더 멀찍이 옮겨 가요. 그래서 앞쪽의 선은 더 촘촘해지고, 뒤쪽의 선은 더 벌어져요. 한가운데쯤에서 그림을 멈추면 양쪽을 함께 볼 수 있어요.'
			],
			sourceIds: ['siren-waves']
		},
		{
			title: '큰 소리와 높은 소리는 어떻게 다를까요?',
			text: '노래 한 소절을 작게 흥얼거리다가 같은 음으로 목소리만 키워 보세요. 더 크게 불러도 음은 그대로일 수 있지요.',
			paragraphs: [
				'실제 구급차가 가까이 오면 소리가 커지기도 해요. 이번 실험에서는 음량을 일정하게 두었어요. 그래도 차가 지나갈 때 음이 내려가는 걸 들을 수 있어요.'
			],
			sourceIds: ['siren-listen']
		},
		{
			title: '움직임을 귀로 알아차렸어요',
			text: '차가 내는 음은 처음부터 끝까지 같았어요. 달라진 건 내 귀에 떨림이 닿는 간격이에요. 이렇게 소리를 내는 쪽이나 듣는 쪽의 움직임 때문에 들리는 음높이가 달라지는 현상을 ‘도플러 효과’라고 해요.',
			details: {
				title: '멈춘 구급차도 사이렌 음이 오르내리던데요?',
				paragraphs: [
					'실제 사이렌은 장치가 스스로 높은 음과 낮은 음을 번갈아 낼 수 있어요. 그래서 이 실험에서는 한 가지 음만 내는 차를 썼어요. 그러면 차가 움직여서 생긴 변화만 골라 들을 수 있지요.'
				]
			},
			sourceIds: ['siren-doppler']
		}
	]
};

export const sirenQuestions = [
	{
		title: '한 가지 음을 내는 차가 다가올 때, 길옆에서는 어떻게 들릴까요?',
		options: ['멈춘 차보다 높게 들려요.', '멈춘 차보다 낮게 들려요.'],
		correct: 0,
		explanation: '차가 다가오면 내 귀에 떨림이 더 자주 닿아요.',
		hint: '다가오는 쪽에서 둥근 선 사이의 간격을 살펴보세요.'
	},
	{
		title: '다가오는 차의 음이 높게 들리는 까닭은 무엇일까요?',
		options: [
			'소리가 공기를 더 빨리 지나가요.',
			'다음 떨림이 내게 더 가까운 곳에서 출발해요.',
			'차가 소리의 크기를 키워요.'
		],
		correct: 1,
		explanation:
			'소리가 공기를 지나는 빠르기는 같아요. 떨림의 출발점이 달라져 귀에 닿는 간격이 짧아져요.',
		hint: '먼저 나온 원의 중심과 바로 다음 원의 중심을 비교해 보세요.'
	},
	{
		title: '같은 음으로 노래하면서 목소리만 키웠어요. 무엇이 바뀌었나요?',
		options: ['소리의 높낮이', '소리의 크기'],
		correct: 1,
		explanation: '같은 음도 크게 부를 수 있고 작게 부를 수 있어요.',
		hint: '더 높은 음으로 올라갔는지 생각해 보세요.'
	}
];
