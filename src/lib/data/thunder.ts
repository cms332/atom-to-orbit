import { lightSpeed } from './earth-moon-sources';
import type { ScienceSource } from './science';

export const soundMetersPerSecond = 343;
export const thunderDistancePresetsKm = [0.5, 1, 3, 5] as const;
export function arrivalTimes(kilometers: number) {
	const meters = kilometers * 1000;
	const light = meters / lightSpeed.metersPerSecond;
	const sound = meters / soundMetersPerSecond;
	return { light, sound, wait: sound - light };
}

export const thunderSources: ScienceSource[] = [
	{
		id: 'thunder-origin',
		label: 'NOAA · What Causes Lightning and Thunder?',
		url: 'https://www.nesdis.noaa.gov/about/k-12-education/severe-weather/what-causes-lightning-and-thunder',
		basis: '번개가 주변 공기를 빠르게 가열하고 팽창시켜 천둥이 생겨요.'
	},
	{
		id: 'thunder-signals',
		label: 'Met Office · Thunder and lightning',
		url: 'https://weather.metoffice.gov.uk/learn-about/weather/types-of-weather/thunder-and-lightning',
		basis: '번개의 빛과 천둥 소리가 도착하는 순서.'
	},
	{
		id: 'thunder-distance',
		label: 'NOAA · How Far Away Is Lightning?',
		url: 'https://www.nesdis.noaa.gov/about/k-12-education/severe-weather/how-far-away-lightning',
		basis: '번개까지의 거리와 천둥을 기다리는 시간을 연결하는 교육 자료.'
	},
	{
		id: 'thunder-speed',
		label: 'NWS · Speed of Sound',
		url: 'https://www.weather.gov/media/epz/wxcalc/speedOfSound.pdf',
		basis: '기온에 따른 음속 계산. 이 모형은 약 20℃의 건조한 공기에서 343m/s를 사용해요.'
	},
	{
		id: 'thunder-rumble',
		label: 'NWS · Understanding Lightning: Thunder',
		url: 'https://www.weather.gov/safety/lightning-science-thunder',
		basis: '번개의 긴 경로에서 각각 생긴 소리는 서로 다른 때에 도착해요.'
	},
	{
		id: 'thunder-safety',
		label: 'NWS · Lightning Safety',
		url: 'https://www.weather.gov/safety/lightning-safety',
		basis: '천둥이 들리면 튼튼한 건물 안으로 바로 이동해요.'
	}
].map((source) => ({ ...source, accessedAt: '2026-12-01' }));
