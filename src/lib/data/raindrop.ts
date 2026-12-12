// Ross & Bradley, Table 1. The paper indexes radii; these keys are
// equal-volume diameters in mm. The tabulated coefficients are c_n × 10⁴.
const rows = [
	{ d: 0.666, c: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
	{ d: 1, c: [-28, -30, -83, -22, -3, 2, 1, 0, 0, 0, 0] },
	{ d: 1.5, c: [-72, -70, -210, -57, -6, 7, 3, 0, -1, 0, 1] },
	{ d: 2, c: [-134, -118, -385, -100, -5, 17, 6, -1, -3, -1, 1] },
	{ d: 2.5, c: [-211, -180, -592, -147, 4, 32, 10, -3, -5, -1, 2] },
	{ d: 3, c: [-297, -247, -816, -188, 24, 52, 13, -8, -8, -1, 4] },
	{ d: 3.5, c: [-388, -309, -1042, -221, 53, 75, 15, -15, -12, 0, 7] },
	{ d: 4, c: [-481, -359, -1263, -244, 91, 99, 15, -25, -16, 2, 10] },
	{ d: 4.5, c: [-573, -401, -1474, -255, 137, 121, 11, -36, -19, 6, 13] },
	{ d: 5, c: [-665, -435, -1674, -258, 187, 141, 4, -48, -21, 11, 17] }
];

export function dropOutline(diameter: number) {
	if (diameter < 0.5 || diameter > 5 || !Number.isFinite(diameter))
		throw new RangeError('Expected a diameter of 0.5–5 mm');
	const upper = rows.findIndex((row) => row.d >= diameter);
	const low = rows[Math.max(0, upper - 1)],
		high = rows[upper];
	const mix = upper ? (diameter - low.d) / (high.d - low.d) : 0;
	const coeff = low.c.map((c, n) => (c + mix * (high.c[n] - c)) / 10000);
	const intervals = 128;
	const step = Math.PI / intervals;
	const radii = Array.from(
		{ length: intervals + 1 },
		(_, i) =>
			(diameter / 2) * (1 + coeff.reduce((sum, c, n) => sum + c * Math.cos(n * i * step), 0))
	);
	// Simpson quadrature of r³ sin(theta) over the half-meridian.
	const integral =
		(step / 3) *
		radii.reduce((sum, r, i) => {
			const weight = i === 0 || i === intervals ? 1 : i % 2 ? 4 : 2;
			return sum + weight * r ** 3 * Math.sin(i * step);
		}, 0);
	const scale = Math.cbrt(diameter ** 3 / (4 * integral));
	const meridian = radii.map((r, i) => ({
		x: scale * r * Math.sin(i * step),
		y: scale * r * Math.cos(i * step)
	}));
	const points = [
		...meridian,
		...meridian
			.slice(1, -1)
			.reverse()
			.map(({ x, y }) => ({ x: -x, y }))
	];
	const ys = meridian.map((p) => p.y);
	return {
		path: 'M' + points.map((p) => p.x.toFixed(5) + ' ' + p.y.toFixed(5)).join('L') + 'Z',
		width: 2 * Math.max(...meridian.map((p) => p.x)),
		height: Math.max(...ys) - Math.min(...ys)
	};
}

// Explanatory breakup, expressed as solids of revolution around a horizontal
// axis. Blend cross-sectional AREAS, so the volume integral is constant even
// while the lobes overlap and the necks narrow. Lengths here are schematic.
export const fragmentVolumes = [0.48, 0.32, 0.2] as const;
export function breakupSection(x: number, t: number) {
	const spread = Math.max(0, Math.min(1, (t - 0.28) / 0.72));
	const blend = Math.min(1, spread * 2.8);
	const stretch = 1.19 + 0.07 * Math.sin(4 * Math.PI * Math.min(t / 0.28, 1));
	const parent = Math.max(0, 1 - (x / stretch) ** 2) / stretch;
	const centers = [-2.45, 0.25, 2.35];
	const lobes = fragmentVolumes.reduce(
		(area, v, i) => area + Math.max(0, v ** (2 / 3) - (x - centers[i] * spread) ** 2),
		0
	);
	return (1 - blend) * parent + blend * lobes;
}

export function breakupPath(t: number) {
	const parts: string[] = [];
	let segment: { x: number; r: number }[] = [];
	for (let i = 0; i <= 420; i++) {
		const x = (i - 210) / 60;
		const r = Math.sqrt(breakupSection(x, t));
		if (r > 0) segment.push({ x, r });
		else if (segment.length) {
			const top = segment.map((p) => p.x.toFixed(3) + ' ' + (-p.r).toFixed(3));
			const bottom = segment.reverse().map((p) => p.x.toFixed(3) + ' ' + p.r.toFixed(3));
			parts.push('M' + top.concat(bottom).join('L') + 'Z');
			segment = [];
		}
	}
	return parts.join(' ');
}
