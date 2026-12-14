import { useTheme } from '../../context/ThemeContext';
import { ShapeGrid } from '../react-bits/ShapeGrid';

export function ShapeGridBackground() {
  const { activeLook, accentOverride, prefersReducedMotion } = useTheme();
  const hoverAccent =
    accentOverride ?? activeLook?.palette.accentPrimary ?? '#E11D48';

  return (
    <div
      aria-hidden="true"
      data-testid="shape-grid-background"
      className="fixed inset-0 z-0 pointer-events-none bg-black"
    >
      <div
        className="h-full w-full"
        style={{
          filter: 'blur(2px)',
          transform: 'translateZ(0)',
        }}
      >
        <ShapeGrid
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
          opacity={0.78}
        />
      </div>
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
