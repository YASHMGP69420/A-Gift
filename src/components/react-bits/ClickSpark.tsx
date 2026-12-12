import { useEffect, useRef, type ReactNode } from 'react';
import { useReducedMotion } from 'motion/react';
import { useTheme } from '../../context/ThemeContext';

interface Spark {
  x: number;
  y: number;
  angle: number;
  startTime: number;
  color: string;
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
  sparkSize = 14,
  sparkRadius = 48,
  sparkCount = 10,
  duration = 480,
}: ClickSparkProps) {
  const { activeLook, accentOverride } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sparksRef = useRef<Spark[]>([]);
  const resolvedColor =
    sparkColor ?? accentOverride ?? activeLook?.palette.accentPrimary ?? '#E11D48';
  const colorRef = useRef(resolvedColor);
  const prefersReducedMotion = Boolean(useReducedMotion());

  colorRef.current = resolvedColor;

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
        if (elapsed >= duration) return false;

        const progress = elapsed / duration;
        const eased = 1 - Math.pow(1 - progress, 3);
        const distance = eased * sparkRadius;
        const lineLength = sparkSize * (1 - eased);

        const x1 = spark.x + distance * Math.cos(spark.angle);
        const y1 = spark.y + distance * Math.sin(spark.angle);
        const x2 = spark.x + (distance + lineLength) * Math.cos(spark.angle);
        const y2 = spark.y + (distance + lineLength) * Math.sin(spark.angle);

        ctx.strokeStyle = spark.color;
        ctx.globalAlpha = Math.max(0, 1 - eased);
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        return true;
      });

      ctx.globalAlpha = 1;
      if (sparksRef.current.length > 0) {
        rafId = window.requestAnimationFrame(draw);
      } else {
        rafId = 0;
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
        });
      }
      if (!rafId) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', handlePointerDown);
      if (rafId) window.cancelAnimationFrame(rafId);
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
