import { articles, type Article } from './articles';
import { readingGuides } from './reading-guides';

// Readers often use a different everyday word than the one in the headline.
const topics: Record<Article['diagram'], string> = {
	'motion-graphs': '자동차 속력 속도 거리 차 그래프',
	loudness: '소리 음높이 음량 진폭 진동수 파동 소음',
	coaster: '롤러코스터 놀이공원 높이 속력 마찰 에너지',
	raindrop: '비 물 모양 표면장력 물방울',
	'moon-drive': '달 차 자동차 우주여행 시간 거리',
	siren: '구급차 차 소리 음높이 도플러 효과 파동 주파수',
	'space-sound': '종 소리 진공 공기 진동 폭발 우주복',
	'drinking-straw': '물 컵 빨대 공기 압력 기압 음료',
	'ball-orbit': '공 인공위성 속력 탈출 중력 궤도',
	'train-jump': '차 기차 점프 관성 속도 승강장',
	submarine: '물 부력 무게 물탱크 가라앉기 잠수',
	'gravity-jump': '달 점프 중력 뛰기 화성',
	'melting-ice': '물 컵 얼음 부력 밀도 녹이기',
	thunder: '빛 소리 번개 천둥 속력 도착 시간',
	'winter-days': '해 낮 밤 일몰 동지 여름 겨울 계절 자전축 햇빛',
	floating: '공 우주인 무중력 중력 자유낙하 우주정거장',
	'moon-face': '달 자전 공전 뒷면 앞면',
	'sky-colors': '빛 해 산란 태양 일몰 햇빛 노을',
	starlight: '별 달 해 빛 별빛 태양 우주 은하 광년',
	'atomic-space': '원자 전자 수소 원자핵 전자구름 빈 공간',
	motion: '해 차 물 컵 기차 관성 지구 자전 공전 은하 태양계',
	moon: '달 공 빛 농구공 테니스공 달빛 거리',
	atom: '달 공 원자 탁구공 크기 나노미터 로그 눈금'
};

function compact(s: string) {
	return s.normalize('NFC').toLowerCase().replace(/\s+/g, '');
}

const index = articles.map((article) => {
	const tags = topics[article.diagram].split(' ');
	const text = compact(
		[
			article.title,
			article.category,
			readingGuides[article.diagram].cue,
			...article.sections.map((s) => s.title),
			...tags
		].join('·')
	);
	return { article, tags, text };
});
// Treat short nouns such as 달, 물 or 차 as subjects. Otherwise a search for
// the Moon would also return ‘달리는 차’ and ‘달라질까’.
const shortNames = new Set(index.flatMap(({ tags }) => tags.filter((t) => t.length === 1)));

export function findStories(query: string): Article[] {
	const joined = compact(query);
	if (!joined) return articles;
	const words = query.trim().split(/\s+/).map(compact);
	return index
		.filter(
			({ text, tags }) =>
				(words.length > 1 && text.includes(joined)) ||
				words.every((word) => (shortNames.has(word) ? tags.includes(word) : text.includes(word)))
		)
		.map(({ article }) => article);
}
