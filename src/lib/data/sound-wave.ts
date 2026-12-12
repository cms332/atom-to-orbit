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

export function amplitudeChange(amplitude: number) {
	if (!amplitude) return '평평한 선이에요. 진폭이 0이라 진동 신호가 없어요.';
	if (amplitude === quiet.amplitude) return '두 기록선의 진폭과 반복 간격이 모두 같아요.';
	return (
		(amplitude > quiet.amplitude
			? '가운데선에서 더 멀리 벌어졌어요.'
			: '가운데선에서 벌어진 정도가 작아졌어요.') + ' 반복 간격은 같아요.'
	);
}

export function challengeResult(task: number, tone: Tone) {
	const { amplitude, hz } = tone;
	const success =
		task === 1
			? amplitude > 0 && amplitude < baseTone.amplitude && hz === baseTone.hz
			: amplitude === baseTone.amplitude && hz > baseTone.hz;
	let message: string;
	if (!amplitude)
		message =
			task === 1
				? '작은 소리를 만들려면 진폭을 0보다 조금 키워 보세요.'
				: '진폭을 기준 소리와 같게 맞춰 보세요. 지금은 진동이 없어요.';
	else if (task === 1) {
		message = success
			? '해냈어요! 반복 간격은 그대로 두고 진폭만 줄였어요.'
			: hz !== baseTone.hz
				? '높낮이도 바뀌었어요. 두 기록선의 반복 간격을 다시 맞춰 보세요.'
				: '가운데선에서 조금 덜 벌어지게 해 볼까요?';
	} else {
		message = success
			? '해냈어요! 진폭은 그대로인데 같은 시간에 더 많이 반복돼요.'
			: amplitude !== baseTone.amplitude
				? '진폭도 바뀌었어요. 두 기록선의 산 높이를 맞춰 보세요.'
				: '같은 시간 안에 산이 더 많이 보이게 해 볼까요?';
	}
	return { success, message };
}
