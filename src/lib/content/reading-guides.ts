import type { Article } from './articles';

// One concrete observation for each story. A target is only needed when the
// main activity is further down the article, after one or more explanations.
type ReadingGuide = {
	cue: string;
	activity?: { visual: NonNullable<Article['sections'][number]['visual']>; label: string };
};

export const readingGuides: Record<Article['diagram'], ReadingGuide> = {
	'motion-graphs': {
		cue: '자동차를 멈춰 보세요. 두 그래프에서 선이 어떻게 달라지나요?'
	},
	loudness: {
		cue: '같은 음을 작게, 크게 들어 보고 그래프의 산을 비교해요.'
	},
	coaster: {
		cue: '출발하는 높이를 바꿔서 두 번째 언덕을 넘어 보세요.'
	},
	raindrop: {
		cue: '작은 빗방울을 키우면서 아래쪽 모양을 살펴봐요.',
		activity: { visual: 'rain-shape', label: '빗방울 크기 바꿔 보기' }
	},
	'moon-drive': {
		cue: '하루를 꼬박 달리면 달까지 가는 길에서 어디쯤 올까요?',
		activity: { visual: 'moon-road', label: '달까지 자동차로 달려 보기' }
	},
	siren: {
		cue: '구급차가 다가올 때와 멀어질 때 소리의 물결을 비교해요.',
		activity: { visual: 'siren-pass', label: '지나가는 사이렌 관찰하기' }
	},
	'space-sound': {
		cue: '공기가 있을 때와 없을 때 똑같은 종을 울려 봐요.',
		activity: { visual: 'bell-comparison', label: '두 종을 함께 울려 보기' }
	},
	'drinking-straw': {
		cue: '빨대 속 공기가 물을 덜 누르면 물높이는 어떻게 될까요?',
		activity: { visual: 'straw-pressure', label: '빨대 속 물높이 바꿔 보기' }
	},
	'ball-orbit': {
		cue: '공을 조금 더 빠르게 보내 보세요. 땅에 닿을까요, 지구를 돌까요?',
		activity: { visual: 'ball-orbit', label: '공의 빠르기 바꿔 보기' }
	},
	'train-jump': {
		cue: '같은 점프를 기차 안과 기차 밖에서 나란히 살펴봐요.',
		activity: { visual: 'train-jump', label: '두 친구의 눈으로 점프 보기' }
	},
	submarine: {
		cue: '물탱크를 채우고 비울 때 두 화살표 중 어느 쪽이 달라질까요?',
		activity: { visual: 'submarine-lab', label: '잠수함 물탱크 조절하기' }
	},
	'gravity-jump': {
		cue: '같은 빠르기로 뛰어올라 지구와 달, 화성에서 착지하는 순간을 비교해요.',
		activity: { visual: 'gravity-jump', label: '세 곳에서 동시에 뛰어 보기' }
	},
	'melting-ice': {
		cue: '얼음을 조금씩 녹이며 처음 물높이와 비교해요.'
	},
	thunder: {
		cue: '번개가 친 곳을 더 멀리 옮겨 보세요. 천둥을 얼마나 기다릴까요?',
		activity: { visual: 'thunder-travel', label: '천둥이 올 때까지 시간 재기' }
	},
	'winter-days': {
		cue: '한낮에서 다섯 시간이 지난 뒤, 어느 계절에 벌써 밤이 됐을까요?',
		activity: { visual: 'daylight-comparison', label: '계절별 낮과 밤 비교하기' }
	},
	floating: {
		cue: '공이 떨어질 때 바닥도 함께 내려가면 둘 사이의 간격은 어떻게 될까요?',
		activity: { visual: 'falling-rooms', label: '두 방에서 공 떨어뜨리기' }
	},
	'moon-face': {
		cue: '달이 지구를 반 바퀴 돌 때 달에 붙인 세모가 어디를 향하는지 봐요.',
		activity: { visual: 'moon-rotation', label: '달에 붙인 표식 따라가기' }
	},
	'sky-colors': {
		cue: '한낮과 해 질 무렵, 햇빛이 공기 속을 지나는 길을 따라가요.',
		activity: { visual: 'sky-colors', label: '태양의 높이 바꿔 보기' }
	},
	starlight: {
		cue: '달과 태양, 먼 별에서 출발한 빛이 지구까지 오는 시간을 재 봐요.',
		activity: { visual: 'light-travel', label: '빛의 여행 따라가기' }
	},
	'atomic-space': {
		cue: '수소 원자의 핵을 구슬만큼 키우면 전자는 얼마나 멀리 있을까요?',
		activity: { visual: 'atomic-distance', label: '원자핵 가까이 확대해 보기' }
	},
	motion: {
		cue: '달리던 기차가 갑자기 느려지면 컵 속 물은 어느 쪽으로 쏠릴까요?',
		activity: { visual: 'inertia', label: '기차 안 물컵 살펴보기' }
	},
	moon: {
		cue: '지구를 농구공으로 줄여 봐요. 달을 놓으려면 몇 걸음 가야 할까요?',
		activity: { visual: 'earth-moon-balls', label: '농구공과 테니스공으로 거리 보기' }
	},
	atom: {
		cue: '원자를 구슬만큼 키우면 탁구공은 달보다 커질까요?',
		activity: { visual: 'atom-ball-moon', label: '커진 탁구공과 달 비교하기' }
	}
};
