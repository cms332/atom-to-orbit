export type Plan = readonly [number, number, number];
export type Command = { time: number; speed: number };
export type Reading = Command & { distance: number };
export const duration = 12;
export const interval = 4;
export const maxSpeed = 4;
export const roadLength = maxSpeed * duration;
export const example: Plan = [2, 0, 4];
export const steady: Plan = [2, 2, 2];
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

export const rounded = (value: number) => Number(value.toFixed(1));
