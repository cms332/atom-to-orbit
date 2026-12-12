export type Plan = readonly [number, number, number];
export type Command = { time: number; speed: number };
export type Reading = Command & { distance: number };
export const duration = 12;
export const interval = 4;
export const maxSpeed = 4;
export const roadLength = maxSpeed * duration;
export const target = 24;
export const example: Plan = [2, 0, 4];
export const steady: Plan = [2, 2, 2];
export const firstTry: Plan = [2, 0, 2];
export const windows = ['처음 4초', '가운데 4초', '마지막 4초'];
export const times = [0, 4, 8, 12];

export function planned(plan: Plan): Command[] {
	return plan.map((speed, i) => ({ time: i * interval, speed }));
}

export function changeSpeed(commands: Command[], time: number, speed: number) {
	if (time >= duration) return commands;
	const prior = commands.at(-1)?.time === time ? commands.slice(0, -1) : commands;
	return prior.at(-1)?.speed === speed ? prior : [...prior, { time, speed }];
}

// Commands are ordered by model time. The new speed applies at the exact boundary.
export function readingAt(commands: readonly Command[], seconds: number): Reading {
	const time = Math.max(0, Math.min(seconds, duration));
	let distance = 0,
		speed = 0,
		since = 0;
	for (const command of commands) {
		if (command.time > time) break;
		distance += speed * (command.time - since);
		speed = command.speed;
		since = command.time;
	}
	return { time, distance: distance + speed * (time - since), speed };
}

export function elapsed(origin: number, startMs: number, nowMs: number, rate: number) {
	return Math.min(duration, origin + (Math.max(0, nowMs - startMs) * rate) / 1000);
}

// Split the trail only at changes of speed and the three colour boundaries.
export function trace(commands: readonly Command[], end: number) {
	const lines: { from: Reading; to: Reading; band: number }[] = [];
	let from = readingAt(commands, 0);
	for (const [index, command] of commands.entries()) {
		if (command.time >= end) break;
		from = { ...from, speed: command.speed };
		const until = Math.min(commands[index + 1]?.time ?? duration, end);
		while (from.time < until) {
			const band = Math.floor(from.time / interval);
			const time = Math.min((band + 1) * interval, until);
			const to = {
				time,
				speed: command.speed,
				distance: from.distance + command.speed * (time - from.time)
			};
			lines.push({ from, to, band });
			from = to;
		}
	}
	return lines;
}

export function trail(commands: readonly Command[], end: number) {
	const marks: { distance: number; first: number; last: number }[] = [];
	for (let time = 0; time <= end; time++) {
		const distance = readingAt(commands, time).distance;
		const prev = marks.at(-1);
		if (prev && distance === prev.distance) prev.last = time;
		else marks.push({ distance, first: time, last: time });
	}
	return marks;
}

export function checkPlan(plan: Plan, end: number, final: boolean) {
	if (end < duration) return null;
	const distance = readingAt(planned(plan), duration).distance;
	const stopped = plan[1] === 0;
	const onTarget = Math.abs(distance - target) <= 1e-6;
	const success = stopped && (final ? onTarget : plan[0] > 0 && plan[2] > plan[0]);
	let message: string;
	if (!stopped) message = '가운데 4초에도 차가 움직였어요. 가운데 선을 0까지 내려 볼까요?';
	else if (!final) {
		message = success
			? '해냈어요! 달리다가 4초를 쉬고, 처음보다 더 빠르게 달렸어요.'
			: plan[0] === 0
				? '처음 4초에는 차가 달리도록 첫 선을 올려 보세요.'
				: '기다리는 데 성공했어요. 마지막 선을 첫 선보다 더 높여 보세요.';
	} else if (success) message = '해냈어요! 가운데 4초를 기다리고 12초에 24m 지점에 있어요.';
	else
		message =
			distance < target
				? '기다리기는 성공! 목표까지 ' +
					(target - distance) +
					'm 남았어요. 처음이나 마지막에 더 빨리 달려 보세요.'
				: '기다리기는 성공! 목표보다 ' +
					(distance - target) +
					'm 더 갔어요. 처음이나 마지막에 조금 천천히 달려 보세요.';
	return { distance, stopped, onTarget, success, message };
}

export const rounded = (value: number) => Number(value.toFixed(1));
