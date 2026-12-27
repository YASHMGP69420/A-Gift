/** Pure rules for the birthday cat, kept apart from the drawing so they can be tested. */
export type CatMood = 'nap' | 'stretch' | 'watch' | 'paw' | 'purr' | 'run' | 'offended';

export const NEAR_PX = 260;
export const PAW_PX = 130;
export const STEAL_CHANCE = 0.25;
export const STEAL_COOLDOWN_MS = 30_000;
export const STEAL_MS = 3_000;

export const MESSAGES = [
  'Happy birthday, Sipra!',
  'Did you make a wish?',
  'Five more minutes…',
  'Is there cake?',
];

/** Controls and the wish section are off limits, so the cat never gets in the way. */
export const NO_STEAL_SELECTOR = 'a, button, input, textarea, select, label, #candle-surprise';

export function canSteal(args: {
  roll: number;
  now: number;
  lastStealAt: number;
  overControl: boolean;
}) {
  return (
    !args.overControl &&
    args.now - args.lastStealAt >= STEAL_COOLDOWN_MS &&
    args.roll < STEAL_CHANCE
  );
}

/** Where the pupils should sit, as an offset in SVG units. */
export function eyeOffset(dx: number, dy: number, reach = 2.2) {
  const distance = Math.hypot(dx, dy);
  if (!distance) return { x: 0, y: 0 };
  return { x: (dx / distance) * reach, y: (dy / distance) * reach };
}
