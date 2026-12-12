import { useEffect, useMemo, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

export interface VariableProximityProps {
  text: string;
  className?: string;
  radius?: number;
  maxScale?: number;
}

export function VariableProximity({
  text,
  className = '',
  radius = 110,
  maxScale = 1.18,
}: VariableProximityProps) {
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const letterRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const chars = useMemo(() => text.split(''), [text]);

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') {
      return;
    }

    const isFinePointer =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    if (!isFinePointer) {
      return;
    }

    let rafId = 0;
    let isInView = typeof IntersectionObserver === 'undefined';
    let cachedRect: DOMRect | null = null;
    let cachedCenters: Array<{ cx: number; cy: number }> = [];

    const measure = () => {
      const container = containerRef.current;
      if (!container) return;
      cachedRect = container.getBoundingClientRect();
      cachedCenters = letterRefs.current.map((letterEl) => {
        if (!letterEl) return { cx: 0, cy: 0 };
        const rect = letterEl.getBoundingClientRect();
        return {
          cx: rect.left + rect.width / 2,
          cy: rect.top + rect.height / 2,
        };
      });
    };

    const handleMove = (event: PointerEvent) => {
      if (!isInView || rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        if (!cachedRect) {
          measure();
        }
        if (!cachedRect) return;

        const outside =
          event.clientX < cachedRect.left - radius ||
          event.clientX > cachedRect.right + radius ||
          event.clientY < cachedRect.top - radius ||
          event.clientY > cachedRect.bottom + radius;

        for (let i = 0; i < letterRefs.current.length; i += 1) {
          const letterEl = letterRefs.current[i];
          if (!letterEl) continue;
          if (outside) {
            if (letterEl.style.transform !== 'scale(1)') {
              letterEl.style.transform = 'scale(1)';
            }
            continue;
          }
          const center = cachedCenters[i];
          if (!center) continue;
          const dist = Math.hypot(event.clientX - center.cx, event.clientY - center.cy);
          const nextScale =
            dist >= radius
              ? 1
              : Number((1 + (maxScale - 1) * (1 - dist / radius)).toFixed(3));
          const nextTransform = `scale(${nextScale})`;
          if (letterEl.style.transform !== nextTransform) {
            letterEl.style.transform = nextTransform;
          }
        }
      });
    };

    const invalidateCache = () => {
      cachedRect = null;
    };

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined' && containerRef.current) {
      observer = new IntersectionObserver(
        (entries) => {
          const visible = entries.some((entry) => entry.isIntersecting);
          isInView = visible;
          if (visible) {
            measure();
          }
        },
        { threshold: 0 },
      );
      observer.observe(containerRef.current);
    }

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('resize', invalidateCache, { passive: true });
    window.addEventListener('scroll', invalidateCache, { passive: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('resize', invalidateCache);
      window.removeEventListener('scroll', invalidateCache);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [maxScale, prefersReducedMotion, radius, text]);

  return (
    <span ref={containerRef} aria-label={text} className={className}>
      {chars.map((char, idx) => (
        <span
          key={`${idx}-${char}`}
          ref={(el) => {
            letterRefs.current[idx] = el;
          }}
          aria-hidden="true"
          style={{
            display: 'inline-block',
            transform: 'scale(1)',
            willChange: 'transform',
            backfaceVisibility: 'hidden',
            transformOrigin: 'bottom center',
          }}
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </span>
  );
}
