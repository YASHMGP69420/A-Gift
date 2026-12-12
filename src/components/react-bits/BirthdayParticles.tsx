import { useEffect, useRef } from 'react';
import { useTheme } from '../../context/ThemeContext';

interface StarSpec {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
  color: string;
}

const STAR_COLORS = ['#F3E5AB', '#FAF8F5', '#C9A96E', '#9396C9'] as const;

export function BirthdayParticles() {
  const { prefersReducedMotion } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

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
      const dpr = Math.min(window.devicePixelRatio || 1, 1);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const count = window.innerWidth < 768 ? 20 : 34;
    const stars: StarSpec[] = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 0.8 + Math.random() * 1.4,
      vx: (Math.random() - 0.5) * 0.14,
      vy: -0.08 - Math.random() * 0.16,
      alpha: 0.18 + Math.random() * 0.36,
      phase: Math.random() * Math.PI * 2,
      color: STAR_COLORS[idx % STAR_COLORS.length]!,
    }));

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

      for (const s of stars) {
        s.x += s.vx;
        s.y += s.vy;
        if (s.y < -4) s.y = h + 4;
        if (s.x < -4) s.x = w + 4;
        if (s.x > w + 4) s.x = -4;

        const twinkle = 0.6 + 0.4 * Math.sin(time * 0.0018 + s.phase);
        ctx.globalAlpha = s.alpha * twinkle;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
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
      className="pointer-events-none fixed inset-0 z-[5] h-full w-full opacity-75"
    />
  );
}
