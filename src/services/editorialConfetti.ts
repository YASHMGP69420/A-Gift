import confetti, { type Shape } from 'canvas-confetti';
import type { LookPalette } from '../data/types';

export type ConfettiIntensity = 'entry' | 'wish';

let cachedShapes: Shape[] | undefined;
let shapesResolved = false;

function getEditorialShapes(): Shape[] | undefined {
  if (shapesResolved) {
    return cachedShapes;
  }
  shapesResolved = true;

  try {
    if (typeof confetti.shapeFromPath !== 'function') {
      return undefined;
    }
    const ribbon = confetti.shapeFromPath({
      path: 'M0,0 L12,2 L10,5 L-2,3 Z',
    });
    const shard = confetti.shapeFromPath({
      path: 'M0,0 L7,1 L4,9 L-1,5 Z',
    });
    cachedShapes = [ribbon, shard];
  } catch {
    cachedShapes = undefined;
  }

  return cachedShapes;
}

export function fireEditorialConfetti(
  palette: LookPalette,
  prefersReducedMotion: boolean,
  intensity: ConfettiIntensity = 'entry',
): void {
  if (prefersReducedMotion || typeof window === 'undefined') {
    return;
  }

  const shapes = getEditorialShapes();
  const colors = [
    '#F3E5AB',
    '#FAF8F5',
    palette.accentPrimary,
    palette.accentSecondary,
  ];

  const fire = (opts: confetti.Options) => {
    try {
      const maybePromise = confetti({
        colors,
        shapes,
        zIndex: 120,
        disableForReducedMotion: true,
        ...opts,
      });
      if (maybePromise && typeof maybePromise.catch === 'function') {
        maybePromise.catch(() => {
          // Ignore headless / jsdom canvas errors
        });
      }
    } catch {
      // Ignore environments without 2D canvas support
    }
  };

  if (intensity === 'wish') {
    // Grand blowout celebration: center burst + dual side cannons + golden follow-up shower
    fire({
      particleCount: 85,
      spread: 86,
      origin: { x: 0.5, y: 0.56 },
      startVelocity: 44,
      gravity: 0.74,
      scalar: 1,
      ticks: 260,
    });
    fire({
      particleCount: 55,
      angle: 60,
      spread: 64,
      origin: { x: 0.12, y: 0.68 },
      startVelocity: 52,
      gravity: 0.76,
      scalar: 0.94,
      ticks: 260,
    });
    fire({
      particleCount: 55,
      angle: 120,
      spread: 64,
      origin: { x: 0.88, y: 0.68 },
      startVelocity: 52,
      gravity: 0.76,
      scalar: 0.94,
      ticks: 260,
    });
    window.setTimeout(() => {
      fire({
        particleCount: 45,
        spread: 100,
        origin: { x: 0.5, y: 0.35 },
        startVelocity: 30,
        gravity: 0.68,
        scalar: 0.88,
        ticks: 240,
      });
    }, 260);
    return;
  }

  // Entry celebration: center hero shower + dual side cannons
  fire({
    particleCount: 48,
    spread: 78,
    origin: { x: 0.5, y: 0.24 },
    startVelocity: 36,
    gravity: 0.72,
    scalar: 0.9,
    ticks: 260,
  });
  fire({
    particleCount: 28,
    angle: 60,
    spread: 60,
    origin: { x: 0.08, y: 0.68 },
    startVelocity: 48,
    gravity: 0.76,
    scalar: 0.88,
    ticks: 260,
  });
  fire({
    particleCount: 28,
    angle: 120,
    spread: 60,
    origin: { x: 0.92, y: 0.68 },
    startVelocity: 48,
    gravity: 0.76,
    scalar: 0.88,
    ticks: 260,
  });
}

export function fireSlingConfetti(
  palette: LookPalette,
  prefersReducedMotion: boolean,
): void {
  if (prefersReducedMotion || typeof window === 'undefined') {
    return;
  }

  const shapes = getEditorialShapes();
  const colors = [
    '#F3E5AB',
    '#FAF8F5',
    palette.accentPrimary,
    palette.accentSecondary,
  ];

  try {
    const maybePromise = confetti({
      colors,
      shapes,
      zIndex: 120,
      disableForReducedMotion: true,
      particleCount: 48,
      angle: 58,
      spread: 72,
      origin: { x: 0.08, y: 0.86 },
      startVelocity: 48,
      gravity: 0.78,
      ticks: 240,
      scalar: 0.92,
    });
    if (maybePromise && typeof maybePromise.catch === 'function') {
      maybePromise.catch(() => {
        // Ignore headless / jsdom canvas errors
      });
    }
  } catch {
    // Ignore environments without 2D canvas support
  }
}

export function resetEditorialConfetti(): void {
  try {
    confetti.reset?.();
  } catch {
    // Ignore cleanup errors in headless environments
  }
}
