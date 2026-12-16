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

export const PLANET_ABBR: Record<ChartBodyName, string> = {
  Sun: 'Su',
  Moon: 'Mo',
  Mars: 'Ma',
  Mercury: 'Me',
  Jupiter: 'Ju',
  Venus: 'Ve',
  Saturn: 'Sa',
  Rahu: 'Ra',
  Ketu: 'Ke',
  Ascendant: 'As',
};
