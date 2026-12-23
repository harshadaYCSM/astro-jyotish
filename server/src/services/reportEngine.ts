import { TRADITION } from '../config/tradition';
import type { AstroReportResponse, BirthInput } from '../types/astro';
import { calculateChart, houseFrom } from './ephemeris';
import { localToUtc } from './time';

/** Transits are calculated for noon, local time, on the chosen date. */
const TRANSIT_TIME = '12:00';

export async function buildAstroReport(input: BirthInput): Promise<AstroReportResponse> {
  const { date, time, lat, lng, timezone } = input;
  const transitDate = input.transitDate?.trim() || new Date().toISOString().slice(0, 10);

  const natal = await calculateChart(localToUtc(date, time, timezone), lat, lng, TRADITION);
  const transit = await calculateChart(localToUtc(transitDate, TRANSIT_TIME, timezone), lat, lng, TRADITION);
  const natalMoon = natal.planets.find((p) => p.planet === 'Moon')!;

  return {
    settings: TRADITION,
    natal,
    transit: { ...transit, date: transitDate, time: TRANSIT_TIME },
    gochar: transit.planets.map((p) => ({
      planet: p.planet,
      houseFromMoon: houseFrom(p.sign, natalMoon.sign),
      houseFromLagna: houseFrom(p.sign, natal.ascendant.sign),
    })),
  };
}
