import { useEffect, useRef } from 'react';
import { useTheme } from '../../context/ThemeContext';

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
  shape: 'ribbon' | 'shard' | 'bokeh';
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

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave, { passive: true });

    const count = window.innerWidth < 768 ? 24 : 42;
    const palette = colorsRef.current;
    const pieces: ConfettiPiece[] = Array.from({ length: count }, (_, idx) => {
      const baseVy = 0.65 + Math.random() * 0.85;
      const shape: ConfettiPiece['shape'] =
        idx % 3 === 0 ? 'bokeh' : idx % 2 === 0 ? 'ribbon' : 'shard';
      const isRibbon = shape === 'ribbon';
      const isBokeh = shape === 'bokeh';
      return {
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        w: isBokeh ? 10 + Math.random() * 12 : isRibbon ? 7 + Math.random() * 5 : 5 + Math.random() * 4,
        h: isBokeh ? 10 + Math.random() * 12 : isRibbon ? 3 + Math.random() * 2.2 : 5 + Math.random() * 4,
        vx: 0,
        vy: isBokeh ? baseVy * 0.72 : baseVy,
        baseVy: isBokeh ? baseVy * 0.72 : baseVy,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: isBokeh ? 0 : (Math.random() - 0.5) * 0.06,
        flutterPhase: Math.random() * Math.PI * 2,
        flutterSpeed: 0.05 + Math.random() * 0.05,
        swayPhase: Math.random() * Math.PI * 2,
        alpha: isBokeh ? 0.16 + Math.random() * 0.16 : 0.34 + Math.random() * 0.38,
        color: palette[idx % palette.length]!,
        shape,
      };
    });

    let rafId = 0;
    let lastTime = 0;

    const draw = (time: number) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      if (lastTime !== 0 && time - lastTime < 32) {
        rafId = window.requestAnimationFrame(draw);
        return;
      }
      lastTime = time;
      if (!ctx) return;

      const w = window.innerWidth;
      const h = window.innerHeight;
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
            p.vx += nx * falloff * 1.45 + pointer.vx * falloff * 0.09;
            p.vy += ny * falloff * 1.1 + pointer.vy * falloff * 0.07;
            p.rot += p.rotSpeed * 2.5 * falloff;
          }
        }

        // Gentle horizontal sway + velocity damping
        const sway = Math.sin(time * 0.0014 + p.swayPhase) * 0.32;
        p.x += p.vx + sway;
        p.y += p.vy;
        p.vx *= 0.93;
        p.vy += (p.baseVy - p.vy) * 0.04;
        p.rot += p.rotSpeed;
        p.flutterPhase += p.flutterSpeed;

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

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, flutterScaleY);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;

        if (p.shape === 'bokeh') {
          ctx.scale(1, 1 / flutterScaleY);
          ctx.beginPath();
          ctx.arc(0, 0, p.w * 0.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = p.alpha * 0.45;
          ctx.beginPath();
          ctx.arc(0, 0, p.w * 0.85, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'ribbon') {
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
        ctx.restore();
      }

      pointer.vx *= 0.7;
      pointer.vy *= 0.7;
      rafId = window.requestAnimationFrame(draw);
    };

    const onVisibility = () => {
      if (!document.hidden && !rafId) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(draw);
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    rafId = window.requestAnimationFrame(draw);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
      document.removeEventListener('mouseleave', onPointerLeave);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', resize);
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
