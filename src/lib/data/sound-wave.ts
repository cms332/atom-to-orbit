export interface Tone {
	amplitude: number;
	hz: number;
}

export const baseTone: Tone = { amplitude: 0.5, hz: 400 };
export const quiet: Tone = { amplitude: 0.25, hz: 400 };
export const loud: Tone = { amplitude: 0.75, hz: 400 };
export const low: Tone = { amplitude: 0.5, hz: 200 };
export const high: Tone = { amplitude: 0.5, hz: 800 };
export const windowSeconds = 0.01;
export const slowFactor = 400;
export const slowSeconds = windowSeconds * slowFactor;
export const probeMetres = 1;
export const soundSpeed = 343;
const magnification = 0.5;
const turn = 2 * Math.PI;

export function pressure(tone: Tone, seconds: number, x = probeMetres) {
	return tone.amplitude * Math.sin(turn * tone.hz * (seconds - (x - probeMetres) / soundSpeed));
}

// X is the resting position in metres. Only this illustration magnifies displacement.
export function particleX(tone: Tone, seconds: number, x: number) {
	const k = (turn * tone.hz) / soundSpeed;
	const phase = turn * tone.hz * seconds - k * (x - probeMetres);
	return x - ((magnification * tone.amplitude) / k) * Math.cos(phase);
}

export function cycles(tone: Tone) {
	return tone.amplitude ? tone.hz / (1 / windowSeconds) : 0;
}

export function periodLabel(tone: Tone) {
	if (!tone.amplitude) return '진동 신호 없음';
	const ms = 1000 / tone.hz;
	const rounded = Number(ms.toFixed(2));
	return '한 번에 ' + (rounded !== ms ? '약 ' : '') + rounded + 'ms';
}

// Include each quarter-cycle exactly, then the right endpoint even for 4.2 cycles.
export function waveform(tone: Tone, width: number, halfHeight: number) {
	if (!tone.amplitude) return 'M0 0H' + width;
	const samples = Math.round(40 * cycles(tone));
	const points = ['M0 0'];
	for (let i = 1; i <= Math.ceil(samples); i++) {
		const fraction = Math.min(i / samples, 1);
		points.push(
			'L' +
				(width * fraction).toFixed(3) +
				' ' +
				(-pressure(tone, fraction * windowSeconds) * halfHeight).toFixed(3)
		);
	}
	return points.join('');
}

export function compareTones(reference: Tone, current: Tone) {
	if (!current.amplitude) return '평평한 선이에요. 진폭이 0이라 진동 신호가 없어요.';
	if (current.hz === reference.hz) {
		if (current.amplitude === reference.amplitude)
			return '두 기록선의 산 높이와 간격이 모두 같아요.';
		return current.amplitude > reference.amplitude
			? '산이 더 높아졌어요. 산과 산 사이의 간격은 같아요.'
			: '산이 더 낮아졌어요. 산과 산 사이의 간격은 같아요.';
	}
	const height =
		current.amplitude === reference.amplitude
			? '산의 높이는 같고'
			: current.amplitude > reference.amplitude
				? '산은 더 높고'
				: '산은 더 낮고';
	return height + (current.hz > reference.hz ? ' 간격은 더 좁아요.' : ' 간격은 더 넓어요.');
}
