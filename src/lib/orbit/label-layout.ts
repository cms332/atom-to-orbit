// Geometry in CSS pixels. The projected centres are fixed, only the names move.
type Rect = { x: number; y: number; width: number; height: number };
export type LabelTarget = Rect & { radius: number; slot: number };
export type LabelBox = Rect & { slot: number };

const directions = [
	[1, 0],
	[-1, 0],
	[0, -1],
	[0, 1],
	[1, -1],
	[-1, -1],
	[1, 1],
	[-1, 1]
] as const;
const clamp = (v: number, low: number, high: number) => Math.max(low, Math.min(v, high));

function covers(box: Rect, point: LabelTarget) {
	const dx = point.x - clamp(point.x, box.x, box.x + box.width);
	const dy = point.y - clamp(point.y, box.y, box.y + box.height);
	return dx * dx + dy * dy < (point.radius + 1) ** 2;
}

export function labelBox(
	target: LabelTarget,
	area: Rect,
	planets: readonly LabelTarget[],
	placed: readonly LabelBox[]
): LabelBox | undefined {
	const { x, y, width, height, radius, slot } = target;
	if (width > area.width || height > area.height) return;
	// Use the last free side first. This keeps moving labels stable across frames.
	let fallback: LabelBox | undefined;
	for (let i = -1; i < directions.length; i++) {
		if (i === slot) continue;
		const index = i < 0 ? slot : i;
		const [dx, dy] = directions[index];
		const gap = (radius + 6) * (dx && dy ? Math.SQRT1_2 : 1);
		const box = {
			x: clamp(x - width / 2 + dx * (width / 2 + gap), area.x, area.x + area.width - width),
			y: clamp(y - height / 2 + dy * (height / 2 + gap), area.y, area.y + area.height - height),
			width,
			height,
			slot: index
		};
		if (
			placed.some(
				(other) =>
					other.x < box.x + width + 2 &&
					other.x + other.width + 2 > box.x &&
					other.y < box.y + height + 2 &&
					other.y + other.height + 2 > box.y
			)
		)
			continue;
		if (!planets.some((point) => covers(box, point))) return box;
		// In a close-up the selected object may fill the whole usable viewport.
		if (!fallback || (covers(fallback, target) && !covers(box, target))) fallback = box;
	}
	return fallback;
}

// A one-pixel line joins the rim to the name, never across the face of its own planet.
export function leaderTransform(target: LabelTarget, box: LabelBox): string {
	const dx = clamp(target.x, box.x + 7, box.x + box.width - 7) - target.x;
	const dy = clamp(target.y, box.y + 5, box.y + box.height - 5) - target.y;
	const distance = Math.hypot(dx, dy);
	const start = target.radius + 2;
	if (distance <= start + 2) return 'scale(0)';
	const ux = dx / distance;
	const uy = dy / distance;
	const length = distance - start;
	return `matrix(${ux * length},${uy * length},${-uy},${ux},${target.x + ux * start},${target.y + uy * start})`;
}
