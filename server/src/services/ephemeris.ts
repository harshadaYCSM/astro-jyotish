import type SwissEph from 'swisseph-wasm';
import { getDignity } from '../config/dignity';
import type { Ayanamsa, TraditionSettings } from '../config/tradition';
import { InputError } from '../errors';
import type { ChartBodyName, ChartSnapshot, PlanetName, PlanetPosition, RashiNumber } from '../types/astro';
import { GRAHAS, NAKSHATRAS, SIGN_NAMES } from '../types/astro';

let engine: Promise<SwissEph> | undefined;

function loadEngine(): Promise<SwissEph> {
  engine ??= (async () => {
    const { default: SwissEphClass } = await import('swisseph-wasm');
    const swe = new SwissEphClass();
    await swe.initSwissEph();
    return swe;
  })();
  return engine;
}

function normalise(degrees: number): number {
  return ((degrees % 360) + 360) % 360;
}

/** Whole-sign counting: the reference sign itself is house 1. */
export function houseFrom(sign: RashiNumber, reference: RashiNumber): number {
  return ((sign - reference + 12) % 12) + 1;
}

export function positionFromLongitude(
  planet: ChartBodyName,
  rawLongitude: number,
  lagnaSign: RashiNumber,
  isRetrograde: boolean,
): PlanetPosition {
  const longitude = normalise(rawLongitude);
  const sign = (Math.floor(longitude / 30) + 1) as RashiNumber;
  // 108 padas of 3°20' make up the zodiac, four to each nakshatra.
  const padaIndex = Math.floor((longitude * 108) / 360);
  const position: PlanetPosition = {
    planet,
    sign,
    signName: SIGN_NAMES[sign],
    house: houseFrom(sign, lagnaSign),
    degree: longitude - (sign - 1) * 30,
    longitude,
    nakshatra: NAKSHATRAS[Math.floor(padaIndex / 4)]!,
    pada: (padaIndex % 4) + 1,
    isRetrograde,
  };
  const dignity = planet === 'Ascendant' ? undefined : getDignity(planet, sign);
  if (dignity) position.dignity = dignity;
  return position;
}

/** Sidereal, geocentric chart with whole-sign houses for a UTC instant. */
export async function calculateChart(
  utc: Date,
  lat: number,
  lng: number,
  settings: TraditionSettings,
): Promise<ChartSnapshot> {
  const swe = await loadEngine();
  // No awaits below: the ayanamsa is global state inside the engine.
  const sidModes: Record<Ayanamsa, number> = {
    lahiri: swe.SE_SIDM_LAHIRI,
    raman: swe.SE_SIDM_RAMAN,
    krishnamurti: swe.SE_SIDM_KRISHNAMURTI,
  };
  swe.set_sid_mode(sidModes[settings.ayanamsa], 0, 0);

  const jd = utc.getTime() / 86_400_000 + 2_440_587.5;
  const flags = swe.SEFLG_SWIEPH | swe.SEFLG_SPEED | swe.SEFLG_SIDEREAL;
  const bodies: Record<Exclude<PlanetName, 'Ketu'>, number> = {
    Sun: swe.SE_SUN,
    Moon: swe.SE_MOON,
    Mars: swe.SE_MARS,
    Mercury: swe.SE_MERCURY,
    Jupiter: swe.SE_JUPITER,
    Venus: swe.SE_VENUS,
    Saturn: swe.SE_SATURN,
    Rahu: settings.node === 'true' ? swe.SE_TRUE_NODE : swe.SE_MEAN_NODE,
  };

  const locate = (body: number): { longitude: number; speed: number } => {
    const { xx, retflag } = swe.calc_ut_ex(jd, body, flags);
    // The engine silently switches to a less precise model outside its data files.
    if (retflag & swe.SEFLG_MOSEPH) {
      throw new InputError('Dates must be between the years 1800 and 2399.');
    }
    return { longitude: xx[0]!, speed: xx[3]! };
  };

  const located = GRAHAS.map((planet) => {
    if (planet !== 'Ketu') return { planet, ...locate(bodies[planet]) };
    const rahu = locate(bodies.Rahu);
    return { planet, longitude: rahu.longitude + 180, speed: rahu.speed };
  });

  const ascLongitude = swe.houses_ex(jd, swe.SEFLG_SIDEREAL, lat, lng, 'W').ascmc[0]!;
  const lagnaSign = (Math.floor(normalise(ascLongitude) / 30) + 1) as RashiNumber;

  return {
    utc: utc.toISOString(),
    ayanamsaDegrees: swe.get_ayanamsa_ex_ut(jd, swe.SEFLG_SWIEPH)!,
    ascendant: positionFromLongitude('Ascendant', ascLongitude, lagnaSign, false),
    planets: located.map((p) => positionFromLongitude(p.planet, p.longitude, lagnaSign, p.speed < 0)),
  };
}
