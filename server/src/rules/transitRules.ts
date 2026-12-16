import type { PlanetName, TransitIntensity } from '../types/astro';
import { GRAHAS } from '../types/astro';

export interface TransitRule {
  planet: PlanetName;
  houseFromMoon: number;
  effect: string;
  advice: string;
  intensity: TransitIntensity;
  tags: string[];
}

const HOUSE_GOCHAR: Record<number, { theme: string; advice: string; intensity: TransitIntensity }> = {
  1: {
    theme: 'the mind and body feel the transit directly; identity and health habits come into focus',
    advice: 'Keep routine, rest, and self-honesty; do not over-identify with passing moods.',
    intensity: 'high',
  },
  2: {
    theme: 'speech, food, family money, and self-worth are stirred',
    advice: 'Measure words and spending; stabilize family conversations.',
    intensity: 'medium',
  },
  3: {
    theme: 'effort, siblings, writing, and short travel pick up pace',
    advice: 'Act, but avoid needless arguments; document commitments.',
    intensity: 'medium',
  },
  4: {
    theme: 'home, mother, vehicles, and inner peace are highlighted',
    advice: 'Tend the house and emotional foundations before chasing outer goals.',
    intensity: 'medium',
  },
  5: {
    theme: 'children, romance, speculation, and creative intelligence are activated',
    advice: 'Create and teach; be cautious with impulsive risk.',
    intensity: 'medium',
  },
  6: {
    theme: 'work, health, service, and disputes come to the surface',
    advice: 'Solve problems daily; do not let small conflicts become chronic.',
    intensity: 'medium',
  },
  7: {
    theme: 'partnerships, clients, and open enemies/allies are emphasized',
    advice: 'Negotiate clearly; do not sign what you have not sat with.',
    intensity: 'high',
  },
  8: {
    theme: 'shared resources, taxes, secrets, and psychological intensity rise',
    advice: 'Keep accounts clean; meet fear with research rather than rumour.',
    intensity: 'high',
  },
  9: {
    theme: 'dharma, luck, teachers, and long-distance themes expand',
    advice: 'Study, travel with purpose, and honour mentors.',
    intensity: 'medium',
  },
  10: {
    theme: 'career visibility, duty, and reputation are in play',
    advice: 'Deliver work on time; let results speak louder than image.',
    intensity: 'high',
  },
  11: {
    theme: 'gains, friends, and fulfilment of desires are favoured',
    advice: 'Network with sincerity; convert wishes into scheduled action.',
    intensity: 'medium',
  },
  12: {
    theme: 'expenses, isolation, foreign lands, and letting-go cycles increase',
    advice: 'Budget, sleep well, and complete unfinished inner work.',
    intensity: 'high',
  },
};

function defaultTransit(planet: PlanetName, houseFromMoon: number): TransitRule {
  const house = HOUSE_GOCHAR[houseFromMoon] ?? {
    theme: 'this bhava',
    advice: 'Observe the period with a steady routine.',
    intensity: 'medium' as const,
  };
  const slow = planet === 'Saturn' || planet === 'Jupiter' || planet === 'Rahu' || planet === 'Ketu';
  return {
    planet,
    houseFromMoon,
    effect: `${planet} transiting the ${houseFromMoon}th from Chandra: ${house.theme}.`,
    advice: house.advice,
    intensity: slow && house.intensity === 'medium' ? 'medium' : house.intensity,
    tags: [],
  };
}

/**
 * Explicit Gochar notes. Keyed in practice by transitPlanet + houseFromMoon.
 * Add or replace entries here — they override the generated house-theme defaults.
 */
export const transitRuleOverrides: TransitRule[] = [
  {
    planet: 'Saturn',
    houseFromMoon: 12,
    effect:
      'Sade Sati begins: Saturn 12th from Moon. A preparatory winter of the mind — sleep, expenses, and endings ask for maturity.',
    advice: 'Simplify obligations, keep a health-sleep routine, and do not start heavy debts. Service and sadhana help.',
    intensity: 'high',
    tags: ['Sade Sati', 'Saturn 12th from Moon'],
  },
  {
    planet: 'Saturn',
    houseFromMoon: 1,
    effect:
      'Peak Sade Sati: Saturn over natal Moon. Identity, vitality, and emotional endurance are tested so a sturdier self can form.',
    advice: 'Reduce load, honour elders/karma, and make one disciplined daily practice non-negotiable.',
    intensity: 'high',
    tags: ['Sade Sati', 'Saturn on Moon'],
  },
  {
    planet: 'Saturn',
    houseFromMoon: 2,
    effect:
      'Sade Sati wanes: Saturn 2nd from Moon. Family resources, speech, and values are restructured after the inner trial.',
    advice: 'Audit finances, speak less and truer, and rebuild family trust through reliability.',
    intensity: 'high',
    tags: ['Sade Sati', 'Saturn 2nd from Moon'],
  },
  {
    planet: 'Saturn',
    houseFromMoon: 4,
    effect: 'Saturn 4th from Moon can dry domestic comfort and ask for repairs — of house, heart, or both.',
    advice: 'Invest in foundations; patience with mother/home matters pays later.',
    intensity: 'high',
    tags: ['Saturn gochar'],
  },
  {
    planet: 'Saturn',
    houseFromMoon: 8,
    effect: 'Saturn 8th from Moon is a long research of fear, taxes, and shared karma; it also grants stamina.',
    advice: 'Keep emergency funds, avoid occult shortcuts, and treat therapy/sadhana as structural work.',
    intensity: 'high',
    tags: ['Saturn gochar'],
  },
  {
    planet: 'Jupiter',
    houseFromMoon: 2,
    effect: 'Guru 2nd from Moon often improves speech-wealth and family blessing if ethics stay clean.',
    advice: 'Speak generously, teach, and save the surplus rather than inflating lifestyle.',
    intensity: 'medium',
    tags: ['Jupiter gochar'],
  },
  {
    planet: 'Jupiter',
    houseFromMoon: 5,
    effect: 'Jupiter 5th from Moon is a classic window for children, mantra, counsel, and wise speculation.',
    advice: 'Study a shastra or mentor others; keep speculation modest.',
    intensity: 'high',
    tags: ['Jupiter gochar', 'Benefic peak'],
  },
  {
    planet: 'Jupiter',
    houseFromMoon: 7,
    effect: 'Jupiter 7th from Moon blesses alliances, marriage talks, and honourable clients.',
    advice: 'Choose partners who share dharma, not only optimism.',
    intensity: 'high',
    tags: ['Jupiter gochar'],
  },
  {
    planet: 'Jupiter',
    houseFromMoon: 9,
    effect: 'Jupiter 9th from Moon opens dharma-bhagya: teachers, pilgrimage, and protective luck.',
    advice: 'Travel for learning; donate and honour father/guru.',
    intensity: 'high',
    tags: ['Jupiter gochar', 'Benefic peak'],
  },
  {
    planet: 'Jupiter',
    houseFromMoon: 11,
    effect: 'Jupiter 11th from Moon is a gains-and-sangha transit: wishes find patrons.',
    advice: 'Ask clearly, join worthy groups, and share credit.',
    intensity: 'high',
    tags: ['Jupiter gochar', 'Benefic peak'],
  },
  {
    planet: 'Jupiter',
    houseFromMoon: 6,
    effect: 'Jupiter 6th from Moon can over-promise in conflict or health; grace still comes through service.',
    advice: 'Do not litigate from idealism; serve, treat, and document.',
    intensity: 'medium',
    tags: ['Jupiter gochar'],
  },
  {
    planet: 'Jupiter',
    houseFromMoon: 8,
    effect: 'Jupiter 8th from Moon can reveal hidden wisdom or hidden costs; faith meets the underworld.',
    advice: 'Study the occult with a guru; keep insurance and wills updated.',
    intensity: 'medium',
    tags: ['Jupiter gochar'],
  },
  {
    planet: 'Jupiter',
    houseFromMoon: 12,
    effect: 'Jupiter 12th from Moon favours ashram, foreign teaching, and charitable outflow.',
    advice: 'Give consciously; watch over-generosity that creates later debt.',
    intensity: 'medium',
    tags: ['Jupiter gochar'],
  },
  {
    planet: 'Rahu',
    houseFromMoon: 1,
    effect: 'Rahu over/near the Moon-axis of self: restlessness, foreign identity, and amplified craving.',
    advice: 'Limit stimulants and social media; choose one ambitious project, not ten.',
    intensity: 'high',
    tags: ['Rahu gochar'],
  },
  {
    planet: 'Rahu',
    houseFromMoon: 5,
    effect: 'Rahu 5th from Moon can obsess over romance, children, or speculative windfalls.',
    advice: 'Creativity yes, gambling no; keep mantras authentic rather than experimental.',
    intensity: 'high',
    tags: ['Rahu gochar'],
  },
  {
    planet: 'Rahu',
    houseFromMoon: 6,
    effect: 'Rahu 6th from Moon is a fighter transit: enemies, virus, or workplace politics can be outmanoeuvred.',
    advice: 'Win by strategy and hygiene, not by vendetta.',
    intensity: 'high',
    tags: ['Rahu gochar'],
  },
  {
    planet: 'Rahu',
    houseFromMoon: 8,
    effect: 'Rahu 8th from Moon intensifies taboo, research, and sudden upheaval of shared money.',
    advice: 'No shady deals; channel intensity into skill, not secrecy for its own sake.',
    intensity: 'high',
    tags: ['Rahu gochar'],
  },
  {
    planet: 'Rahu',
    houseFromMoon: 10,
    effect: 'Rahu 10th from Moon hungers for unconventional status and foreign or digital career spikes.',
    advice: 'Build reputation on delivery; hype fades, skill remains.',
    intensity: 'high',
    tags: ['Rahu gochar'],
  },
  {
    planet: 'Rahu',
    houseFromMoon: 12,
    effect: 'Rahu 12th from Moon pulls toward foreign lands, sleepless ambition, or hidden expenses.',
    advice: 'Budget travel/imports; spiritual practice prevents escape-as-lifestyle.',
    intensity: 'high',
    tags: ['Rahu gochar'],
  },
  {
    planet: 'Ketu',
    houseFromMoon: 1,
    effect: 'Ketu 1st from Moon detaches the mind from persona; emptiness or mystic insight can both appear.',
    advice: 'Ground the body; do not make sudden identity cuts without counsel.',
    intensity: 'high',
    tags: ['Ketu gochar'],
  },
  {
    planet: 'Ketu',
    houseFromMoon: 8,
    effect: 'Ketu 8th from Moon is a classic moksha/occult cut: something hidden ends so insight can remain.',
    advice: 'Complete research; avoid reckless risk with other people’s money.',
    intensity: 'high',
    tags: ['Ketu gochar'],
  },
  {
    planet: 'Ketu',
    houseFromMoon: 12,
    effect: 'Ketu 12th from Moon supports retreat, foreign ashram, and the closing of a karmic expenditure cycle.',
    advice: 'Prefer silence and completion over new worldly campaigns.',
    intensity: 'high',
    tags: ['Ketu gochar'],
  },
  {
    planet: 'Sun',
    houseFromMoon: 1,
    effect: 'Sun 1st from Moon heats the mind-body: confidence, pride, and vitality themes.',
    advice: 'Lead with humility; protect the heart/eyes and avoid ego contests.',
    intensity: 'medium',
    tags: [],
  },
  {
    planet: 'Mars',
    houseFromMoon: 1,
    effect: 'Mars 1st from Moon can raise irritability, inflammation, or heroic effort.',
    advice: 'Exercise, do not argue; channel heat into a finite task.',
    intensity: 'medium',
    tags: [],
  },
  {
    planet: 'Venus',
    houseFromMoon: 7,
    effect: 'Venus 7th from Moon sweetens meetings, art, and partnership chemistry.',
    advice: 'Enjoy, but do not confuse charm with compatibility.',
    intensity: 'low',
    tags: [],
  },
  {
    planet: 'Mercury',
    houseFromMoon: 3,
    effect: 'Mercury 3rd from Moon quickens writing, errands, and sibling/peer chat.',
    advice: 'Double-check facts before you hit send.',
    intensity: 'low',
    tags: [],
  },
  {
    planet: 'Moon',
    houseFromMoon: 1,
    effect: 'Lunar return: the month’s mind-reset. Moods are loud and diagnostic.',
    advice: 'Journal, rest with the cycle, and do not make irreversible choices on this day alone.',
    intensity: 'low',
    tags: ['Chandra return'],
  },
];

export const transitRules: TransitRule[] = (() => {
  const map = new Map<string, TransitRule>();
  for (const planet of GRAHAS) {
    for (let house = 1; house <= 12; house += 1) {
      map.set(`${planet}|${house}`, defaultTransit(planet, house));
    }
  }
  for (const override of transitRuleOverrides) {
    map.set(`${override.planet}|${override.houseFromMoon}`, override);
  }
  return [...map.values()];
})();

export function matchTransitRule(planet: PlanetName, houseFromMoon: number): TransitRule {
  return (
    transitRules.find((r) => r.planet === planet && r.houseFromMoon === houseFromMoon) ??
    defaultTransit(planet, houseFromMoon)
  );
}
