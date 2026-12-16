import { getDignity, matchNatalRule } from '../rules/natalRules';
import { matchTransitRule } from '../rules/transitRules';
import type {
  AstroReportResponse,
  BirthInput,
  NatalRuleMatch,
  PlanetName,
  PlanetPosition,
  TransitRuleMatch,
} from '../types/astro';
import { FAST_PLANETS, GRAHAS, SIGN_NAMES, SLOW_PLANETS } from '../types/astro';
import { getNatalAndTransitCharts, houseFrom } from './astroProvider';

function isPlanet(name: PlanetPosition['planet']): name is PlanetName {
  return GRAHAS.includes(name as PlanetName);
}

function requirePlanet(planets: PlanetPosition[], name: PlanetName): PlanetPosition {
  const found = planets.find((p) => p.planet === name);
  if (!found) {
    throw new Error(`Missing planet ${name} in chart snapshot`);
  }
  return found;
}

function natalMatches(planets: PlanetPosition[]): NatalRuleMatch[] {
  return planets.filter((p): p is PlanetPosition & { planet: PlanetName } => isPlanet(p.planet)).map((p) => {
    const dignity = getDignity(p.planet, p.sign);
    const rule = matchNatalRule(p.planet, p.house, p.sign);
    const match: NatalRuleMatch = {
      planet: p.planet,
      house: p.house,
      sign: p.sign,
      signName: p.signName,
      effect: rule.effect,
    };
    if (dignity) match.dignity = dignity;
    return match;
  });
}

function transitMatches(
  transitPlanets: PlanetPosition[],
  natalMoonSign: PlanetPosition['sign'],
  natalLagnaSign: PlanetPosition['sign'],
): TransitRuleMatch[] {
  const order = [...SLOW_PLANETS, ...FAST_PLANETS];
  const ranked = transitPlanets
    .filter((p): p is PlanetPosition & { planet: PlanetName } => isPlanet(p.planet))
    .map((p) => {
      const houseFromMoon = houseFrom(p.sign, natalMoonSign);
      const houseFromLagna = houseFrom(p.sign, natalLagnaSign);
      const rule = matchTransitRule(p.planet, houseFromMoon);
      const match: TransitRuleMatch = {
        planet: p.planet,
        houseFromMoon,
        houseFromLagna,
        sign: p.sign,
        signName: SIGN_NAMES[p.sign],
        effect: rule.effect,
        advice: rule.advice,
        intensity: rule.intensity,
        tags: rule.tags,
      };
      return match;
    });

  ranked.sort((a, b) => order.indexOf(a.planet) - order.indexOf(b.planet));
  return ranked;
}

export async function buildAstroReport(input: BirthInput): Promise<AstroReportResponse> {
  const { natal, transit, transitDate, isMockData } = await getNatalAndTransitCharts(input);
  const natalMoon = requirePlanet(natal.planets, 'Moon');
  const natalLagnaSign = natal.ascendant.sign;

  return {
    isMockData,
    natal,
    transit: { ...transit, date: transitDate },
    natalMatches: natalMatches(natal.planets),
    transitMatches: transitMatches(transit.planets, natalMoon.sign, natalLagnaSign),
  };
}
