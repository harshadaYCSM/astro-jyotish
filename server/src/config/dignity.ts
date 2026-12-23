import type { Dignity, PlanetName, RashiNumber } from '../types/astro';

interface DignitySigns {
  exalted: RashiNumber;
  debilitated: RashiNumber;
  own: RashiNumber[];
}

/**
 * Rahu and Ketu are left out on purpose: traditions disagree on their signs,
 * so they get no label until a source is chosen.
 */
const DIGNITY_SIGNS: Partial<Record<PlanetName, DignitySigns>> = {
  Sun: { exalted: 1, debilitated: 7, own: [5] },
  Moon: { exalted: 2, debilitated: 8, own: [4] },
  Mars: { exalted: 10, debilitated: 4, own: [1, 8] },
  Mercury: { exalted: 6, debilitated: 12, own: [3, 6] },
  Jupiter: { exalted: 4, debilitated: 10, own: [9, 12] },
  Venus: { exalted: 12, debilitated: 6, own: [2, 7] },
  Saturn: { exalted: 7, debilitated: 1, own: [10, 11] },
};

export function getDignity(planet: PlanetName, sign: RashiNumber): Dignity | undefined {
  const signs = DIGNITY_SIGNS[planet];
  if (!signs) return undefined;
  if (signs.exalted === sign) return 'exalted';
  if (signs.debilitated === sign) return 'debilitated';
  if (signs.own.includes(sign)) return 'own';
  return undefined;
}
