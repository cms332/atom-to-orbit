const articleShareImages: Record<string, string> = {
	'how-to-read-motion-graphs': 'og-motion-graphs.png',
	'loudness-and-pitch': 'og-loudness.png',
	'how-high-can-a-roller-coaster-go': 'og-coaster.png',
	'what-shape-are-raindrops': 'og-raindrop.png',
	'how-long-to-drive-to-the-moon': 'og-moon-drive.png',
	'why-sirens-change-pitch': 'og-siren.png',
	'can-you-hear-sound-in-space': 'og-space-sound.png',
	'how-do-drinking-straws-work': 'og-drinking-straw.png',
	'how-fast-to-throw-a-ball-around-earth': 'og-ball-orbit.png',
	'why-you-land-in-the-same-spot-on-a-train': 'og-train-jump.png',
	'how-submarines-dive-and-surface': 'og-submarine.png',
	'how-high-can-you-jump-on-the-moon': 'og-gravity-jump.png',
	'will-melting-ice-overflow': 'og-melting-ice.png',
	'why-thunder-comes-after-lightning': 'og-thunder.png',
	'why-winter-days-are-shorter': 'og-winter-days.png',
	'why-astronauts-float': 'og-floating.png',
	'why-moon-shows-same-face': 'og-moon-face.png'
};

/** Use a topic-specific image for Article markup only when one exists. */
export function articleImage(slug?: string): string | undefined {
	const file = slug && articleShareImages[slug];
	return file ? `https://a2o.kr/${file}` : undefined;
}
