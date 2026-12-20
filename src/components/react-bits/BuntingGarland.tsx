import type { CSSProperties } from 'react';
import type { LookPalette } from '../../data/types';

export interface BuntingGarlandProps {
  palette: LookPalette;
  visible?: boolean;
}

interface FlagSpec {
  leftPct: number;
  topPx: number;
  tiltDeg: number;
  durationSec: number;
  delaySec: number;
  colorSlot: 0 | 1 | 2 | 3;
  hideOnNarrow?: boolean;
}

const FLAGS: ReadonlyArray<FlagSpec> = [
  { leftPct: 3.5, topPx: 5, tiltDeg: 3.2, durationSec: 3.4, delaySec: -0.2, colorSlot: 0 },
  { leftPct: 9.2, topPx: 9, tiltDeg: 4.1, durationSec: 3.9, delaySec: -1.1, colorSlot: 1, hideOnNarrow: true },
  { leftPct: 14.8, topPx: 12, tiltDeg: 3.6, durationSec: 3.2, delaySec: -0.7, colorSlot: 2 },
  { leftPct: 20.5, topPx: 14, tiltDeg: 4.4, durationSec: 4.1, delaySec: -1.9, colorSlot: 3, hideOnNarrow: true },
  { leftPct: 26.2, topPx: 14, tiltDeg: 3.5, durationSec: 3.6, delaySec: -0.5, colorSlot: 0 },
  { leftPct: 31.8, topPx: 12, tiltDeg: 4.0, durationSec: 3.8, delaySec: -2.4, colorSlot: 1, hideOnNarrow: true },
  { leftPct: 37.5, topPx: 9, tiltDeg: 3.3, durationSec: 3.3, delaySec: -1.4, colorSlot: 2 },
  { leftPct: 43.2, topPx: 6, tiltDeg: 3.9, durationSec: 4.0, delaySec: -0.9, colorSlot: 3, hideOnNarrow: true },
  { leftPct: 50.0, topPx: 5, tiltDeg: 3.4, durationSec: 3.5, delaySec: -2.1, colorSlot: 0 },
  { leftPct: 56.8, topPx: 6, tiltDeg: 4.2, durationSec: 3.7, delaySec: -0.4, colorSlot: 1, hideOnNarrow: true },
  { leftPct: 62.5, topPx: 9, tiltDeg: 3.5, durationSec: 3.2, delaySec: -1.7, colorSlot: 2 },
  { leftPct: 68.2, topPx: 12, tiltDeg: 4.0, durationSec: 4.2, delaySec: -2.6, colorSlot: 3, hideOnNarrow: true },
  { leftPct: 73.8, topPx: 14, tiltDeg: 3.4, durationSec: 3.5, delaySec: -0.8, colorSlot: 0 },
  { leftPct: 79.5, topPx: 14, tiltDeg: 4.3, durationSec: 3.8, delaySec: -1.5, colorSlot: 1, hideOnNarrow: true },
  { leftPct: 85.2, topPx: 12, tiltDeg: 3.6, durationSec: 3.3, delaySec: -2.2, colorSlot: 2 },
  { leftPct: 90.8, topPx: 9, tiltDeg: 3.9, durationSec: 4.0, delaySec: -0.6, colorSlot: 3, hideOnNarrow: true },
  { leftPct: 96.5, topPx: 5, tiltDeg: 3.2, durationSec: 3.6, delaySec: -1.3, colorSlot: 0 },
];

/**
 * Festive GPU-composited bunting flag garland along the top edge of the Hero frame.
 * Adapts dynamically to the active HeroLook palette and sways gently via CSS transforms.
 */
export function BuntingGarland({ palette, visible = true }: BuntingGarlandProps) {
  const flagColors = [
    palette.accentPrimary,
    palette.accentSecondary,
    '#F3E5AB',
    palette.surfaceGlass,
  ] as const;

  return (
    <div
      aria-hidden="true"
      data-testid="bunting-garland"
      className={`pointer-events-none absolute inset-x-0 top-0 z-[15] h-14 overflow-hidden rounded-t-[18px] transition-opacity duration-1000 ease-out ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Draped garland cord */}
      <svg
        viewBox="0 0 1200 44"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-0 h-11 w-full"
      >
        <path
          d="M 0,4 Q 300,24 600,6 Q 900,24 1200,4"
          fill="none"
          stroke="rgba(243, 229, 171, 0.48)"
          strokeWidth="1.5"
        />
      </svg>

      {/* Swaying theme-matched pennant flags */}
      {FLAGS.map((flag, idx) => {
        const fill = flagColors[flag.colorSlot];
        const isDarkSurface = flag.colorSlot === 3;
        const style = {
          left: `${flag.leftPct}%`,
          top: `${flag.topPx}px`,
          '--bunting-tilt': `${flag.tiltDeg}deg`,
          animationDuration: `${flag.durationSec}s`,
          animationDelay: `${flag.delaySec}s`,
        } as CSSProperties;

        return (
          <div
            key={idx}
            style={style}
            className={`bunting-flag absolute ${
              flag.hideOnNarrow ? 'hidden sm:block' : 'block'
            }`}
          >
            <svg
              width="20"
              height="26"
              viewBox="0 0 20 26"
              className="drop-shadow-[0_3px_8px_rgba(0,0,0,0.45)]"
            >
              <polygon
                points="1,0 19,0 10,25"
                fill={fill}
                fillOpacity={isDarkSurface ? 0.92 : 0.88}
                stroke={isDarkSurface ? palette.accentSecondary : 'rgba(255,255,255,0.28)'}
                strokeWidth="1"
                className="transition-colors duration-700"
              />
            </svg>
          </div>
        );
      })}
    </div>
  );
}
