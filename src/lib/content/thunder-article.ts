import type { Article } from './articles';
import { thunderSources } from '../data/thunder';
import { lightSpeed } from '../data/earth-moon-sources';

export const thunderArticle: Article = {
	slug: 'why-thunder-comes-after-lightning',
	date: '2026-12-02',
	updated: '2026-12-12',
	title: '번개가 번쩍인 뒤, 천둥은 왜 늦게 들릴까?',
	category: '빛과 소리',
	categoryId: 'light-and-sound',
	diagram: 'thunder',
	intro:
		'번쩍, 그리고 잠시 뒤 우르릉! 번개가 친 곳까지의 거리를 바꾸며 빛과 소리가 도착하는 순간을 비교해 보세요.',
	opening: [
		'비 오는 날, 방 안이 잠깐 환해졌어요. 밖에서 번개가 친 거예요. 그런데 하늘은 잠시 조용해요. 조금 뒤에야 “우르릉!” 소리가 들려요.'
	],
	takeaway: '번개와 천둥 사이의 짧은 기다림. 그동안 하늘에서는 무슨 일이 일어나고 있을까요?',
	sourceIds: [...thunderSources.map((s) => s.id), lightSpeed.sourceId, 'float-earth'],
	sourceNote: '그림 속 기다림은 빛과 소리의 빠르기로 계산한 시간이에요.',
	sections: [
		{
			title: '번개가 공기를 흔들어요',
			text: '번개는 공기 속에서 전기가 순간적으로 흐르는 현상이에요. 이때 밝은 빛이 나고, 번개가 지나간 길의 공기가 아주 빠르게 뜨거워져요.',
			paragraphs: [
				'뜨거워진 공기는 갑자기 부풀어 오르며 주변 공기를 세게 밀어요. 그 떨림이 공기를 따라 퍼져 우리 귀에 닿으면 “우르릉!” 하고 들려요. 그 소리가 바로 천둥이에요.'
			],
			sourceIds: ['thunder-origin']
		},
		{
			title: '빛이 먼저, 소리가 나중에',
			text: '빛과 소리는 거의 같은 때에 생겨요. 둘 다 이동하는 데 시간이 걸리는데, 빛이 훨씬 빨라요.',
			paragraphs: [
				'1km 떨어진 곳에서 번개가 쳤다고 해 볼까요? 빛은 눈 깜짝할 사이에 도착해요. 소리는 같은 거리를 오는 데 약 3초가 걸려요.',
				'번개를 본 뒤 하늘이 조용한 동안에도, 소리는 이미 우리 쪽으로 오고 있어요.'
			],
			keyPoint: '천둥 소리는 번개가 칠 때 생겨요. 우리 귀에 도착하는 데 시간이 걸려요.',
			visual: 'thunder-speeds',
			details: {
				title: '빛도 시간이 걸릴까요?',
				paragraphs: [
					'빛이 1km를 오는 데는 약 0.0000033초가 걸려요. 너무 짧아서 우리는 거의 바로 본 것처럼 느껴요.'
				]
			},
			sourceIds: ['thunder-signals', 'thunder-speed', lightSpeed.sourceId, 'float-earth']
		},
		{
			title: '직접 기다려 볼까요?',
			text: '먼저 1km에서 시작해 보세요. 번개가 번쩍인 자리에 생긴 원이 점점 커져요. 소리가 깃발까지 오는 데 얼마나 걸릴까요?',
			paragraphs: [
				'이번에는 3km로 바꾸고 다시 시작해 보세요. 기다리는 동안 무엇이 달라지나요? 소리를 꺼도 시계와 도착 표시로 확인할 수 있어요.'
			],
			visual: 'thunder-travel',
			sourceIds: ['thunder-distance']
		},
		{
			title: '멀수록 더 오래 기다려요',
			text: '이 그림에서 소리는 1초마다 같은 거리만큼 나아가요. 그래서 번개가 친 곳이 1km에서 3km로 세 배 멀어지면, 천둥을 기다리는 시간도 세 배가 돼요.',
			paragraphs: [
				'번개를 보고 나서 천둥이 들리기까지의 시간은 번개가 얼마나 멀리서 쳤는지 짐작하는 단서가 돼요.'
			],
			visual: 'thunder-waits',
			details: {
				title: '천둥은 왜 ‘우르르’ 길게 들릴까요?',
				paragraphs: [
					'번개는 길고 구불구불한 길을 만들기도 해요. 그 길의 여러 곳에서 소리가 생겨요. 우리와 가까운 부분에서 난 소리는 먼저 도착하고, 더 먼 부분에서 난 소리는 나중에 도착해요. 그래서 한 번의 번개도 길게 들릴 수 있어요.'
				]
			},
			sourceIds: ['thunder-rumble']
		},
		{
			title: '불꽃놀이에서도 만날 수 있어요',
			text: '멀리서 불꽃놀이를 볼 때도 비슷해요. 하늘에 불꽃이 먼저 펼쳐지고, “펑!” 하는 소리는 조금 뒤에 들릴 때가 있지요. 불꽃이 만든 빛이 소리보다 먼저 도착했기 때문이에요.',
			paragraphs: [
				'다음에 실내에서 번개를 본다면 잠깐의 고요함이 조금 다르게 느껴질 거예요. 소리가 아직 우리에게 오는 시간이니까요.'
			],
			keyPoint:
				'밖에서 번개가 보이거나 천둥이 들리면 곧바로 튼튼한 건물 안으로 들어가요. 거리를 바꾸며 기다려 보는 실험은 여기서 화면으로 해요.',
			sourceIds: ['thunder-safety']
		}
	]
};
