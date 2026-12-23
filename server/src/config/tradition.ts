/**
 * Choices on which Jyotish traditions differ. Change them here; the app shows
 * the active values next to every chart.
 */
export type Ayanamsa = 'lahiri' | 'raman' | 'krishnamurti';
export type NodeType = 'mean' | 'true';

export interface TraditionSettings {
  ayanamsa: Ayanamsa;
  /** Rahu/Ketu: averaged position ("mean") or momentary position ("true"). */
  node: NodeType;
}

/** Provisional defaults, still to be confirmed against Soman and Bhat. */
export const TRADITION: TraditionSettings = {
  ayanamsa: 'lahiri',
  node: 'mean',
};
