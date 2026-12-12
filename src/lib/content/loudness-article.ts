import type { ScienceSource } from '../data/science';
import type { Article } from './articles';

export const loudnessSources: ScienceSource[] = [
	{
		id: 'tone-air',
		label: 'OpenStax · University Physics 17.1, Sound Waves',
		url: 'https://openstax.org/books/university-physics-volume-1/pages/17-1-sound-waves',
		basis:
			'스피커 가까이에서 공기가 앞뒤로 움직이고, 공기가 모이고 벌어지는 무늬가 전해지는 과정을 설명해요.'
	},
	{
		id: 'tone-frequency',
		label: 'OpenStax · Physics 14.1, Speed of Sound, Frequency, and Wavelength',
		url: 'https://openstax.org/books/physics/pages/14-1-speed-of-sound-frequency-and-wavelength',
		basis:
			'진동수와 음의 높낮이를 연결하고, 같은 공기에서 소리가 전해지는 빠르기와 파장의 관계를 설명해요.'
	},
	{
		id: 'tone-amplitude',
		label: 'OpenStax · Physics 14.2, Sound Intensity and Sound Level',
		url: 'https://openstax.org/books/physics/pages/14-2-sound-intensity-and-sound-level',
		basis: '공기의 압력이 얼마나 크게 달라지는지에 따라 소리의 세기가 어떻게 달라지는지 보여 줘요.'
	},
	{
		id: 'tone-hearing',
		label: 'OpenStax · University Physics 17.3, Sound Intensity',
		url: 'https://openstax.org/books/university-physics-volume-1/pages/17-3-sound-intensity',
		basis:
			'공기가 움직이는 거리와 압력 변화의 관계, 음의 높낮이에 따라 달라지는 귀의 감도를 다뤄요.'
	}
].map((source) => ({ ...source, accessedAt: '2026-12-12' }));

export const loudnessArticle: Article = {
	slug: 'loudness-and-pitch',
	date: '2026-12-12',
	title: '소리를 크게 하면, 더 높은 소리가 될까?',
	category: '빛과 소리',
	categoryId: 'light-and-sound',
	diagram: 'loudness',
	intro:
		'피아노에서 ‘도’ 건반을 살짝 누르면 작은 소리가 나요. 같은 건반을 힘껏 누르면 ‘도’가 ‘레’로 바뀔까요? 소리를 직접 바꿔 가며 눈과 귀로 비교해 봐요.',
	takeaway: '짧은 소리를 들어 보세요. 그다음 ‘공기 움직임 보기’를 누르고 주황색 점을 따라가 봐요.',
	sourceIds: loudnessSources.map((s) => s.id),
	sourceNote:
		'한 가지 진동수로 만든 소리를 ‘순음’이라고 해요. 여기서는 순음을 비교해요. 기록선은 조절기로 정한 값에 맞춰 그렸어요.',
	sections: [
		{
			title: '소리가 오면 공기도 쭉 따라올까요?',
			text: '스피커 앞쪽이 떨리면 바로 앞의 공기가 밀려요. 그 공기가 옆의 공기를 밀고, 또 그 옆으로 변화가 전해져요.',
			paragraphs: [
				'주황색 점 하나를 눈으로 따라가 보세요. 원래 자리 근처에서 앞뒤로 왔다 갔다 해요. 이렇게 되풀이해서 움직이는 걸 ‘진동’이라고 해요.',
				'이번에는 점들을 한꺼번에 보세요. 점이 촘촘하게 모였다가 벌어지는 무늬가 오른쪽으로 가요. 이렇게 공기가 눌렸다 풀리는 변화가 우리 귀까지 전해져요.',
				'그림 한가운데 세로 점선이 보이나요? 바로 그 자리에서 공기가 눌렸다 풀리는 모습을 시간 순서대로 그리면 그래프에 구불구불한 선이 생겨요. 이 선을 ‘기록선’이라고 부를게요.'
			],
			details: {
				title: '기록선이 위아래로 움직이면 공기도 위아래로 움직이나요?',
				paragraphs: [
					'그림에서 공기 점은 스피커 앞에서 왼쪽과 오른쪽으로 움직여요. 가로로 늘어선 점들은 서로 다른 곳의 공기를 나타내요.',
					'기록선은 한곳에서 공기가 얼마나 눌렸다 풀리는지 그린 거예요. 이 그림에서는 오른쪽으로 갈수록 시간이 흘러요. 1초에 수백 번 떨리는 모습을 볼 수 있게 아주 짧은 순간을 느리게 펼쳐 보였어요.'
				]
			},
			sourceIds: ['tone-air']
		},
		{
			title: '같은 음을 더 크게 틀면 무엇이 달라질까요?',
			text: '‘크기 바꾸기’를 골라 보세요. 기록선에서 가운데선 위로 볼록 솟은 부분이 작은 산처럼 보이지요? 두 그래프 모두 1초를 똑같이 100조각으로 나눈 한 조각, 곧 0.01초를 보여 줘요.',
			paragraphs: [
				'‘작게’를 고르고 ‘현재 소리 듣기’를 눌러 보세요. 이번에는 ‘크게’를 고르고 다시 들어 보세요. 두 소리 모두 산이 네 개인데, 큰 소리 쪽 산이 더 높아요.',
				'가운데선에서 산꼭대기까지의 높이를 ‘진폭’이라고 해요. 공기가 평소보다 얼마나 더 세게 눌리는지 보여 줘요.',
				'같은 음에서 진폭을 키우면 소리가 더 크게 들려요. 피아노 건반을 힘껏 눌러도 여전히 ‘도’ 소리가 나는 것과 비슷해요.'
			],
			keyPoint: '소리를 키워도 산과 산 사이의 간격은 그대로예요.',
			details: {
				title: '가운데선 아래로 내려가면 공기가 없어지나요?',
				paragraphs: [
					'가운데의 0은 평소와 압력이 같다는 뜻이에요. 선이 위로 올라가면 공기가 평소보다 더 눌려서 압력이 높아져요. 아래로 내려가면 평소보다 압력이 낮아져요. 그때도 공기는 있어요.'
				]
			},
			sourceIds: ['tone-air', 'tone-amplitude']
		},
		{
			title: '높은 음에서는 산이 더 높아질까요?',
			text: '‘높낮이 바꾸기’에서 ‘낮은 음’, ‘중간 음’, ‘높은 음’을 차례로 골라 보세요. 하나씩 고를 때마다 ‘현재 소리 듣기’를 눌러도 좋아요.',
			paragraphs: [
				'‘바꾼 소리’의 산이 두 개, 네 개, 여덟 개로 늘어요. 그런데 산의 높이는 그대로예요.',
				'가운데선에서 출발해 산 하나와 골짜기 하나를 지나 가운데선으로 돌아오면 한 번 진동한 거예요. 1초에 몇 번 진동하는지를 ‘진동수’라고 해요.',
				'‘중간 음’의 400Hz는 ‘400헤르츠’라고 읽어요. 1초에 400번 진동한다는 뜻이에요. 아주 짧은 0.01초 동안에는 네 번 진동하지요.'
			],
			keyPoint: '높은 음일수록 같은 시간에 더 많이 진동해요. 그래서 기록선이 더 촘촘해져요.',
			details: {
				title: '높은 음은 더 빨리 도착하나요?',
				paragraphs: [
					'이 실험처럼 공기의 상태가 같으면 낮은 음과 높은 음이 전해지는 빠르기도 같아요. 높은 음에서는 한곳의 공기가 더 자주 눌려요. 그래서 공기가 촘촘하게 모인 곳과 그다음 모인 곳 사이가 더 가까워요.'
				]
			},
			sourceIds: ['tone-frequency']
		},
		{
			title: '작으면서 높은 소리도 만들 수 있을까요?',
			text: '‘자유 실험’에서 ‘크게·작게’ 조절기를 왼쪽으로 조금 옮겨 보세요. 산이 낮아져요. 이제 ‘낮은 음·높은 음’ 조절기만 오른쪽으로 옮기면 낮은 산들이 촘촘히 늘어서요.',
			paragraphs: [
				'‘기준 소리 듣기’와 ‘현재 소리 듣기’를 번갈아 눌러 보세요. ‘바꾼 소리’ 쪽은 산이 더 낮은데 음은 오히려 높지요?'
			],
			keyPoint:
				'같은 음을 더 크게 틀면 산이 높아져요. 진폭을 그대로 두고 음을 높이면 산이 더 촘촘해져요.',
			details: {
				title: '진폭이 두 배면 두 배 크게 들리나요?',
				paragraphs: [
					'진폭이 두 배가 되었다고 소리도 딱 두 배 크게 느껴지지는 않아요. 우리 귀는 낮은 음과 높은 음에도 조금씩 다르게 반응해요.',
					'스피커와 이어폰도 음에 따라 소리를 다르게 내요. 그래서 진폭 설정이 같아도 크기는 다르게 들릴 수 있어요. 높낮이를 비교할 때는 어느 쪽이 높은 음인지에 귀를 기울여 보세요.'
				]
			},
			sourceIds: ['tone-amplitude', 'tone-hearing']
		}
	]
};
