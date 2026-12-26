import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';

export interface CountUpProps {
  to: number;
  from?: number;
  durationMs?: number;
  prefix?: string;
  suffix?: string;
  padTo?: number;
  className?: string;
}

export function CountUp({
  to,
  from = 0,
  durationMs = 900,
  prefix = '',
  suffix = '',
  padTo = 0,
  className = '',
}: CountUpProps) {
  const { prefersReducedMotion } = useTheme();
  const ref = useRef<HTMLSpanElement | null>(null);
  const hasAnimatedRef = useRef(false);
  const [value, setValue] = useState(prefersReducedMotion ? to : from);

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') {
      setValue(to);
      return;
    }

    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setValue(to);
      return;
    }

    let rafId = 0;

    const startCount = () => {
      if (hasAnimatedRef.current) return;
      hasAnimatedRef.current = true;
      const startTime = performance.now();
      let lastCurrent = from;

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / Math.max(1, durationMs));
        const eased = 1 - Math.pow(1 - t, 3);
        const current = Math.round(from + (to - from) * eased);
        if (current !== lastCurrent) {
          lastCurrent = current;
          setValue(current);
        }
        if (t < 1) {
          rafId = window.requestAnimationFrame(tick);
        }
      };

      rafId = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          startCount();
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [durationMs, from, prefersReducedMotion, to]);

  const formatted =
    padTo > 0 ? String(value).padStart(padTo, '0') : String(value);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
