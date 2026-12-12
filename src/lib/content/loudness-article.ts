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
		'피아노에서 같은 건반을 살짝 눌렀다가 힘껏 누르면 옆 건반의 음이 날까요? 소리를 직접 바꿔 가며 눈과 귀로 비교해 봐요.',
	takeaway: '짧은 소리를 들어 보세요. 그다음 ‘공기 움직임 보기’를 누르고 주황색 점을 따라가 봐요.',
	sourceIds: loudnessSources.map((s) => s.id),
	sourceNote:
		'실험에 쓴 소리는 한 가지 진동수로 만든 순음이에요. A2O에서 비교하기 좋게 진폭과 진동수, 관찰 시간을 정했어요. 기록선은 설정값으로 그렸어요.',
	sections: [
		{
			title: '소리가 오면 공기도 쭉 따라올까요?',
			text: '스피커 앞쪽이 떨리면 바로 앞의 공기가 밀려요. 그 공기가 옆의 공기를 밀고, 또 그 옆으로 변화가 전해져요.',
			paragraphs: [
				'그림에서 주황색 점 하나만 보면 원래 자리 근처에서 앞뒤로 왔다 갔다 해요. 이렇게 되풀이해서 움직이는 걸 ‘진동’이라고 해요.',
				'이제 점들을 한꺼번에 보세요. 점이 촘촘하게 모였다가 벌어지는 무늬는 오른쪽으로 가요. 이렇게 공기가 눌렸다 풀리는 변화가 우리 귀까지 전해져요.'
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
			text: '‘크기 바꾸기’에서 ‘작게’와 ‘크게’를 번갈아 골라 보세요. 두 기록선에 그려진 산을 세어 보면 어느 쪽도 네 개예요. 그런데 산꼭대기까지의 높이는 다르지요.',
			paragraphs: [
				'가운데선에서 산꼭대기까지의 높이를 ‘진폭’이라고 해요. 공기가 평소보다 얼마나 더 세게 눌리는지 보여 줘요.',
				'같은 음에서 진폭을 키우면 소리가 더 크게 들려요. 피아노에서 같은 건반을 더 힘껏 눌러도 옆 건반의 음으로 바뀌지 않는 것과 비슷해요.'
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
			text: '이번에는 ‘높낮이 바꾸기’에서 ‘낮은 음’과 ‘높은 음’을 골라 보세요. 똑같은 0.01초 동안 산이 두 개 보였다가 여덟 개로 늘어요. 산꼭대기의 높이는 그대로예요.',
			paragraphs: [
				'산 하나와 골짜기 하나를 지나 처음 모습으로 돌아오면 한 번 진동한 거예요. 1초에 몇 번 진동하는지를 ‘진동수’라고 해요.',
				'Hz는 ‘헤르츠’라고 읽어요. 400Hz라면 1초에 400번 진동해요. 1초를 똑같이 100조각으로 나눈 한 조각, 곧 0.01초 동안에는 네 번 진동하지요.'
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
			title: '두 기록선만 보고 소리를 만들 수 있을까요?',
			text: '‘바뀐 설정 찾기’에서 두 기록선을 비교해 보세요. 산의 높이가 달라졌나요? 아니면 같은 시간에 들어 있는 산의 수가 달라졌나요?',
			paragraphs: [
				'‘마지막 도전’에서는 두 조절기를 모두 쓸 수 있어요. 먼저 음의 높낮이를 그대로 두고 더 작은 소리를 만들어 보세요. 다음에는 진폭을 그대로 두고 더 높은 음을 만들어 보세요.'
			],
			keyPoint: '진폭은 얼마나 크게 변하는지, 진동수는 얼마나 자주 되풀이되는지 알려 줘요.',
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
