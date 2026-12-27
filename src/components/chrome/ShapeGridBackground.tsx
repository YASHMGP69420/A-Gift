import { useEffect, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { ShapeGrid } from '../react-bits/ShapeGrid';
import { isOff } from '../../services/debugSwitches';

export function ShapeGridBackground() {
  const { activeLook, accentOverride, prefersReducedMotion } = useTheme();
  const hoverAccent =
    accentOverride ?? activeLook?.palette.accentPrimary ?? '#E11D48';
  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(max-width: 767px)').matches
      : false,
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (event: MediaQueryListEvent) => setIsMobileViewport(event.matches);
    setIsMobileViewport(mq.matches);
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, []);

  return (
    <div
      aria-hidden="true"
      data-testid="shape-grid-background"
      className="fixed inset-0 z-0 pointer-events-none bg-black"
    >
      {!isOff('grid') && <ShapeGrid
        shape="square"
        direction="diagonal"
        cellSize={44}
        lineWidth={1}
        speed={0.4}
        lineColor="#24222c"
        hoverColor={hoverAccent}
        hoverFillColor={hoverAccent}
        fillOpacity={0.15}
        radius={1.5}
        trail={0.6}
        glow={0.35}
        twinkle={prefersReducedMotion ? 0 : 0.25}
        fade={1}
        clickCascade={!prefersReducedMotion}
        intro={!prefersReducedMotion}
        paused={prefersReducedMotion}
        dpr={isMobileViewport ? 0.75 : 1}
        opacity={0.9}
      />}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, transparent 32%, rgba(0, 0, 0, 0.65) 78%, #000000 100%)',
        }}
      />
    </div>
  );
}
