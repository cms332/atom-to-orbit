import { objects, type ScaleObject } from '../data/science';
import { converted, objectLength } from '../utils/scales';

// The nouns name the exact dimensions being compared. The SI values and
// citations always come from the same catalogue as the scene and the ruler.
const examples: Record<string, [dimension: string, peer: string]> = {
	atom: ['원자의 기준 길이', 'dna'],
	dna: ['DNA 한 가닥 굵기', 'virus'],
	virus: ['둥근 H1N1 바이러스 평균 지름', 'ecoli'],
	ecoli: ['대장균 몸통 길이', 'red-cell'],
	'red-cell': ['적혈구 지름', 'hair'],
	hair: ['머리카락 한 올의 굵기', 'red-cell'],
	lead: ['샤프심 굵기', 'hair'],
	battery: ['AA 건전지 최대 지름', 'lead'],
	coin: ['100원 동전 지름', 'battery'],
	ball: ['탁구공 지름', 'coin'],
	football: ['축구공 지름', 'ball'],
	table: ['탁구대 긴 쪽 길이', 'ball'],
	whale: ['아주 큰 대왕고래 한 마리의 몸길이', 'table'],
	iss: ['국제우주정거장의 양쪽 태양전지판 끝 사이 거리', 'whale'],
	tower: ['롯데월드타워 꼭대기까지의 높이', 'iss'],
	phobos: ['포보스에서 가장 긴 쪽의 길이', 'tower'],
	vesta: ['베스타 평균 지름', 'phobos'],
	moon: ['달 지름', 'vesta'],
	mercury: ['수성 지름', 'moon'],
	mars: ['화성 지름', 'moon'],
	venus: ['금성 지름', 'mars'],
	earth: ['지구 지름', 'moon'],
	neptune: ['해왕성 지름', 'earth'],
	uranus: ['천왕성 지름', 'earth'],
	saturn: ['고리를 뺀 토성 지름', 'earth'],
	jupiter: ['목성 지름', 'earth'],
	sun: ['태양 지름', 'earth']
};

export function lengthComparison(object: ScaleObject) {
	const other = objects.find((item) => item.id === examples[object.id]?.[1]);
	if (!other) return;
	const [larger, smaller] = object.meters >= other.meters ? [object, other] : [other, object];
	const size = examples[larger.id][0];
	const topic = size.endsWith('지름') ? '은' : '는';
	const ratio = larger.meters / smaller.meters;
	const times = new Intl.NumberFormat('ko-KR', {
		maximumSignificantDigits: ratio >= 100 ? 3 : 2
	}).format(ratio);
	return {
		other,
		larger,
		smaller,
		ratio,
		times,
		// Keep the smaller object's unit on both sides of the division.
		dividend: converted(larger.meters, larger.displayDigits, smaller.meters),
		divisor: objectLength(smaller),
		text: `${size}${topic} ${examples[smaller.id][0]}의`
	};
}
