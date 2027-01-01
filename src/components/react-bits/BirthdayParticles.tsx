import { useEffect, useRef } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { subscribeFrame, subscribePointerMove } from '../../services/frameHub';
import { clearPetals } from '../fun/petals';

interface ConfettiPiece {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  baseVy: number;
  rot: number;
  rotSpeed: number;
  flutterPhase: number;
  flutterSpeed: number;
  swayPhase: number;
  alpha: number;
  color: string;
  shape: 'ribbon' | 'shard';
}

const CURSOR_RADIUS = 140;
const CURSOR_RADIUS_SQ = CURSOR_RADIUS * CURSOR_RADIUS;

/**
 * Continuous viewport-wide falling editorial confetti ribbons and shards
 * that gently part and flutter in reaction to the custom cursor.
 */
export function BirthdayParticles() {
  const { activeLook, prefersReducedMotion } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const primaryAccent = activeLook?.palette.accentPrimary ?? '#C9A96E';
  const secondaryAccent = activeLook?.palette.accentSecondary ?? '#9396C9';
  const colorsRef = useRef<readonly string[]>([
    '#F3E5AB',
    '#FAF8F5',
    primaryAccent,
    secondaryAccent,
  ]);

  colorsRef.current = [
    '#F3E5AB',
    '#FAF8F5',
    primaryAccent,
    secondaryAccent,
  ];

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') {
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;

    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext('2d');
    } catch {
      ctx = null;
    }
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const pointer = {
      x: -9999,
      y: -9999,
      vx: 0,
      vy: 0,
      active: false,
    };

    const onPointerMove = (e: PointerEvent) => {
      if (pointer.active) {
        pointer.vx = Math.max(-24, Math.min(24, e.clientX - pointer.x));
        pointer.vy = Math.max(-24, Math.min(24, e.clientY - pointer.y));
      }
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
      pointer.vx = 0;
      pointer.vy = 0;
    };

    const unsubPointerMove = subscribePointerMove(onPointerMove);
    document.addEventListener('mouseleave', onPointerLeave, { passive: true });

    const count = window.innerWidth < 768 ? 24 : 42;
    const palette = colorsRef.current;
    const pieces: ConfettiPiece[] = Array.from({ length: count }, (_, idx) => {
      const baseVy = 0.65 + Math.random() * 0.85;
      const isRibbon = idx % 2 === 0;
      return {
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        w: isRibbon ? 7 + Math.random() * 5 : 5 + Math.random() * 4,
        h: isRibbon ? 3 + Math.random() * 2.2 : 5 + Math.random() * 4,
        vx: 0,
        vy: baseVy,
        baseVy,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.06,
        flutterPhase: Math.random() * Math.PI * 2,
        flutterSpeed: 0.05 + Math.random() * 0.05,
        swayPhase: Math.random() * Math.PI * 2,
        alpha: 0.34 + Math.random() * 0.38,
        color: palette[idx % palette.length]!,
        shape: isRibbon ? 'ribbon' : 'shard',
      };
    });

    let lastTime = 0;
    let visAlpha = 1;
    let targetAlpha = 1;
    let lastZoneCheck = -9999;
    let clearedWhenHidden = false;

    const resolveTargetAlpha = (): number => {
      const vh = window.innerHeight;
      const midY = vh * 0.5;
      const overlap = (r: DOMRect | undefined) =>
        r ? Math.max(0, Math.min(vh, r.bottom) - Math.max(0, r.top)) : 0;

      const trib = document.getElementById('birthday-tribute')?.getBoundingClientRect();
      const wish = document.getElementById('candle-surprise')?.getBoundingClientRect();
      const look = document.getElementById('lookbook')?.getBoundingClientRect();
      const blown = Boolean(
        document.querySelector('#candle-surprise [data-testid="birthday-popup"]'),
      );

      // Once candle is blown out and Make a Wish dominates, bring confetti back
      if (wish && blown && overlap(wish) >= vh * 0.4 && wish.top <= midY && wish.bottom >= midY) {
        return 1;
      }

      // Quiet zone spans In Her Own Light, RiverDivider, lit Make a Wish, and Lookbook
      if (trib && look && trib.top <= midY && look.bottom >= midY) {
        return 0;
      }
      if (overlap(trib) >= vh * 0.25 || overlap(wish) >= vh * 0.25 || overlap(look) >= vh * 0.25) {
        return 0;
      }

      return 1;
    };

    const draw = (time: number) => {
      const dtMs = lastTime === 0 ? 16.67 : Math.min(64, Math.max(1, time - lastTime));
      lastTime = time;
      const dtScale = dtMs / 33.33;
      if (!ctx) return;

      if (time - lastZoneCheck >= 80) {
        lastZoneCheck = time;
        targetAlpha = resolveTargetAlpha();
        if (targetAlpha === 0) {
          if (document.documentElement.dataset.quietZone !== 'true') {
            document.documentElement.dataset.quietZone = 'true';
            clearPetals();
          }
        } else if (document.documentElement.dataset.quietZone === 'true') {
          delete document.documentElement.dataset.quietZone;
        }
      }

      // Quick fade-out (~0.65s) so no stray confetti lingers over quiet sections; gentle fade-in (~1.1s)
      const step = targetAlpha < visAlpha ? dtMs / 650 : dtMs / 1100;
      if (visAlpha < targetAlpha) {
        visAlpha = Math.min(targetAlpha, visAlpha + step);
      } else if (visAlpha > targetAlpha) {
        visAlpha = Math.max(targetAlpha, visAlpha - step);
      }

      const w = window.innerWidth;
      const h = window.innerHeight;
      if (visAlpha <= 0.004 && targetAlpha === 0) {
        if (!clearedWhenHidden) {
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.clearRect(0, 0, w, h);
          clearedWhenHidden = true;
        }
        pointer.vx *= 0.7;
        pointer.vy *= 0.7;
        return;
      }
      clearedWhenHidden = false;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const currentColors = colorsRef.current;

      for (let i = 0; i < pieces.length; i += 1) {
        const p = pieces[i]!;
        p.color = currentColors[i % currentColors.length]!;

        // Cursor repulsion + directional wake
        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < CURSOR_RADIUS_SQ && distSq > 0.01) {
            const dist = Math.sqrt(distSq);
            const falloff = 1 - dist / CURSOR_RADIUS;
            const nx = dx / dist;
            const ny = dy / dist;
            p.vx += (nx * falloff * 1.45 + pointer.vx * falloff * 0.09) * dtScale;
            p.vy += (ny * falloff * 1.1 + pointer.vy * falloff * 0.07) * dtScale;
            p.rot += p.rotSpeed * 2.5 * falloff * dtScale;
          }
        }

        // Gentle horizontal sway + velocity damping (dt-normalized for 60-120Hz)
        const sway = Math.sin(time * 0.0014 + p.swayPhase) * 0.32;
        p.x += (p.vx + sway) * dtScale;
        p.y += p.vy * dtScale;
        const damp = Math.pow(0.93, dtScale);
        p.vx *= damp;
        p.vy += (p.baseVy - p.vy) * Math.min(1, 0.04 * dtScale);
        p.rot += p.rotSpeed * dtScale;
        p.flutterPhase += p.flutterSpeed * dtScale;

        // Wrap around viewport edges
        if (p.y > h + 16) {
          p.y = -16;
          p.x = Math.random() * w;
          p.vx = 0;
          p.vy = p.baseVy;
        } else if (p.y < -24) {
          p.y = h + 12;
        }
        if (p.x < -16) p.x = w + 16;
        if (p.x > w + 16) p.x = -16;

        const flutterScaleY = 0.35 + 0.65 * Math.abs(Math.cos(p.flutterPhase));
        const cos = Math.cos(p.rot);
        const sin = Math.sin(p.rot);

        ctx.setTransform(cos, sin, -sin * flutterScaleY, cos * flutterScaleY, p.x, p.y);
        ctx.globalAlpha = p.alpha * visAlpha;
        ctx.fillStyle = p.color;

        if (p.shape === 'ribbon') {
          ctx.fillRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h);
        } else {
          ctx.beginPath();
          ctx.moveTo(0, -p.h * 0.55);
          ctx.lineTo(p.w * 0.5, 0);
          ctx.lineTo(0, p.h * 0.55);
          ctx.lineTo(-p.w * 0.5, 0);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;

      pointer.vx *= 0.7;
      pointer.vy *= 0.7;
    };

    const unsubFrame = subscribeFrame(draw);

    return () => {
      unsubFrame();
      document.removeEventListener('mouseleave', onPointerLeave);
      unsubPointerMove();
      window.removeEventListener('resize', resize);
      delete document.documentElement.dataset.quietZone;
    };
  }, [prefersReducedMotion]);

  if (prefersReducedMotion) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="birthday-particles"
      className="pointer-events-none fixed inset-0 z-[35] h-full w-full opacity-85"
    />
  );
}
