import { useEffect, useRef, type ReactNode } from 'react';
import { useReducedMotion } from 'motion/react';
import { useMode } from '../../context/ModeContext';
import { useTheme } from '../../context/ThemeContext';
import { scheduleFrame } from '../../services/frameHub';

interface Spark {
  x: number;
  y: number;
  angle: number;
  startTime: number;
  color: string;
  radius: number;
  size: number;
  durationMs: number;
  star?: boolean;
}

export interface ClickSparkProps {
  children: ReactNode;
  sparkColor?: string;
  sparkSize?: number;
  sparkRadius?: number;
  sparkCount?: number;
  duration?: number;
}

export function ClickSpark({
  children,
  sparkColor,
  sparkSize = 18,
  sparkRadius = 64,
  sparkCount = 12,
  duration = 620,
}: ClickSparkProps) {
  const { isBirthdayMode } = useMode();
  const { activeLook, accentOverride } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sparksRef = useRef<Spark[]>([]);
  const resolvedColor =
    sparkColor ?? accentOverride ?? activeLook?.palette.accentPrimary ?? '#E11D48';
  const secondaryColor = activeLook?.palette.accentSecondary ?? '#F3E5AB';
  const colorRef = useRef(resolvedColor);
  const secondaryColorRef = useRef(secondaryColor);
  const birthdayRef = useRef(isBirthdayMode);
  const prefersReducedMotion = Boolean(useReducedMotion());

  colorRef.current = resolvedColor;
  secondaryColorRef.current = secondaryColor;
  birthdayRef.current = isBirthdayMode;

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    let rafId = 0;

    const draw = (now: number) => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      sparksRef.current = sparksRef.current.filter((spark) => {
        const elapsed = now - spark.startTime;
        if (elapsed >= spark.durationMs) return false;

        const progress = elapsed / spark.durationMs;
        const eased = 1 - Math.pow(1 - progress, 3);
        const distance = eased * spark.radius;
        const lineLength = spark.size * (1 - eased);

        const x1 = spark.x + distance * Math.cos(spark.angle);
        const y1 = spark.y + distance * Math.sin(spark.angle);
        const x2 = spark.x + (distance + lineLength) * Math.cos(spark.angle);
        const y2 = spark.y + (distance + lineLength) * Math.sin(spark.angle);

        const alpha = Math.max(0, 1 - eased * 0.92);
        ctx.strokeStyle = spark.color;
        ctx.fillStyle = spark.color;
        ctx.lineCap = 'round';

        // Soft halo pass (replaces expensive per-particle ctx.shadowBlur)
        ctx.globalAlpha = alpha * 0.28;
        ctx.lineWidth = spark.star ? 7.2 : 6.2;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        // Crisp core spark pass
        ctx.globalAlpha = alpha;
        ctx.lineWidth = spark.star ? 2.8 : 2.6;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        if (spark.star) {
          const drawStar = (scale: number) => {
            const r = 5.2 * (1 - eased * 0.6) * scale;
            ctx.beginPath();
            ctx.moveTo(x2, y2 - r);
            ctx.lineTo(x2 + r * 0.35, y2 - r * 0.35);
            ctx.lineTo(x2 + r, y2);
            ctx.lineTo(x2 + r * 0.35, y2 + r * 0.35);
            ctx.lineTo(x2, y2 + r);
            ctx.lineTo(x2 - r * 0.35, y2 + r * 0.35);
            ctx.lineTo(x2 - r, y2);
            ctx.lineTo(x2 - r * 0.35, y2 - r * 0.35);
            ctx.closePath();
            ctx.fill();
          };
          ctx.globalAlpha = alpha * 0.26;
          drawStar(1.65);
          ctx.globalAlpha = alpha;
          drawStar(1);
        }

        return true;
      });

      ctx.globalAlpha = 1;
      if (sparksRef.current.length > 0 && !document.hidden) {
        cancelDraw = scheduleFrame(draw);
        rafId = 1;
      } else {
        cancelDraw = null;
        rafId = 0;
      }
    };

    let cancelDraw: (() => void) | null = null;
    const kickDraw = () => {
      if (!rafId && !cancelDraw) {
        rafId = 1;
        cancelDraw = scheduleFrame(draw);
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      const now = performance.now();
      const activeColor = colorRef.current;
      for (let i = 0; i < sparkCount; i += 1) {
        sparksRef.current.push({
          x: event.clientX,
          y: event.clientY,
          angle: (2 * Math.PI * i) / sparkCount,
          startTime: now,
          color: activeColor,
          radius: sparkRadius,
          size: sparkSize,
          durationMs: duration,
        });
      }
      kickDraw();
    };

    const handleDoubleClick = (event: MouseEvent) => {
      if (!birthdayRef.current) return;
      const now = performance.now();
      const palette = [
        '#F3E5AB',
        colorRef.current,
        '#FAF8F5',
        secondaryColorRef.current,
      ];
      const burstCount = 24;
      for (let i = 0; i < burstCount; i += 1) {
        sparksRef.current.push({
          x: event.clientX,
          y: event.clientY,
          angle: (2 * Math.PI * i) / burstCount,
          startTime: now,
          color: palette[i % palette.length],
          radius: sparkRadius * (i % 2 === 0 ? 2.1 : 1.35),
          size: sparkSize * 1.45,
          durationMs: duration * 1.45,
          star: i % 2 === 0,
        });
      }
      kickDraw();
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('dblclick', handleDoubleClick, { passive: true });
    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('dblclick', handleDoubleClick);
      cancelDraw?.();
      cancelDraw = null;
      rafId = 0;
    };
  }, [duration, prefersReducedMotion, sparkCount, sparkRadius, sparkSize]);

  return (
    <>
      {!prefersReducedMotion && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          data-testid="click-spark-canvas"
          className="pointer-events-none fixed inset-0 z-[70] h-full w-full"
        />
      )}
      {children}
    </>
  );
}
