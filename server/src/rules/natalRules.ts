import type { Dignity, PlanetName, RashiNumber } from '../types/astro';
import { GRAHAS } from '../types/astro';

export interface NatalRule {
  planet: PlanetName;
  house: number;
  sign?: RashiNumber;
  dignity?: Dignity;
  effect: string;
}

const HOUSE_THEMES: Record<number, string> = {
  1: 'the body, temperament, and how the native is seen',
  2: 'wealth, speech, food, and family resources',
  3: 'courage, siblings, short travel, and self-effort',
  4: 'home, mother, inner peace, and landed comfort',
  5: 'intelligence, children, romance, and poorva-punya',
  6: 'service, debts, disease, and daily conflict',
  7: 'marriage, contracts, and the quality of partnership',
  8: 'longevity, hidden matters, inheritance, and transformation',
  9: 'dharma, fortune, father, gurus, and higher learning',
  10: 'karma, career, public status, and worldly duty',
  11: 'gains, networks, elder siblings, and fulfilled desires',
  12: 'vyaya, foreign residence, sleep, and moksha-leaning losses',
};

const PLANET_KARAKA: Record<PlanetName, string> = {
  Sun: 'atma, father, authority, and vitality',
  Moon: 'manas, mother, public mood, and emotional security',
  Mars: 'energy, siblings, land, and the will to act',
  Mercury: 'buddhi, speech, trade, and analytical skill',
  Jupiter: 'dharma, wisdom, children, and expansion of grace',
  Venus: 'shukra, luxury, arts, and the flavour of relationships',
  Saturn: 'karma, delay, discipline, and the weight of time',
  Rahu: 'desire, foreign influence, sudden rise, and obsession',
  Ketu: 'vairagya, past-life residue, occult insight, and severance',
};

export function defaultNatalEffect(planet: PlanetName, house: number): string {
  const theme = HOUSE_THEMES[house] ?? 'life themes of this bhava';
  return `${planet} in the ${house}th house colours ${theme} through ${PLANET_KARAKA[planet]}. Results ripen according to dignity, aspects, and dasha.`;
}

/**
 * Edit these first. Matching order: planet+house+sign, then planet+house+dignity,
 * then planet+house. Unlisted combinations fall back to defaultNatalEffect.
 */
export const natalRuleOverrides: NatalRule[] = [
  {
    planet: 'Sun',
    house: 1,
    dignity: 'exalted',
    effect:
      'Exalted Sun in Lagna gives a radiant, commanding presence, strong constitution, and leadership that others naturally follow.',
  },
  {
    planet: 'Sun',
    house: 10,
    effect:
      'Sun in the 10th (Digbala) favours honour, government or leadership roles, and a career that is publicly visible.',
  },
  {
    planet: 'Sun',
    house: 9,
    effect:
      'Sun in the 9th supports dharma, respect for father/guru, and fortune through righteous conduct and higher knowledge.',
  },
  {
    planet: 'Sun',
    house: 12,
    effect:
      'Sun in the 12th can weaken vitality or paternal ease and points to service, ashram, or foreign settings for the ego to soften.',
  },
  {
    planet: 'Moon',
    house: 4,
    dignity: 'own',
    effect:
      'Moon in its own 4th house blesses emotional rootedness, a nurturing home, and popularity that feels like belonging.',
  },
  {
    planet: 'Moon',
    house: 1,
    effect:
      'Moon in Lagna makes the mind and body closely tied; the native is sensitive, changeable, and easily read by others.',
  },
  {
    planet: 'Moon',
    house: 5,
    effect:
      'Moon in the 5th favours a fertile imagination, affection for children, and success in counselling, arts, or mantras.',
  },
  {
    planet: 'Moon',
    house: 8,
    effect:
      'Moon in the 8th deepens the psyche, invites research into the hidden, and asks for emotional hygiene around fear and loss.',
  },
  {
    planet: 'Mars',
    house: 1,
    effect:
      'Mars in Lagna gives drive, a competitive edge, and a body that prefers action; anger must be trained, not suppressed.',
  },
  {
    planet: 'Mars',
    house: 4,
    dignity: 'debilitated',
    effect:
      'Debilitated Mars in the 4th can stir restlessness at home and conflict with mother or property; channel heat into disciplined effort.',
  },
  {
    planet: 'Mars',
    house: 10,
    dignity: 'exalted',
    effect:
      'Exalted Mars in the 10th is a classic karma-yoga placement: engineering, military, surgery, or real-estate command.',
  },
  {
    planet: 'Mercury',
    house: 1,
    effect:
      'Mercury in Lagna yields a quick, youthful manner, wit in speech, and skill in writing, commerce, or calculation.',
  },
  {
    planet: 'Mercury',
    house: 6,
    dignity: 'exalted',
    effect:
      'Exalted Mercury in the 6th is sharp against dispute and disease: excellent for analysis, medicine, accounting, and debate.',
  },
  {
    planet: 'Jupiter',
    house: 1,
    effect:
      'Jupiter in Lagna (Hamsa-leaning) blesses optimism, ethical presence, and protection of the body through wisdom.',
  },
  {
    planet: 'Jupiter',
    house: 5,
    effect:
      'Jupiter in the 5th is a poorva-punya signature: children, mantra-siddhi, and counsel that genuinely helps others.',
  },
  {
    planet: 'Jupiter',
    house: 9,
    dignity: 'own',
    effect:
      'Jupiter in its own 9th is a strong dharma-bhava: teachers, pilgrimage, and fortune through right conduct.',
  },
  {
    planet: 'Jupiter',
    house: 10,
    dignity: 'debilitated',
    effect:
      'Debilitated Jupiter in the 10th can delay career grace; integrity still wins, but titles come later and through service.',
  },
  {
    planet: 'Venus',
    house: 7,
    dignity: 'own',
    effect:
      'Venus in its own 7th favours attractive partnership, aesthetic taste, and gains through the spouse or public dealing.',
  },
  {
    planet: 'Venus',
    house: 4,
    effect:
      'Venus in the 4th beautifies home and vehicles and supports inner contentment when pleasure is not over-indulged.',
  },
  {
    planet: 'Venus',
    house: 12,
    dignity: 'exalted',
    effect:
      'Exalted Venus in the 12th can give refined pleasures, foreign comforts, and bhakti-rasa, or secret expenses on luxury.',
  },
  {
    planet: 'Saturn',
    house: 7,
    dignity: 'exalted',
    effect:
      'Exalted Saturn in the 7th stabilises contracts and marriage through duty; the partner may be older, serious, or karmic.',
  },
  {
    planet: 'Saturn',
    house: 10,
    dignity: 'own',
    effect:
      'Saturn in its own 10th builds status slowly: government, labour, infrastructure, or any field where endurance is honour.',
  },
  {
    planet: 'Saturn',
    house: 8,
    effect:
      'Saturn in the 8th tests longevity themes and hidden fears; it also grants stamina for research, occult study, and crisis work.',
  },
  {
    planet: 'Saturn',
    house: 12,
    effect:
      'Saturn in the 12th emphasises isolation, foreign labour, or spiritual austerity; sleep and expenses need a sober routine.',
  },
  {
    planet: 'Rahu',
    house: 1,
    effect:
      'Rahu in Lagna unconventionalises identity: foreign style, ambition, and a life that refuses the inherited script.',
  },
  {
    planet: 'Rahu',
    house: 6,
    effect:
      'Rahu in the 6th is often a fighter against odds—good for breaking enemies and disease if ethics stay intact.',
  },
  {
    planet: 'Rahu',
    house: 10,
    effect:
      'Rahu in the 10th hungers for unconventional status: tech, media, foreign career, or sudden public spikes.',
  },
  {
    planet: 'Ketu',
    house: 1,
    effect:
      'Ketu in Lagna gives a detached or mystical aura; the native may feel like an observer of their own personality.',
  },
  {
    planet: 'Ketu',
    house: 8,
    effect:
      'Ketu in the 8th is a classic occult/research signature and can indicate sudden breaks that push inner work.',
  },
  {
    planet: 'Ketu',
    house: 12,
    effect:
      'Ketu in the 12th supports moksha-leaning isolation, ashram life, or foreign spiritual seeking.',
  },
];

function ruleKey(rule: Pick<NatalRule, 'planet' | 'house' | 'sign' | 'dignity'>): string {
  return `${rule.planet}|${rule.house}|${rule.sign ?? ''}|${rule.dignity ?? ''}`;
}

export const natalRules: NatalRule[] = (() => {
  const byKey = new Map<string, NatalRule>();
  for (const planet of GRAHAS) {
    for (let house = 1; house <= 12; house += 1) {
      const base: NatalRule = { planet, house, effect: defaultNatalEffect(planet, house) };
      byKey.set(ruleKey(base), base);
    }
  }
  for (const override of natalRuleOverrides) {
    const houseKey = `${override.planet}|${override.house}||`;
    if (!override.sign && !override.dignity) {
      byKey.set(houseKey, override);
    } else {
      byKey.set(ruleKey(override), override);
    }
  }
  return [...byKey.values()];
})();

export const EXALTATION_SIGN: Record<PlanetName, RashiNumber> = {
  Sun: 1,
  Moon: 2,
  Mars: 10,
  Mercury: 6,
  Jupiter: 4,
  Venus: 12,
  Saturn: 7,
  Rahu: 2,
  Ketu: 8,
};

export const DEBILITATION_SIGN: Record<PlanetName, RashiNumber> = {
  Sun: 7,
  Moon: 8,
  Mars: 4,
  Mercury: 12,
  Jupiter: 10,
  Venus: 6,
  Saturn: 1,
  Rahu: 8,
  Ketu: 2,
};

export const OWN_SIGNS: Record<PlanetName, RashiNumber[]> = {
  Sun: [5],
  Moon: [4],
  Mars: [1, 8],
  Mercury: [3, 6],
  Jupiter: [9, 12],
  Venus: [2, 7],
  Saturn: [10, 11],
  Rahu: [11],
  Ketu: [8],
};

export function getDignity(planet: PlanetName, sign: RashiNumber): Dignity | undefined {
  if (EXALTATION_SIGN[planet] === sign) return 'exalted';
  if (DEBILITATION_SIGN[planet] === sign) return 'debilitated';
  if (OWN_SIGNS[planet].includes(sign)) return 'own';
  return undefined;
}

export function matchNatalRule(planet: PlanetName, house: number, sign: RashiNumber): NatalRule {
  const dignity = getDignity(planet, sign);
  const signMatch = natalRules.find((r) => r.planet === planet && r.house === house && r.sign === sign);
  if (signMatch) return signMatch;
  if (dignity) {
    const dignityMatch = natalRules.find(
      (r) => r.planet === planet && r.house === house && r.dignity === dignity,
    );
    if (dignityMatch) return dignityMatch;
  }
  const houseMatch = natalRules.find(
    (r) => r.planet === planet && r.house === house && r.sign === undefined && r.dignity === undefined,
  );
  if (houseMatch) return houseMatch;
  return { planet, house, effect: defaultNatalEffect(planet, house) };
}
