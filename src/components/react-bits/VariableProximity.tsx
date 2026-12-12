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

    const handleMove = (event: PointerEvent) => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const container = containerRef.current;
        if (!container) return;
        const containerRect = container.getBoundingClientRect();
        const outside =
          event.clientX < containerRect.left - radius ||
          event.clientX > containerRect.right + radius ||
          event.clientY < containerRect.top - radius ||
          event.clientY > containerRect.bottom + radius;

        for (let i = 0; i < letterRefs.current.length; i += 1) {
          const letterEl = letterRefs.current[i];
          if (!letterEl) continue;
          if (outside) {
            if (letterEl.style.transform !== 'scale(1)') {
              letterEl.style.transform = 'scale(1)';
            }
            continue;
          }
          const rect = letterEl.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const dist = Math.hypot(event.clientX - cx, event.clientY - cy);
          const nextScale =
            dist >= radius
              ? 1
              : Number((1 + (maxScale - 1) * (1 - dist / radius)).toFixed(3));
          letterEl.style.transform = `scale(${nextScale})`;
        }
      });
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handleMove);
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
            transition: 'transform 160ms ease-out',
            transformOrigin: 'bottom center',
          }}
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </span>
  );
}
