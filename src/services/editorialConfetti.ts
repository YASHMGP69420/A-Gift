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
  const particleCount = intensity === 'wish' ? 44 : 32;
  const spread = intensity === 'wish' ? 68 : 54;
  const originY = intensity === 'wish' ? 0.62 : 0.24;

  try {
    const maybePromise = confetti({
      particleCount,
      spread,
      origin: { x: 0.5, y: originY },
      colors: [
        '#F3E5AB',
        '#FAF8F5',
        palette.accentPrimary,
        palette.accentSecondary,
      ],
      shapes,
      gravity: 0.78,
      scalar: 0.85,
      ticks: 220,
      disableForReducedMotion: true,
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
