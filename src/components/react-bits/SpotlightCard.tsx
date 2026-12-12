import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react';
import { useTheme } from '../../context/ThemeContext';

export interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  spotlightColor?: string;
}

export function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'color-mix(in srgb, var(--accent-primary) 18%, transparent)',
}: SpotlightCardProps) {
  const { prefersReducedMotion } = useTheme();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const spotRef = useRef<HTMLDivElement | null>(null);
  const rectRef = useRef<DOMRect | null>(null);

  const isHoverFine =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const isInteractive = isHoverFine && !prefersReducedMotion;

  useEffect(() => {
    if (!isInteractive) {
      if (spotRef.current) {
        spotRef.current.style.opacity = '0';
      }
      return;
    }
    const invalidate = () => {
      rectRef.current = null;
    };
    window.addEventListener('resize', invalidate, { passive: true });
    window.addEventListener('scroll', invalidate, { passive: true });
    return () => {
      window.removeEventListener('resize', invalidate);
      window.removeEventListener('scroll', invalidate);
    };
  }, [isInteractive]);

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (!isInteractive || !cardRef.current || !spotRef.current) return;
    const rect = rectRef.current ?? cardRef.current.getBoundingClientRect();
    rectRef.current = rect;
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    spotRef.current.style.background = `radial-gradient(420px circle at ${x}px ${y}px, ${spotlightColor}, transparent 65%)`;
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => {
        if (!isInteractive || !cardRef.current || !spotRef.current) return;
        rectRef.current = cardRef.current.getBoundingClientRect();
        spotRef.current.style.opacity = '1';
      }}
      onMouseLeave={() => {
        rectRef.current = null;
        if (spotRef.current) {
          spotRef.current.style.opacity = '0';
        }
      }}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        ref={spotRef}
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-300"
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
