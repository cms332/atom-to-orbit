import type { ScienceSource } from './science';

// Educational freshwater tank. Depth and velocity are positive downwards.
export const subModel = {
	densityKgM3: 1000,
	gravityMS2: 9.8,
	volumeM3: 0.1,
	lengthRadiusM: 0.5,
	heightRadiusM: 0.25,
	emptyKg: 90,
	capacityL: 20,
	flowLPerS: 1,
	dragKgPerS: 120,
	bottomM: 4,
	stepS: 1 / 120
} as const;

export interface DiveState {
	waterL: number;
	depthM: number;
	velocityMS: number;
}
export const initialDive: Readonly<DiveState> = { waterL: 10, depthM: 1.5, velocityMS: 0 };
export const floorDepth = subModel.bottomM - subModel.heightRadiusM;

export function diveForces({ waterL, depthM }: DiveState) {
	const s = Math.max(-1, Math.min(1, depthM / subModel.heightRadiusM));
	const volumeM3 = (subModel.volumeM3 * (2 + 3 * s - s ** 3)) / 4;
	const massKg = subModel.emptyKg + (waterL * subModel.densityKgM3) / 1000;
	return {
		massKg,
		volumeM3,
		weightN: massKg * subModel.gravityMS2,
		buoyancyN: subModel.densityKgM3 * subModel.gravityMS2 * volumeM3
	};
}

export function stepDive(state: DiveState, targetL: number): DiveState {
	const { stepS, flowLPerS, dragKgPerS } = subModel;
	const delta = Math.min(Math.abs(targetL - state.waterL), flowLPerS * stepS);
	const waterL = state.waterL + Math.sign(targetL - state.waterL) * delta;
	const { weightN, buoyancyN, massKg } = diveForces({ ...state, waterL });
	// Intake joins from still water. Outflow carries the craft's current vertical velocity.
	const oldKg = subModel.emptyKg + (state.waterL * subModel.densityKgM3) / 1000;
	const afterFlow = waterL > state.waterL ? (state.velocityMS * oldKg) / massKg : state.velocityMS;
	const velocityMS = afterFlow + ((weightN - buoyancyN - dragKgPerS * afterFlow) / massKg) * stepS;
	const depthM = state.depthM + velocityMS * stepS;
	if (depthM >= floorDepth && velocityMS >= 0) return { waterL, depthM: floorDepth, velocityMS: 0 };
	return { waterL, depthM, velocityMS };
}

export const submarineSources: ScienceSource[] = [
	{
		id: 'sub-tank',
		label: '미국 해군 해저박물관 · Ballast and Buoyancy',
		url: 'https://www.navalunderseamuseum.org/wp-content/uploads/2020/06/Ballast-and-Buoyancy.pdf',
		basis: '물탱크에 물을 들이고 저장한 공기로 물을 밀어내는 원리를 설명해요.'
	},
	{
		id: 'sub-air',
		label: '스미스소니언 미국사박물관 · Ballast Control',
		url: 'https://americanhistory.si.edu/subs/operating/attackcenter/controlstation/ballastcontrol.html',
		basis: '실제 잠수함이 압축공기와 여러 탱크를 사용하는 모습을 살펴볼 수 있어요.'
	},
	{
		id: 'sub-buoyancy',
		label: 'OpenStax · Archimedes’ Principle',
		url: 'https://openstax.org/books/college-physics-2e/pages/11-7-archimedes-principle',
		basis: '위로 받치는 부력은 물체가 밀어낸 물의 무게와 같아요.'
	},
	{
		id: 'sub-inertia',
		label: 'OpenStax · Newton’s First Law of Motion',
		url: 'https://openstax.org/books/physics/pages/4-2-newtons-first-law-of-motion-inertia',
		basis: '움직이던 물체의 속도가 달라지려면 힘이 필요해요.'
	}
].map((source) => ({ ...source, accessedAt: '2026-12-03' }));
