/** Rules for a cat that naps around the page, bolts when found and turns up elsewhere. */
export type RoamState = 'away' | 'nap' | 'stretch' | 'flee';

export type RoamEvent = 'appear' | 'nudge' | 'fled';

export interface CatSpot {
  id: string;
  section: string;
  /** Only spots on screen can be chosen, so she never appears out of sight. */
  visible: boolean;
}

export const AWAY_MIN_MS = 5_000;
export const AWAY_MAX_MS = 10_000;

export function awayDelay(roll: number) {
  return Math.round(AWAY_MIN_MS + roll * (AWAY_MAX_MS - AWAY_MIN_MS));
}

/** First nudge stretches her, the second sends her running. Other events are ignored. */
export function nextState(state: RoamState, event: RoamEvent): RoamState {
  if (state === 'away' && event === 'appear') return 'nap';
  if (state === 'nap' && event === 'nudge') return 'stretch';
  if (state === 'stretch' && event === 'nudge') return 'flee';
  if (state === 'flee' && event === 'fled') return 'away';
  return state;
}

/**
 * Picks a visible spot, preferring a different section from the last one and never the
 * same spot twice running. Returns null when there's nowhere to go, or she should stay away.
 */
export function pickSpot(
  spots: readonly CatSpot[],
  last: CatSpot | null,
  roll: number,
  busy = false,
): CatSpot | null {
  if (busy) return null;
  const open = spots.filter((s) => s.visible && s.id !== last?.id);
  const elsewhere = open.filter((s) => s.section !== last?.section);
  const choices = elsewhere.length ? elsewhere : open;
  return choices[Math.min(choices.length - 1, Math.floor(roll * choices.length))] ?? null;
}
