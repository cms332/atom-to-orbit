import type { Article } from './articles';
import type { ScienceSource } from '../data/science';

export const strawSources: ScienceSource[] = [
	{
		id: 'straw-air',
		label: 'American Chemical Society · The Amazing Drinking Bird',
		url: 'https://highschoolenergy.acs.org/what-is-energy/drinking-bird.html',
		basis: '빨대로 마실 때 컵 표면을 누르는 바깥 공기가 어떤 역할을 하는지 설명해요.'
	},
	{
		id: 'straw-height',
		label: 'Open Yale Courses · Fluid Dynamics and Statics',
		url: 'https://oyc.yale.edu/physics/phys-200/lecture-20',
		basis: '강의 2장에서 빨대로 물을 올리는 데 필요한 압력 차이와 물기둥 높이를 연결해요.'
	},
	{
		id: 'straw-pressure',
		label: 'OpenStax · Measuring Pressure',
		url: 'https://openstax.org/books/university-physics-volume-1/pages/14-2-measuring-pressure',
		basis: '물기둥의 높이 차이로 압력 차이를 재는 원리를 확인할 수 있어요.'
	},
	{
		id: 'straw-hole',
		label: 'Institute of Physics · Impossible Straws',
		url: 'https://spark.iop.org/impossible-straws',
		basis: '빨대 위쪽으로 바깥 공기가 들어오면 어떤 일이 생기는지 살펴보는 활동이에요.'
	}
].map((source) => ({ ...source, accessedAt: '2026-12-12' }));

export const drinkingStrawArticle: Article = {
	slug: 'how-do-drinking-straws-work',
	date: '2026-12-12',
	title: '빨대로 마시면 음료는 어떻게 입까지 올라올까?',
	category: '물과 얼음',
	categoryId: 'water-and-ice',
	diagram: 'drinking-straw',
	intro:
		'컵을 기울이지 않고도 주스를 한 모금 마실 수 있어요. 투명한 빨대 속 물 높이를 바꾸며, 눈에 보이지 않는 공기가 무슨 일을 하는지 살펴봐요.',
	opening: [
		'컵에 투명한 빨대를 꽂아 보세요. 처음에는 빨대 안에도, 밖에도 주스가 거의 같은 높이까지 차 있어요. 그런데 빨대를 입술로 감싸고 한 모금 마시면 빨대 속 주스가 쏙 올라와요.'
	],
	takeaway: '컵은 가만히 있는데, 무엇이 주스를 위로 밀어 줄까요?',
	sourceIds: strawSources.map((source) => source.id),
	sections: [
		{
			title: '컵 위에도, 빨대 안에도 공기가 있어요',
			text: '물이 든 컵을 떠올려 보세요. 물 표면 위에는 무엇이 있을까요? 눈에 보이지 않아도 공기가 있어요. 빨대 속 물 위에도 공기가 있지요.',
			paragraphs: [
				'공기는 닿아 있는 면을 여러 방향으로 밀어요. 공기가 같은 넓이의 면을 얼마나 세게 누르는지 나타내는 것을 ‘공기 압력’이라고 해요. 빨대 윗끝이 열려 있을 때는 두 물 표면을 누르는 공기 압력이 같아요.'
			],
			sourceIds: ['straw-air', 'straw-height']
		},
		{
			title: '한 모금 빨면 어디가 달라질까요?',
			text: '입술로 빨대 윗끝을 감싸고 빨면 입 안과 빨대 위쪽의 공기 압력이 낮아져요. 컵 표면에서는 바깥 공기가 아까와 같은 세기로 누르고 있어요.',
			paragraphs: [
				'컵 속 물과 빨대 속 물은 빨대의 아래쪽 구멍으로 이어져 있어요. 이제 컵 쪽에서 더 세게 누르니, 물이 그 구멍으로 들어가 빨대를 따라 올라와요.'
			]
		},
		{
			title: '물을 입 높이까지 올려 볼까요?',
			text: '이번에는 주스 대신 맑은 물로 해 봐요. 컵의 물 표면에 있는 0cm 눈금을 찾으세요. ‘조금 낮추기’를 누르면 빨대 속 물은 어느 눈금에 닿을까요?',
			paragraphs: [
				'‘더 낮추기’도 눌러 보세요. 물이 입 높이에 닿았을 때 빨대에서 입을 떼면 어떻게 될까요? 먼저 예상하고 눌러 보세요.'
			],
			visual: 'straw-pressure'
		},
		{
			title: '물을 더 높이 올리려면?',
			text: '그림에서 물은 10cm에서도, 20cm에서도 멈출 수 있었어요. 같은 굵기의 빨대에서 물이 더 높이 차면 그만큼 물기둥도 무거워져요.',
			paragraphs: [
				'더 무거운 물기둥을 받치려면 컵 표면과 빨대 위쪽의 압력 차이가 더 커야 해요. 체험에서 바깥 공기는 그대로 두고 빨대 위쪽의 압력만 더 낮춘 까닭이에요.'
			],
			sourceIds: ['straw-height']
		},
		{
			title: '구멍 난 빨대로 마시면 어떨까요?',
			text: '물 밖으로 나온 빨대 옆면에 작은 구멍이 있다고 상상해 보세요. 한 모금 빨면 그 구멍으로도 바깥 공기가 들어와요.',
			paragraphs: [
				'그러면 입술로 윗끝을 꼭 감싸도 빨대 위쪽의 압력을 낮게 유지하기 어려워요. 그래서 멀쩡한 빨대를 쓸 때보다 음료가 잘 올라오지 않을 수 있어요.'
			],
			sourceIds: ['straw-hole']
		}
	],
	closing: {
		title: '다시, 주스 한 모금',
		paragraphs: [
			'다음에 투명한 빨대로 주스를 마시면 컵 표면도 함께 보세요. 그곳을 누르는 바깥 공기와 입 안에서 달라진 압력이, 눈앞에서 올라오는 주스 한 모금에 담겨 있어요.'
		]
	}
};
