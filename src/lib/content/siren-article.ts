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
	updated: '2026-12-13',
	title: '사이렌 소리는 왜 지나갈 때 달라질까?',
	category: '빛과 소리',
	categoryId: 'light-and-sound',
	diagram: 'siren',
	intro:
		'길옆에 서 있는데 구급차가 다가와요. 차가 내 곁을 지나자 사이렌의 음이 쑥 내려가는 것처럼 들려요. 운전석에서 소리를 바꾼 걸까요?',
	takeaway: '구급차는 사이렌의 음높이를 그대로 두고 달려요. 길옆에서 들으면 어떨까요?',
	sourceIds: [...sirenSources.map((s) => s.id), 'thunder-speed'],
	sections: [
		{
			title: '차가 내는 소리와 내가 듣는 소리',
			text: '‘기준 소리 듣기’를 눌러 차가 내는 음을 들어 보세요. 이번에는 ‘지나가 보기’를 누르고 차가 다가올 때와 멀어질 때의 음을 비교해 봐요.',
			visual: 'siren-pass',
			sourceIds: ['siren-listen']
		},
		{
			title: '다가올 때는 왜 높게 들릴까요?',
			text: '그림 속 둥근 선 하나를 눈으로 따라가 보세요. 사이렌이 공기를 떨게 하면 그 떨림이 물결처럼 사방으로 퍼져요. 둥근 선은 떨림이 어디까지 갔는지 보여 줘요.',
			paragraphs: [
				'첫 번째 물결이 내 쪽으로 오는 동안 차도 나에게 조금 더 가까워져요. 다음 물결은 그만큼 더 가까운 곳에서 출발해요.',
				'물결이 퍼지는 빠르기는 같아요. 그런데 두 번째 물결은 갈 길이 짧으니 첫 번째 물결이 온 뒤 금세 도착해요. 이렇게 떨림이 더 자주 닿으면 음이 높게 들려요.'
			],
			sourceIds: ['siren-waves']
		},
		{
			title: '지나간 뒤에는 왜 낮게 들릴까요?',
			text: '차가 내 곁을 지나 멀어지면 뒤에 나온 물결이 내 귀까지 더 먼 길을 와야 해요. 그림에서도 차 뒤쪽의 선들이 듬성듬성 떨어져 있지요.',
			paragraphs: [
				'물결 하나가 닿고 다음 물결이 닿을 때까지 더 오래 기다리게 돼요. 이렇게 떨림이 뜸하게 닿으면 음이 낮게 들려요.',
				'차가 바로 옆에 왔는데도 잠깐 높은 음이 들릴 수 있어요. 지금 귀에 닿은 소리는 차가 조금 전 다가올 때 낸 소리거든요.'
			],
			sourceIds: ['siren-doppler']
		},
		{
			title: '차가 더 빠르게 지나가면요?',
			text: '‘시속 60km’와 ‘시속 120km’를 차례로 골라 차를 지나가게 해 보세요. 어느 쪽에서 음이 더 많이 내려가나요?',
			paragraphs: [
				'‘물결 천천히 보기’를 켜고 다시 재생해 보세요. 이번에는 소리 없이 움직여요. 차가 가운데쯤 왔을 때 ‘멈추기’를 누르고 앞뒤 물결의 간격을 비교해 봐요.',
				'차가 빠르면 다음 물결이 나올 때까지 더 멀리 가요. 그래서 차 앞쪽의 선은 더 촘촘해지고 뒤쪽의 선은 더 벌어져요. 다가올 때와 멀어질 때 들리는 음의 차이도 커져요.'
			],
			sourceIds: ['siren-waves']
		},
		{
			title: '큰 소리와 높은 소리는 어떻게 다를까요?',
			text: '노래 한 소절을 작게 흥얼거리다가 같은 음으로 목소리만 키워 보세요. 더 크게 불러도 음은 그대로일 수 있지요.',
			paragraphs: [
				'‘기준 소리 듣기’로 구급차 사이렌을 들어 보세요. 소리가 커졌다 작아져도 음의 높이는 그대로예요. 이번엔 차를 지나가게 해 보세요. 차가 내 곁을 지날 때 음이 쑥 내려가지요.'
			],
			sourceIds: ['siren-listen']
		},
		{
			title: '움직임을 귀로 알아차렸어요',
			text: '구급차는 계속 같은 음을 냈어요. 차가 다가올 때는 떨림이 더 자주, 멀어질 때는 더 뜸하게 귀에 닿았지요.',
			keyPoint:
				'소리를 내는 쪽과 듣는 쪽이 서로 가까워지거나 멀어질 때 들리는 음높이가 달라지는 걸 ‘도플러 효과’라고 해요.',
			details: {
				title: '멈춘 구급차도 사이렌 음이 오르내리던데요?',
				paragraphs: [
					'실제 사이렌은 높은 음과 낮은 음을 번갈아 내기도 해요. 실험에서 한 가지 음만 쓴 건 차가 움직여서 생긴 변화를 따로 들어 보기 위해서예요.'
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
