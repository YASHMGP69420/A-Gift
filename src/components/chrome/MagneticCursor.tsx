import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useTheme } from '../../context/ThemeContext';

const HOVER_FINE_QUERY = '(hover: hover) and (pointer: fine)';

function matchesHoverFine(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(HOVER_FINE_QUERY).matches;
}

export function MagneticCursor() {
  const { prefersReducedMotion } = useTheme();
  const [isHoverFine, setIsHoverFine] = useState<boolean>(matchesHoverFine);
  const [cursorLabel, setCursorLabel] = useState<string>('');

  const containerRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);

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
    if (!isEnabled || typeof document === 'undefined') {
      return;
    }

    const root = document.documentElement;
    root.classList.add('has-custom-cursor');

    const dotEl = dotRef.current;
    const ringEl = ringRef.current;
    const containerEl = containerRef.current;

    const dotXTo = dotEl
      ? gsap.quickTo(dotEl, 'x', { duration: 0.12, ease: 'power3.out' })
      : null;
    const dotYTo = dotEl
      ? gsap.quickTo(dotEl, 'y', { duration: 0.12, ease: 'power3.out' })
      : null;
    const ringXTo = ringEl
      ? gsap.quickTo(ringEl, 'x', { duration: 0.32, ease: 'power3.out' })
      : null;
    const ringYTo = ringEl
      ? gsap.quickTo(ringEl, 'y', { duration: 0.32, ease: 'power3.out' })
      : null;

    const handlePointerMove = (event: PointerEvent) => {
      if (containerEl && containerEl.style.opacity !== '1') {
        containerEl.style.opacity = '1';
      }
      dotXTo?.(event.clientX);
      dotYTo?.(event.clientY);
      ringXTo?.(event.clientX);
      ringYTo?.(event.clientY);
    };

    const handlePointerOver = (event: PointerEvent) => {
      const target = event.target as Element | null;
      const cursorTarget = target?.closest?.('[data-cursor]');
      const label = cursorTarget?.getAttribute('data-cursor') ?? '';
      setCursorLabel(label);
    };

    const handlePointerOut = (event: PointerEvent) => {
      const related = event.relatedTarget as Element | null;
      const nextTarget = related?.closest?.('[data-cursor]');
      const nextLabel = nextTarget?.getAttribute('data-cursor') ?? '';
      setCursorLabel(nextLabel);
    };

    const handleMouseLeave = () => {
      if (containerEl) {
        containerEl.style.opacity = '0';
      }
      setCursorLabel('');
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerover', handlePointerOver);
    document.addEventListener('pointerout', handlePointerOut);
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      root.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerover', handlePointerOver);
      document.removeEventListener('pointerout', handlePointerOut);
      document.removeEventListener('mouseleave', handleMouseLeave);
      setCursorLabel('');
    };
  }, [isEnabled]);

  if (!isEnabled) {
    return null;
  }

  const hasLabel = cursorLabel.length > 0;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      data-testid="magnetic-cursor"
      style={{ opacity: 0 }}
      className="pointer-events-none fixed top-0 left-0 z-50 transition-opacity duration-150"
    >
      <div
        ref={dotRef}
        data-testid="magnetic-cursor-dot"
        className="fixed top-0 left-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent-soft"
      />
      <div
        ref={ringRef}
        data-testid="magnetic-cursor-ring"
        className={`fixed top-0 left-0 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border transition-[width,height,padding,background-color,border-color] duration-200 ${
          hasLabel
            ? 'h-8 w-auto min-w-[64px] border-accent-soft/50 bg-glass/80 px-3 backdrop-blur-md'
            : 'h-9 w-9 border-accent-soft/60'
        }`}
      >
        {hasLabel ? (
          <span className="font-label text-[10px] font-semibold uppercase tracking-[0.18em] text-ink">
            {cursorLabel}
          </span>
        ) : null}
      </div>
    </div>
  );
}
