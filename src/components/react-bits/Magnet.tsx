import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import gsap from 'gsap';
import { useTheme } from '../../context/ThemeContext';

const HOVER_FINE_QUERY = '(hover: hover) and (pointer: fine)';

function matchesHoverFine(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(HOVER_FINE_QUERY).matches;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export interface MagnetProps {
  children: ReactNode;
  maxPull?: number;
  className?: string;
}

export function Magnet({
  children,
  maxPull = 14,
  className = 'inline-flex',
}: MagnetProps) {
  const { prefersReducedMotion } = useTheme();
  const [isHoverFine, setIsHoverFine] = useState<boolean>(matchesHoverFine);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const xToRef = useRef<gsap.QuickToFunc | null>(null);
  const yToRef = useRef<gsap.QuickToFunc | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    const mql = window.matchMedia(HOVER_FINE_QUERY);
    setIsHoverFine(mql.matches);

    const handleChange = (event: MediaQueryListEvent) => {
      setIsHoverFine(event.matches);
    };

    mql.addEventListener?.('change', handleChange);
    return () => {
      mql.removeEventListener?.('change', handleChange);
    };
  }, []);

  const isEnabled = isHoverFine && !prefersReducedMotion;
  const rectRef = useRef<DOMRect | null>(null);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!isEnabled && el) {
      xToRef.current = null;
      yToRef.current = null;
      gsap.set(el, { x: 0, y: 0 });
    }
    if (!isEnabled || !el || typeof window === 'undefined') {
      rectRef.current = null;
      return;
    }
    xToRef.current = gsap.quickTo(el, 'x', {
      duration: 0.18,
      ease: 'power3.out',
    });
    yToRef.current = gsap.quickTo(el, 'y', {
      duration: 0.18,
      ease: 'power3.out',
    });
    const invalidate = () => {
      rectRef.current = null;
    };
    window.addEventListener('resize', invalidate, { passive: true });
    window.addEventListener('scroll', invalidate, { passive: true });
    return () => {
      window.removeEventListener('resize', invalidate);
      window.removeEventListener('scroll', invalidate);
    };
  }, [isEnabled]);

  const handlePointerEnter = () => {
    if (!isEnabled || !wrapperRef.current) return;
    wrapperRef.current.style.willChange = 'transform';
    rectRef.current = wrapperRef.current.getBoundingClientRect();
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!isEnabled || !wrapperRef.current) {
      return;
    }

    const el = wrapperRef.current;
    const rect = rectRef.current ?? el.getBoundingClientRect();
    rectRef.current = rect;
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const deltaX = event.clientX - centerX;
    const deltaY = event.clientY - centerY;

    const rawX = rect.width > 0 ? (deltaX / (rect.width / 2)) * maxPull : deltaX;
    const rawY = rect.height > 0 ? (deltaY / (rect.height / 2)) * maxPull : deltaY;

    const x = clamp(rawX, -maxPull, maxPull);
    const y = clamp(rawY, -maxPull, maxPull);

    xToRef.current?.(x);
    yToRef.current?.(y);
  };

  const handlePointerLeave = () => {
    rectRef.current = null;
    const el = wrapperRef.current;
    if (!isEnabled || !el) {
      return;
    }

    gsap.to(el, {
      x: 0,
      y: 0,
      duration: 0.42,
      ease: 'elastic.out(1, 0.42)',
      overwrite: 'auto',
      onComplete: () => {
        el.style.willChange = '';
      },
    });
  };

  return (
    <div
      ref={wrapperRef}
      data-magnet-active={isEnabled ? 'true' : 'false'}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={className.trim()}
    >
      {children}
    </div>
  );
}
