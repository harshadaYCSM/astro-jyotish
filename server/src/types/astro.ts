export type PlanetName =
  | 'Sun'
  | 'Moon'
  | 'Mars'
  | 'Mercury'
  | 'Jupiter'
  | 'Venus'
  | 'Saturn'
  | 'Rahu'
  | 'Ketu';

export type ChartBodyName = PlanetName | 'Ascendant';

export type RashiNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export type Dignity = 'exalted' | 'debilitated' | 'own';

export type TransitIntensity = 'high' | 'medium' | 'low';

export interface BirthInput {
  date: string;
  time: string;
  lat: number;
  lng: number;
  timezone: string | number;
  transitDate?: string;
}

export interface PlanetPosition {
  planet: ChartBodyName;
  sign: RashiNumber;
  signName: string;
  house: number;
  degree: number;
  nakshatra: string;
  isRetrograde: boolean;
}

export interface NatalRuleMatch {
  planet: PlanetName;
  house: number;
  sign: RashiNumber;
  signName: string;
  dignity?: Dignity;
  effect: string;
}

export interface TransitRuleMatch {
  planet: PlanetName;
  houseFromMoon: number;
  houseFromLagna: number;
  sign: RashiNumber;
  signName: string;
  effect: string;
  advice: string;
  intensity: TransitIntensity;
  tags: string[];
}

export interface ChartSnapshot {
  ascendant: PlanetPosition;
  planets: PlanetPosition[];
}

export interface AstroReportResponse {
  isMockData: boolean;
  natal: ChartSnapshot;
  transit: ChartSnapshot & { date: string };
  natalMatches: NatalRuleMatch[];
  transitMatches: TransitRuleMatch[];
}

export const SIGN_NAMES: Record<RashiNumber, string> = {
  1: 'Mesha (Aries)',
  2: 'Vrishabha (Taurus)',
  3: 'Mithuna (Gemini)',
  4: 'Karka (Cancer)',
  5: 'Simha (Leo)',
  6: 'Kanya (Virgo)',
  7: 'Tula (Libra)',
  8: 'Vrishchika (Scorpio)',
  9: 'Dhanu (Sagittarius)',
  10: 'Makara (Capricorn)',
  11: 'Kumbha (Aquarius)',
  12: 'Meena (Pisces)',
};

export const NAKSHATRAS = [
  'Ashwini',
  'Bharani',
  'Krittika',
  'Rohini',
  'Mrigashira',
  'Ardra',
  'Punarvasu',
  'Pushya',
  'Ashlesha',
  'Magha',
  'Purva Phalguni',
  'Uttara Phalguni',
  'Hasta',
  'Chitra',
  'Swati',
  'Vishakha',
  'Anuradha',
  'Jyeshtha',
  'Mula',
  'Purva Ashadha',
  'Uttara Ashadha',
  'Shravana',
  'Dhanishta',
  'Shatabhisha',
  'Purva Bhadrapada',
  'Uttara Bhadrapada',
  'Revati',
] as const;

export const GRAHAS: PlanetName[] = [
  'Sun',
  'Moon',
  'Mars',
  'Mercury',
  'Jupiter',
  'Venus',
  'Saturn',
  'Rahu',
  'Ketu',
];

export const SLOW_PLANETS: PlanetName[] = ['Saturn', 'Jupiter', 'Rahu', 'Ketu'];
export const FAST_PLANETS: PlanetName[] = ['Sun', 'Mars', 'Venus', 'Mercury', 'Moon'];
