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
  /** Degrees within the sign, 0 to 30. */
  degree: number;
  /** Sidereal longitude, 0 to 360. */
  longitude: number;
  nakshatra: string;
  pada: number;
  dignity?: Dignity;
  isRetrograde: boolean;
}

export interface GocharPosition {
  planet: ChartBodyName;
  houseFromMoon: number;
  houseFromLagna: number;
}

export interface ChartSnapshot {
  /** The instant the chart was calculated for. */
  utc: string;
  ayanamsaDegrees: number;
  ascendant: PlanetPosition;
  planets: PlanetPosition[];
}

export interface AstroReportResponse {
  settings: { ayanamsa: string; node: string };
  natal: ChartSnapshot;
  transit: ChartSnapshot & { date: string; time: string };
  gochar: GocharPosition[];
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
