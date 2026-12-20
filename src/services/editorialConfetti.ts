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

interface StreamerRibbon {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  width: number;
  color: string;
  phase: number;
  phaseSpeed: number;
  twist: number;
  twistSpeed: number;
  twistTurns: number;
  tilt: number;
  tiltSpeed: number;
  curl: number;
  alpha: number;
}

let streamerCanvas: HTMLCanvasElement | null = null;
let streamerRaf = 0;
let activeStreamers: StreamerRibbon[] = [];

function stopStreamerOverlay(): void {
  if (streamerRaf) {
    window.cancelAnimationFrame(streamerRaf);
    streamerRaf = 0;
  }
  activeStreamers = [];
  if (streamerCanvas) {
    streamerCanvas.remove();
    streamerCanvas = null;
  }
}

function launchStreamers(
  colors: string[],
  mode: 'entry' | 'wish' | 'sling',
): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }
  const w = window.innerWidth || 1280;
  const h = window.innerHeight || 800;

  if (!streamerCanvas) {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText =
      'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:121;';
    document.body.appendChild(canvas);
    streamerCanvas = canvas;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  streamerCanvas.width = Math.floor(w * dpr);
  streamerCanvas.height = Math.floor(h * dpr);

  const count = mode === 'wish' ? 14 : mode === 'entry' ? 10 : 8;
  for (let i = 0; i < count; i += 1) {
    const color = colors[i % colors.length] ?? '#F3E5AB';
    const fromLeft = i % 2 === 0;
    let x = w * (0.1 + Math.random() * 0.8);
    let y = -40 - Math.random() * 140;
    let vx = (Math.random() - 0.5) * 1.4;
    let vy = 2.6 + Math.random() * 1.8;

    if (mode === 'wish') {
      x = fromLeft ? w * (0.04 + Math.random() * 0.22) : w * (0.74 + Math.random() * 0.22);
      y = h * (0.35 + Math.random() * 0.25);
      vx = (fromLeft ? 1 : -1) * (1.8 + Math.random() * 2.4);
      vy = -(4.5 + Math.random() * 3.5);
    } else if (mode === 'sling') {
      x = w * (0.06 + Math.random() * 0.14);
      y = h * (0.75 + Math.random() * 0.15);
      vx = 2.2 + Math.random() * 2.8;
      vy = -(6.2 + Math.random() * 3.4);
    }

    activeStreamers.push({
      x,
      y,
      vx,
      vy,
      length: 56 + Math.random() * 34,
      width: 9 + Math.random() * 4,
      color,
      phase: Math.random() * Math.PI * 2,
      phaseSpeed: 0.045 + Math.random() * 0.03,
      twist: Math.random() * Math.PI * 2,
      twistSpeed: 0.07 + Math.random() * 0.05,
      twistTurns: 1.6 + Math.random() * 1.4,
      tilt: (Math.random() - 0.5) * 1.2,
      tiltSpeed: (Math.random() - 0.5) * 0.025,
      curl: (Math.random() - 0.5) * 26,
      alpha: 0.94,
    });
  }

  if (streamerRaf) {
    return;
  }

  const ctx = streamerCanvas.getContext('2d');
  if (!ctx) {
    stopStreamerOverlay();
    return;
  }

  const tick = () => {
    if (!streamerCanvas) return;
    const cw = window.innerWidth || 1280;
    const ch = window.innerHeight || 800;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);

    const next: StreamerRibbon[] = [];
    for (const s of activeStreamers) {
      s.phase += s.phaseSpeed;
      s.twist += s.twistSpeed;
      s.tilt += s.tiltSpeed;
      s.vy = Math.min(s.vy + 0.095, 3.8);
      s.vx *= 0.992;
      s.x += s.vx + Math.sin(s.phase) * 0.65;
      s.y += s.vy;

      if (s.y > ch * 0.78) {
        s.alpha -= 0.022;
      }
      if (s.alpha <= 0.02 || s.y - s.length > ch + 40) {
        continue;
      }

      // Draw a flat 3D-twisting ribbon strip with sharp cut ends and front/back shading
      const segments = 14;
      const cosT = Math.cos(s.tilt);
      const sinT = Math.sin(s.tilt);
      const pts: Array<{
        lx: number;
        ly: number;
        rx: number;
        ry: number;
        front: boolean;
      }> = [];

      for (let j = 0; j <= segments; j += 1) {
        const u = j / segments;
        // Gentle parabolic/S-arc spine in local ribbon space
        const along = (u - 0.5) * s.length;
        const bend = Math.sin(u * Math.PI + s.phase * 0.5) * s.curl;
        const sx = s.x + bend * cosT - along * sinT;
        const sy = s.y + bend * sinT + along * cosT;

        // Tangent normal perpendicular to spine
        const nx = cosT;
        const ny = sinT;
        const twistCos = Math.cos(s.twist + u * s.twistTurns * Math.PI);
        const halfW = (s.width * 0.5) * twistCos;

        pts.push({
          lx: sx - nx * halfW,
          ly: sy - ny * halfW,
          rx: sx + nx * halfW,
          ry: sy + ny * halfW,
          front: twistCos >= 0,
        });
      }

      ctx.save();
      for (let j = 0; j < segments; j += 1) {
        const a = pts[j]!;
        const b = pts[j + 1]!;
        ctx.beginPath();
        ctx.moveTo(a.lx, a.ly);
        ctx.lineTo(b.lx, b.ly);
        ctx.lineTo(b.rx, b.ry);
        ctx.lineTo(a.rx, a.ry);
        ctx.closePath();

        ctx.globalAlpha = Math.max(0, s.alpha * (a.front ? 0.95 : 0.62));
        ctx.fillStyle = s.color;
        ctx.fill();

        if (!a.front) {
          ctx.globalAlpha = Math.max(0, s.alpha * 0.28);
          ctx.fillStyle = '#000000';
          ctx.fill();
        }
      }
      ctx.restore();
      next.push(s);
    }

    activeStreamers = next;
    if (activeStreamers.length > 0) {
      streamerRaf = window.requestAnimationFrame(tick);
    } else {
      stopStreamerOverlay();
    }
  };

  streamerRaf = window.requestAnimationFrame(tick);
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
    // Grand blowout celebration: center burst + dual side cannons + golden follow-up + streamers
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
    launchStreamers(colors, 'wish');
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

  // Entry celebration: center hero shower + dual side cannons + light falling streamers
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
  launchStreamers(colors, 'entry');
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
  launchStreamers(colors, 'sling');
}

export function resetEditorialConfetti(): void {
  stopStreamerOverlay();
  try {
    confetti.reset?.();
  } catch {
    // Ignore cleanup errors in headless environments
  }
}
