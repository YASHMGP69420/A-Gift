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
  maxPull = 10,
  className = 'inline-flex',
}: MagnetProps) {
  const { prefersReducedMotion } = useTheme();
  const [isHoverFine, setIsHoverFine] = useState<boolean>(matchesHoverFine);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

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

  useEffect(() => {
    if (!isEnabled && wrapperRef.current) {
      gsap.set(wrapperRef.current, { x: 0, y: 0 });
    }
  }, [isEnabled]);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!isEnabled || !wrapperRef.current) {
      return;
    }

    const el = wrapperRef.current;
    const rect = el.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const deltaX = event.clientX - centerX;
    const deltaY = event.clientY - centerY;

    const rawX = rect.width > 0 ? (deltaX / (rect.width / 2)) * maxPull : deltaX;
    const rawY = rect.height > 0 ? (deltaY / (rect.height / 2)) * maxPull : deltaY;

    const x = clamp(rawX, -maxPull, maxPull);
    const y = clamp(rawY, -maxPull, maxPull);

    gsap.to(el, {
      x,
      y,
      duration: 0.25,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  const handlePointerLeave = () => {
    if (!isEnabled || !wrapperRef.current) {
      return;
    }

    gsap.to(wrapperRef.current, {
      x: 0,
      y: 0,
      duration: 0.45,
      ease: 'elastic.out(1, 0.4)',
      overwrite: 'auto',
    });
  };

  return (
    <div
      ref={wrapperRef}
      data-magnet-active={isEnabled ? 'true' : 'false'}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`will-change-transform ${className}`.trim()}
    >
      {children}
    </div>
  );
}
