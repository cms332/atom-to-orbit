import { graphArticle } from './motion-graphs-article';
import { loudnessArticle } from './loudness-article';
import { coasterArticle } from './coaster-article';
import { rainArticle } from './raindrop-article';
import { moonDriveArticle } from './moon-drive-article';
import { sirenArticle } from './siren-article';
import { spaceSoundArticle } from './space-sound-article';
import { drinkingStrawArticle } from './drinking-straw-article';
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
	/** Confirmed publication and subsequent substantive editorial changes, in Korea. */
	date?: string;
	updated?: string;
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
		| 'drinking-straw'
		| 'space-sound'
		| 'siren'
		| 'moon-drive'
		| 'raindrop'
		| 'coaster'
		| 'loudness'
		| 'motion-graphs'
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
			| 'straw-pressure'
			| 'bell-comparison'
			| 'siren-pass'
			| 'moon-road'
			| 'rain-shape'
			| 'rain-faucet'
			| 'rain-breakup'
			| 'drive-times'
			| 'suit-radio'
			| 'train-jump'
			| 'ball-orbit'
			| 'gravity-jump';
	}[];
	takeaway: string;
}
export const articles: Article[] = [
	graphArticle,
	loudnessArticle,
	coasterArticle,
	rainArticle,
	moonDriveArticle,
	sirenArticle,
	spaceSoundArticle,
	drinkingStrawArticle,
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

// Curated independently of the catalogue's publication order.
export const homeExperiments: Article[] = [sirenArticle, gravityJumpArticle, coasterArticle];
export const otherStories = articles.filter((article) => !homeExperiments.includes(article));

// Intentional reading paths. The catalogue remains the full, chronological list.
export const nextStories: Record<Article['diagram'], [Article, Article, Article]> = {
	'motion-graphs': [trainJumpArticle, coasterArticle, motionArticle],
	loudness: [sirenArticle, spaceSoundArticle, thunderArticle],
	coaster: [graphArticle, ballOrbitArticle, trainJumpArticle],
	raindrop: [thunderArticle, meltingIceArticle, skyColorsArticle],
	'moon-drive': [graphArticle, moonFaceArticle, starlightArticle],
	siren: [loudnessArticle, trainJumpArticle, graphArticle],
	'space-sound': [loudnessArticle, starlightArticle, floatingArticle],
	'drinking-straw': [rainArticle, meltingIceArticle, spaceSoundArticle],
	'ball-orbit': [gravityJumpArticle, earthMoonArticle, motionArticle],
	'train-jump': [graphArticle, coasterArticle, sirenArticle],
	submarine: [drinkingStrawArticle, floatingArticle, rainArticle],
	'gravity-jump': [trainJumpArticle, coasterArticle, ballOrbitArticle],
	'melting-ice': [submarineArticle, rainArticle, atomicSpaceArticle],
	thunder: [sirenArticle, spaceSoundArticle, rainArticle],
	'winter-days': [moonFaceArticle, starlightArticle, meltingIceArticle],
	floating: [ballOrbitArticle, gravityJumpArticle, trainJumpArticle],
	'moon-face': [earthMoonArticle, winterDaysArticle, moonDriveArticle],
	'sky-colors': [starlightArticle, winterDaysArticle, thunderArticle],
	starlight: [earthMoonArticle, motionArticle, skyColorsArticle],
	'atomic-space': [atomicScaleArticle, meltingIceArticle, rainArticle],
	motion: [trainJumpArticle, moonFaceArticle, ballOrbitArticle],
	moon: [moonDriveArticle, moonFaceArticle, starlightArticle],
	atom: [atomicSpaceArticle, earthMoonArticle, starlightArticle]
};

export const articleTopics = [
	{ id: 'all', label: '전체' },
	...new Map(
		articles.map((article) => [
			article.categoryId,
			{ id: article.categoryId, label: article.category }
		])
	).values()
];
