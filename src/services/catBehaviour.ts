/** Pure rules for the birthday cat, kept apart from drawing so they are easy to test. */
export type CatPose =
  | 'sit'
  | 'nap'
  | 'loaf'
  | 'stretch'
  | 'yawn'
  | 'groom'
  | 'paw'
  | 'crouch'
  | 'chomp'
  | 'run'
  | 'jump'
  | 'chase-tail'
  | 'belly'
  | 'sulk';

export type CatMood =
  | 'nap'
  | 'stretch'
  | 'yawn'
  | 'groom'
  | 'loaf'
  | 'watch'
  | 'alert'
  | 'paw'
  | 'swipe'
  | 'pounce'
  | 'chomp'
  | 'purr'
  | 'belly'
  | 'chase-tail'
  | 'run'
  | 'wallclimb'
  | 'fall'
  | 'land'
  | 'offended'
  | 'celebrate'
  | 'candle-watch';

export type IdleMood = 'nap' | 'stretch' | 'groom' | 'loaf' | 'watch' | 'chase-tail';

export type CatPersonality = 'sleepy' | 'curious' | 'playful' | 'grumpy';

export const IDLE_MOODS: readonly IdleMood[] = [
  'nap',
  'stretch',
  'groom',
  'loaf',
  'watch',
  'chase-tail',
];

export const PERSONALITIES: readonly CatPersonality[] = [
  'sleepy',
  'curious',
  'playful',
  'grumpy',
];

const PERSONALITY_POOLS: Record<CatPersonality, readonly IdleMood[]> = {
  sleepy: ['nap', 'nap', 'loaf', 'loaf', 'stretch', 'groom'],
  curious: ['watch', 'watch', 'groom', 'loaf', 'stretch', 'chase-tail'],
  playful: ['chase-tail', 'chase-tail', 'watch', 'stretch', 'groom', 'loaf'],
  grumpy: ['loaf', 'loaf', 'nap', 'groom', 'watch'],
};

export const NEAR_PX = 260;
export const PAW_PX = 130;
export const BOOP_PX = 90;
export const BOOP_STILL_MS = 900;
export const SLOW_CURSOR_SPEED = 1.1;
export const WIGGLE_FLIPS = 1;
export const WIGGLE_WINDOW_MS = 550;
export const STEAL_CHANCE = 0.65;
export const STEAL_COOLDOWN_MS = 12_000;
export const STEAL_MS = 3_000;
export const HOLD_BELLY_MS = 650;
export const SULK_TAPS = 5;
export const SULK_WINDOW_MS = 2_500;
export const SULK_MS = 4_000;
export const FOLLOW_MAX_LEFT_PX = 110;
export const WANDER_SPEED_PX_S = 115;

/** Pick how long (ms) to wait before the next random bottom-edge stroll. */
export function wanderIntervalMs(personality: CatPersonality, roll = Math.random()): number {
  const clamped = Math.max(0, Math.min(0.999, roll));
  const [min, max] =
    personality === 'playful' || personality === 'curious' ? [6_500, 11_000] : [12_000, 18_000];
  return Math.round(min + clamped * (max - min));
}

/** Calm stroll transition duration (ms) for a given horizontal distance. */
export function wanderDurationMs(distancePx: number): number {
  const raw = (Math.abs(distancePx) / WANDER_SPEED_PX_S) * 1000;
  return Math.max(1_200, Math.min(4_800, Math.round(raw)));
}

/**
 * Pick a safe horizontal `translateX` offset along the bottom viewport (relative to home on right).
 * Always stays within viewport bounds and avoids stopping directly on top of the centered Dock.
 */
export function pickWanderX(args: {
  viewportWidth: number;
  catWidth: number;
  rightInset: number;
  dockLeft?: number;
  dockRight?: number;
  currentX: number;
  roll?: number;
}): number {
  const roll = Math.max(0, Math.min(0.999, args.roll ?? Math.random()));
  const homeLeft = args.viewportWidth - args.rightInset - args.catWidth;
  const minOffset = Math.min(0, 12 - homeLeft);
  if (minOffset >= -24) return 0;

  const ranges: Array<[number, number]> = [];
  if (
    args.dockLeft !== undefined &&
    args.dockRight !== undefined &&
    Number.isFinite(args.dockLeft) &&
    Number.isFinite(args.dockRight)
  ) {
    // Open spot strictly to the LEFT of the Dock.
    const leftZoneMax = Math.min(0, args.dockLeft - 14 - args.catWidth - homeLeft);
    if (leftZoneMax - minOffset > 20) ranges.push([minOffset, leftZoneMax]);
    // Open spot strictly to the RIGHT of the Dock.
    const rightZoneMin = Math.max(minOffset, Math.min(0, args.dockRight + 14 - homeLeft));
    if (0 - rightZoneMin > 20) ranges.push([rightZoneMin, 0]);
  }

  if (ranges.length === 0) ranges.push([minOffset, 0]);

  const candidates: number[] = [];
  for (const [lo, hi] of ranges) {
    const steps = 4;
    for (let i = 0; i <= steps; i++) {
      candidates.push(Math.round(lo + ((hi - lo) * i) / steps));
    }
  }
  const farEnough = candidates.filter((x) => Math.abs(x - args.currentX) > 48);
  const pool = farEnough.length > 0 ? farEnough : candidates;
  const idx = Math.min(pool.length - 1, Math.max(0, Math.floor(roll * pool.length)));
  return pool[idx] ?? 0;
}

export const MESSAGES = [
  'Happy birthday, Sipra!',
  'Did you make a wish?',
  'Five more minutes…',
  'Save me a slice?',
];

export const REGULAR_MESSAGES = [
  'Meow.',
  'Click below & I’ll walk over.',
  'Try the Lab!',
  'Scroll slow!',
];

export const REGULAR_IDLE_CHATTER = [
  'Still scrolling?',
  'Nice viewport.',
  'Psst — click below.',
  'Purring in 60fps.',
  'Tiny break?',
  'Check out the Lab!',
];

export const REGULAR_SECTION_NOTES: Record<string, string> = {
  about: 'Projects & craft — scroll slow.',
  lab: 'Try the API, schema, maze & SOS demos.',
  practice: 'Where I ship, test & tinker.',
  contact: 'Say hi — links are right here.',
};

export const BOOP_MESSAGE = '*boop*';
export const CHOMP_MESSAGE = 'Nom!';
export const CELEBRATE_MESSAGE = 'Yay! Happy birthday, Sipra!';
export const GIFT_MESSAGE = 'A tiny birthday gift for you!';
export const BELLY_MESSAGE = 'Mrrp… belly rubs!';
export const SULK_MESSAGE = 'Hmph.';

/** Controls, the wish section, and the interactive Lab are off limits for cursor steals. */
export const NO_STEAL_SELECTOR =
  'a, button, input, textarea, select, label, #candle-surprise, #lab';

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

/** Pick a random personality once per visit. */
export function pickPersonality(roll = Math.random()): CatPersonality {
  const idx = Math.min(PERSONALITIES.length - 1, Math.max(0, Math.floor(roll * PERSONALITIES.length)));
  return PERSONALITIES[idx] ?? 'curious';
}

/** Pick a random idle mood that never repeats the previous one. */
export function pickNextIdle(
  prev: IdleMood,
  roll = Math.random(),
  personality?: CatPersonality,
): IdleMood {
  const base = personality ? PERSONALITY_POOLS[personality] : IDLE_MOODS;
  const pool = base.filter((m) => m !== prev);
  const fallback = pool.length > 0 ? pool : IDLE_MOODS.filter((m) => m !== prev);
  const idx = Math.min(fallback.length - 1, Math.max(0, Math.floor(roll * fallback.length)));
  return fallback[idx] ?? 'nap';
}

/** Natural Oneko/Stardew-style follow-up after finishing an idle mood. */
export function nextIdleChainStep(current: IdleMood): IdleMood | null {
  switch (current) {
    case 'watch':
      return 'groom';
    case 'groom':
      return 'loaf';
    case 'loaf':
      return 'nap';
    default:
      return null;
  }
}

/** Returns true on Sipra's birthday (7 January, local time). */
export function isBirthdayDay(date = new Date()): boolean {
  return date.getMonth() === 0 && date.getDate() === 7;
}

/** Milliseconds until the next local midnight (plus a tiny 100ms cushion). */
export function msUntilNextMidnight(now = new Date()): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 100);
  return Math.max(1_000, next.getTime() - now.getTime());
}

/** Clamp horizontal cursor-follow offset so the cat stays on the right side away from the Dock. */
export function clampFollowOffset(offsetPx: number, maxLeftPx = FOLLOW_MAX_LEFT_PX): number {
  if (!Number.isFinite(offsetPx)) return 0;
  return Math.max(-maxLeftPx, Math.min(0, Math.round(offsetPx)));
}

/** Where the pupils should sit, as an offset in SVG units. */
export function eyeOffset(dx: number, dy: number, reach = 2.2) {
  const distance = Math.hypot(dx, dy);
  if (!distance) return { x: 0, y: 0 };
  return { x: (dx / distance) * reach, y: (dy / distance) * reach };
}

export const WALLCLIMB_CHANCE = 0.6;

/** Pick how high (px) the cat climbs up the viewport side wall. */
export function wallClimbHeightPx(viewportHeight: number, roll = Math.random()): number {
  const clamped = Math.max(0, Math.min(0.999, roll));
  const safeMax = Math.max(100, Math.min(250, Math.round(viewportHeight * 0.34)));
  const safeMin = Math.min(safeMax, Math.max(80, Math.round(safeMax * 0.6)));
  return Math.round(safeMin + clamped * (safeMax - safeMin));
}

/** Maps a high-level cat mood to its pixel-art pose. */
export function poseForMood(mood: CatMood): CatPose {
  switch (mood) {
    case 'nap':
      return 'nap';
    case 'loaf':
      return 'loaf';
    case 'stretch':
      return 'stretch';
    case 'yawn':
      return 'yawn';
    case 'groom':
      return 'groom';
    case 'paw':
    case 'swipe':
      return 'paw';
    case 'pounce':
    case 'land':
      return 'crouch';
    case 'chomp':
      return 'chomp';
    case 'chase-tail':
      return 'chase-tail';
    case 'run':
    case 'wallclimb':
      return 'run';
    case 'celebrate':
    case 'fall':
      return 'jump';
    case 'belly':
      return 'belly';
    case 'offended':
      return 'sulk';
    case 'alert':
    case 'purr':
    case 'watch':
    case 'candle-watch':
    default:
      return 'sit';
  }
}
