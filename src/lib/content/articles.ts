import { ballOrbitArticle } from './ball-orbit-article';
import { trainJumpArticle } from './train-jump-article';
import { submarineArticle } from './submarine-article';
import { gravityJumpArticle } from './gravity-jump-article';
import { meltingIceArticle } from './melting-ice-article';
import { thunderArticle } from './thunder-article';
import { winterDaysArticle } from './winter-days-article';
import { floatingArticle } from './floating-article';
import { moonFaceArticle } from './moon-face-article';
import { motionArticle } from './motion-article';
import { atomicSpaceArticle } from './atomic-space-article';
import { atomicScaleArticle } from './atomic-scale-article';
import { earthMoonArticle } from './earth-moon-article';
import { starlightArticle } from './starlight-article';
import { skyColorsArticle } from './sky-colors-article';

export interface Article {
	slug: string;
	title: string;
	category: string;
	categoryId: string;
	intro: string;
	date?: string;
	sourceIds: string[];
	diagram:
		| 'moon'
		| 'atom'
		| 'motion'
		| 'atomic-space'
		| 'starlight'
		| 'sky-colors'
		| 'moon-face'
		| 'floating'
		| 'winter-days'
		| 'thunder'
		| 'melting-ice'
		| 'submarine'
		| 'train-jump'
		| 'ball-orbit'
		| 'gravity-jump';
	opening?: string[];
	sourceNote?: string;
	closing?: { title: string; paragraphs: string[]; keyPoint?: string };
	sections: {
		title: string;
		text: string;
		paragraphs?: string[];
		keyPoint?: string;
		aside?: { title: string; paragraphs: string[] };
		details?: { title: string; paragraphs: string[] };
		sourceIds?: string[];
		visual?:
			| 'sky-colors'
			| 'sky-comparison'
			| 'light-travel'
			| 'inertia'
			| 'frames'
			| 'atomic-distance'
			| 'atomic-probability'
			| 'atomic-reference'
			| 'atom-ball-moon'
			| 'earth-moon-distance'
			| 'earth-moon-balls'
			| 'log-steps'
			| 'moon-rotation'
			| 'moon-lighting'
			| 'falling-rooms'
			| 'station-orbit'
			| 'season-tilt'
			| 'daylight-comparison'
			| 'thunder-travel'
			| 'thunder-speeds'
			| 'thunder-waits'
			| 'ice-volume'
			| 'submarine-cutaway'
			| 'submarine-lab'
			| 'train-jump'
			| 'ball-orbit'
			| 'gravity-jump';
	}[];
	takeaway: string;
}
export const articles: Article[] = [
	ballOrbitArticle,
	trainJumpArticle,
	submarineArticle,
	gravityJumpArticle,
	meltingIceArticle,
	thunderArticle,
	winterDaysArticle,
	floatingArticle,
	moonFaceArticle,
	skyColorsArticle,
	starlightArticle,
	atomicSpaceArticle,
	motionArticle,
	earthMoonArticle,
	atomicScaleArticle
];

export const articleTopics = [
	{ id: 'all', label: '전체' },
	...new Map(
		articles.map((article) => [
			article.categoryId,
			{ id: article.categoryId, label: article.category }
		])
	).values()
];
