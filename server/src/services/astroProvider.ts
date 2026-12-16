import axios from 'axios';
import type {
  BirthInput,
  ChartBodyName,
  ChartSnapshot,
  PlanetName,
  PlanetPosition,
  RashiNumber,
} from '../types/astro';
import { GRAHAS, NAKSHATRAS, SIGN_NAMES } from '../types/astro';

const PLANETS_URL = 'https://json.freeastrologyapi.com/planets';

interface CachedChart {
  chart: ChartSnapshot;
  isMockData: boolean;
}

const natalCache = new Map<string, CachedChart>();
const transitCache = new Map<string, CachedChart>();

interface ApiBody {
  name?: string;
  fullDegree?: number;
  normDegree?: number;
  isRetro?: string | boolean;
  current_sign?: number;
}

interface ChartFetchResult {
  chart: ChartSnapshot;
  isMockData: boolean;
}

function asRashi(n: number): RashiNumber {
  const wrapped = ((((Math.round(n) - 1) % 12) + 12) % 12) + 1;
  return wrapped as RashiNumber;
}

export function houseFrom(sign: RashiNumber, referenceSign: RashiNumber): number {
  return ((sign - referenceSign + 12) % 12) + 1;
}

export function nakshatraFromLongitude(fullDegree: number): string {
  const span = 360 / 27;
  const index = Math.floor(((fullDegree % 360) + 360) % 360 / span) % 27;
  return NAKSHATRAS[index] ?? 'Ashwini';
}

export function timezoneToOffsetHours(timezone: string | number, isoDate: string): number {
  if (typeof timezone === 'number' && Number.isFinite(timezone)) return timezone;
  const raw = String(timezone).trim();
  if (/^[+-]?\d+(\.\d+)?$/.test(raw)) return Number(raw);
  try {
    const utc = new Date(`${isoDate}T12:00:00Z`);
    const fmt = new Intl.DateTimeFormat('en-US', {
      timeZone: raw,
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    const parts = Object.fromEntries(
      fmt.formatToParts(utc).map((p) => [p.type, p.value]),
    ) as Record<string, string>;
    const localAsUtc = Date.UTC(
      Number(parts.year ?? '1970'),
      Number(parts.month ?? '1') - 1,
      Number(parts.day ?? '1'),
      Number(parts.hour ?? '0'),
      Number(parts.minute ?? '0'),
    );
    return (localAsUtc - utc.getTime()) / 3_600_000;
  } catch {
    return 5.5;
  }
}

function parseClock(time: string): { hours: number; minutes: number; seconds: number } {
  const [h = '12', m = '0', s = '0'] = time.split(':');
  return { hours: Number(h) || 0, minutes: Number(m) || 0, seconds: Number(s) || 0 };
}

function natalCacheKey(input: BirthInput): string {
  return [input.date, input.time, input.lat, input.lng, input.timezone].join('|');
}

function transitCacheKey(input: BirthInput, transitDate: string): string {
  return [transitDate, input.lat, input.lng, input.timezone].join('|');
}

function hashString(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let t = seed;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function positionFromLongitude(
  planet: ChartBodyName,
  fullDegree: number,
  lagnaSign: RashiNumber,
  isRetrograde: boolean,
): PlanetPosition {
  const normalised = ((fullDegree % 360) + 360) % 360;
  const sign = asRashi(Math.floor(normalised / 30) + 1);
  const degree = normalised % 30;
  return {
    planet,
    sign,
    signName: SIGN_NAMES[sign],
    house: planet === 'Ascendant' ? 1 : houseFrom(sign, lagnaSign),
    degree: Math.round(degree * 1000) / 1000,
    nakshatra: nakshatraFromLongitude(normalised),
    isRetrograde,
  };
}

export function buildMockChart(seedKey: string): ChartSnapshot {
  const rng = mulberry32(hashString(seedKey));
  const lagnaLong = rng() * 360;
  const lagna = positionFromLongitude('Ascendant', lagnaLong, asRashi(1), false);
  const lagnaSign = lagna.sign;
  lagna.house = 1;

  const longitudes: Record<PlanetName, number> = {
    Sun: rng() * 360,
    Moon: rng() * 360,
    Mars: rng() * 360,
    Mercury: 0,
    Jupiter: rng() * 360,
    Venus: 0,
    Saturn: rng() * 360,
    Rahu: rng() * 360,
    Ketu: 0,
  };
  longitudes.Ketu = (longitudes.Rahu + 180) % 360;
  longitudes.Mercury = (longitudes.Sun + (rng() * 28 - 14) + 360) % 360;
  longitudes.Venus = (longitudes.Sun + (rng() * 48 - 24) + 360) % 360;

  const planets: PlanetPosition[] = GRAHAS.map((planet) =>
    positionFromLongitude(
      planet,
      longitudes[planet],
      lagnaSign,
      planet === 'Rahu' || planet === 'Ketu' || rng() < 0.12,
    ),
  );

  return { ascendant: { ...lagna, sign: lagnaSign, signName: SIGN_NAMES[lagnaSign] }, planets };
}

function extractBodies(output: unknown): ApiBody[] {
  if (Array.isArray(output)) {
    const first = output[0];
    if (first && typeof first === 'object') return Object.values(first) as ApiBody[];
    return [];
  }
  if (output && typeof output === 'object') {
    return Object.values(output as Record<string, ApiBody>);
  }
  return [];
}

function mapApiName(name: string | undefined): ChartBodyName | undefined {
  if (!name) return undefined;
  const normalised = name.trim();
  const aliases: Record<string, ChartBodyName> = {
    Sun: 'Sun',
    Moon: 'Moon',
    Mars: 'Mars',
    Mercury: 'Mercury',
    Jupiter: 'Jupiter',
    Venus: 'Venus',
    Saturn: 'Saturn',
    Rahu: 'Rahu',
    Ketu: 'Ketu',
    Ascendant: 'Ascendant',
    Lagna: 'Ascendant',
    Asc: 'Ascendant',
  };
  return aliases[normalised];
}

function snapshotFromApi(bodies: ApiBody[]): ChartSnapshot | null {
  const mapped = new Map<ChartBodyName, ApiBody>();
  for (const body of bodies) {
    const name = mapApiName(body.name);
    if (name) mapped.set(name, body);
  }
  const ascRaw = mapped.get('Ascendant');
  if (!ascRaw || ascRaw.current_sign == null) return null;
  const lagnaSign = asRashi(ascRaw.current_sign);
  const lagnaLong = Number(ascRaw.fullDegree ?? (lagnaSign - 1) * 30 + Number(ascRaw.normDegree ?? 0));
  const ascendant = positionFromLongitude('Ascendant', lagnaLong, lagnaSign, false);

  const planets: PlanetPosition[] = [];
  for (const planet of GRAHAS) {
    const raw = mapped.get(planet);
    if (!raw || raw.current_sign == null) return null;
    const full = Number(raw.fullDegree ?? (raw.current_sign - 1) * 30 + Number(raw.normDegree ?? 0));
    const retro =
      raw.isRetro === true || String(raw.isRetro).toLowerCase() === 'true' || planet === 'Rahu' || planet === 'Ketu';
    planets.push(positionFromLongitude(planet, full, lagnaSign, retro));
  }
  return { ascendant, planets };
}

async function fetchLiveChart(
  date: string,
  time: string,
  lat: number,
  lng: number,
  timezone: string | number,
): Promise<ChartSnapshot | null> {
  const apiKey = process.env.ASTRO_API_KEY?.trim();
  if (!apiKey) return null;

  const [year, month, day] = date.split('-').map(Number);
  const clock = parseClock(time);
  try {
    const { data } = await axios.post(
      PLANETS_URL,
      {
        year,
        month,
        date: day,
        hours: clock.hours,
        minutes: clock.minutes,
        seconds: clock.seconds,
        latitude: lat,
        longitude: lng,
        timezone: timezoneToOffsetHours(timezone, date),
        config: {
          observation_point: 'topocentric',
          ayanamsha: 'lahiri',
        },
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
        },
        timeout: 8000,
      },
    );
    const snapshot = snapshotFromApi(extractBodies(data?.output));
    return snapshot;
  } catch {
    return null;
  }
}

async function resolveChart(
  cache: Map<string, CachedChart>,
  key: string,
  fetchLive: () => Promise<ChartSnapshot | null>,
): Promise<ChartFetchResult> {
  const cached = cache.get(key);
  if (cached) return cached;
  const live = await fetchLive();
  if (live) {
    const entry = { chart: live, isMockData: false };
    cache.set(key, entry);
    return entry;
  }
  const entry = { chart: buildMockChart(key), isMockData: true };
  cache.set(key, entry);
  return entry;
}

export async function getNatalAndTransitCharts(input: BirthInput): Promise<{
  natal: ChartSnapshot;
  transit: ChartSnapshot;
  transitDate: string;
  isMockData: boolean;
}> {
  const transitDate = input.transitDate?.trim() || new Date().toISOString().slice(0, 10);
  const natalKey = natalCacheKey(input);
  const transitKey = transitCacheKey(input, transitDate);

  const natalResult = await resolveChart(natalCache, natalKey, () =>
    fetchLiveChart(input.date, input.time, input.lat, input.lng, input.timezone),
  );
  const transitResult = await resolveChart(transitCache, transitKey, () =>
    fetchLiveChart(transitDate, '12:00:00', input.lat, input.lng, input.timezone),
  );

  return {
    natal: natalResult.chart,
    transit: transitResult.chart,
    transitDate,
    isMockData: natalResult.isMockData || transitResult.isMockData,
  };
}
