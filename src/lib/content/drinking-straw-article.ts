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
		'주스가 든 컵에 투명한 빨대를 꽂아 보세요. 처음엔 빨대 안과 밖의 주스 높이가 거의 같아요. 그런데 한 모금 빨면 빨대 속 주스만 쏙 올라오지요.',
	opening: [
		'한 모금 마시기 전에는 주스와 입 사이에 무엇이 있었을까요? 빨대 위쪽에는 눈에 보이지 않는 공기가 들어 있었어요.'
	],
	takeaway: '컵은 가만히 있는데, 무엇이 주스를 위로 밀어 줄까요?',
	sourceIds: strawSources.map((source) => source.id),
	sections: [
		{
			title: '공기가 물을 누르고 있어요',
			text: '이번에는 주스 대신 물이 든 컵으로 살펴봐요. 바깥 공기는 컵에 담긴 물을 눌러요. 빨대 안에서도 공기가 물을 누르고 있어요.',
			paragraphs: [
				'공기가 같은 넓이의 물 표면을 얼마나 세게 누르는지 나타낸 값이 ‘공기 압력’이에요. 빨대 위쪽이 열려 있으면 공기가 드나들 수 있어서 양쪽의 압력이 같아요.'
			],
			sourceIds: ['straw-air', 'straw-height']
		},
		{
			title: '한 모금 빨면 어디가 달라질까요?',
			text: '입술로 빨대 끝을 꼭 감싸고 빨면 빨대 속 공기가 입안으로 들어와요. 그러면 빨대 위쪽의 공기 압력이 낮아져요. 물을 누르는 힘이 약해진 거예요.',
			paragraphs: [
				'바깥 공기는 여전히 컵에 담긴 물을 같은 세기로 눌러요. 이제 컵 쪽에서 더 세게 누르니까 물이 빨대 아래쪽 구멍으로 밀려 들어가요. 그 물이 빨대를 따라 올라오지요.'
			]
		},
		{
			title: '물을 입 높이까지 올려 볼까요?',
			text: '컵의 물 표면이 0cm예요. ‘조금 낮추기’를 눌러 빨대 위쪽의 공기 압력을 낮춰 보세요. 빨대 속 물은 어느 쪽으로 움직이나요?',
			paragraphs: [
				'이번에는 ‘더 낮추기’를 눌러 보세요. 물이 입 높이까지 올라오면 ‘입 떼기’를 눌러 물이 어디까지 내려가는지 살펴봐요.'
			],
			visual: 'straw-pressure'
		},
		{
			title: '물을 더 높이 올리려면?',
			text: '‘입 떼기’를 누르니 양쪽의 공기 압력이 다시 같아져 물이 0cm까지 내려왔어요. 이제 ‘조금 낮추기’를 다시 눌러 보세요. 물이 10cm 올라왔지요?',
			paragraphs: [
				'0cm 눈금 위로 길쭉하게 올라온 물을 ‘물기둥’이라고 해요. ‘더 낮추기’를 누르면 물기둥이 20cm까지 자라요. 같은 빨대에서 물기둥의 높이가 두 배가 되면 무게도 두 배가 돼요.',
				'더 무거운 물기둥을 받치려면 양쪽의 압력 차이도 더 커야 해요. 그래서 빨대 위쪽의 압력을 한 번 더 낮춘 거예요.'
			],
			sourceIds: ['straw-height']
		},
		{
			title: '구멍 난 빨대로 마시면 어떨까요?',
			text: '물 밖으로 나온 빨대 옆면에 작은 구멍이 있다고 상상해 보세요. 한 모금 빨면 그 구멍으로도 바깥 공기가 들어와요.',
			paragraphs: [
				'옆에서 공기가 자꾸 들어오니 빨대 속 공기 압력이 충분히 낮아지기 어려워요. 그래서 음료가 잘 올라오지 않을 수 있어요.'
			],
			sourceIds: ['straw-hole']
		}
	],
	closing: {
		title: '다시, 주스 한 모금',
		paragraphs: [
			'다음에 주스를 마실 때는 컵에 담긴 주스도 살펴보세요. 내가 빨대 속 공기를 빨아들이면, 바깥 공기가 주스 표면을 눌러 빨대 속으로 주스를 밀어 올려요.'
		]
	}
};
