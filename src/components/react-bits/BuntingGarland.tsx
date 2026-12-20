import { useId, type CSSProperties } from 'react';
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
  shape: 'pennant' | 'swallowtail';
  hideOnNarrow?: boolean;
}

// Compute exact y along the two catenary swags:
// Left half (0..50%):  M 0,4 Q 25,34 50,7
// Right half (50..100%): Q 75,34 100,4
function cordYAtPct(pct: number): number {
  const localT = pct <= 50 ? pct / 50 : (pct - 50) / 50;
  const y0 = pct <= 50 ? 4 : 7;
  const y1 = 34;
  const y2 = pct <= 50 ? 7 : 4;
  const inv = 1 - localT;
  return Math.round((inv * inv * y0 + 2 * inv * localT * y1 + localT * localT * y2) * 10) / 10;
}

const FLAG_COUNT = 27;
const FLAGS: ReadonlyArray<FlagSpec> = Array.from({ length: FLAG_COUNT }, (_, i) => {
  const leftPct = 1.8 + (i * 96.4) / (FLAG_COUNT - 1);
  return {
    leftPct: Math.round(leftPct * 10) / 10,
    topPx: cordYAtPct(leftPct),
    tiltDeg: 5.8 + ((i * 7) % 5) * 0.6, // 5.8deg..8.2deg lively breeze sway
    durationSec: 2.15 + ((i * 3) % 5) * 0.18, // 2.15s..2.87s
    delaySec: -((i * 0.37) % 2.8),
    colorSlot: (i % 4) as 0 | 1 | 2 | 3,
    shape: i % 2 === 0 ? 'pennant' : 'swallowtail',
    hideOnNarrow: i % 2 === 1,
  };
});

/**
 * Lush, GPU-composited bunting flag garland along the top edge of the Hero frame.
 * Adapts dynamically to the active HeroLook palette with lively staggered sway.
 */
export function BuntingGarland({ palette, visible = true }: BuntingGarlandProps) {
  const uid = useId().replace(/:/g, '');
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
      className={`pointer-events-none absolute inset-x-0 top-0 z-[15] h-24 overflow-hidden rounded-t-[18px] transition-opacity duration-1000 ease-out ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Draped golden-tinted garland cord */}
      <svg
        viewBox="0 0 1200 72"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-0 h-[72px] w-full"
      >
        <path
          d="M 0,4 Q 300,34 600,7 Q 900,34 1200,4"
          fill="none"
          stroke="rgba(243, 229, 171, 0.62)"
          strokeWidth="2"
        />
        <path
          d="M 0,5.5 Q 300,35.5 600,8.5 Q 900,35.5 1200,5.5"
          fill="none"
          stroke="rgba(0, 0, 0, 0.35)"
          strokeWidth="1.2"
        />
      </svg>

      {/* Packed, swaying theme-matched pennant & swallowtail flags */}
      {FLAGS.map((flag, idx) => {
        const fill = flagColors[flag.colorSlot];
        const isDarkSurface = flag.colorSlot === 3;
        const sheenId = `${uid}-sheen-${idx}`;
        const style = {
          left: `${flag.leftPct}%`,
          top: `${flag.topPx - 1}px`,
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
              viewBox="0 0 34 48"
              className="h-10 w-7 sm:h-12 sm:w-[34px]"
              style={{
                filter: `drop-shadow(0 5px 10px rgba(0,0,0,0.48)) drop-shadow(0 2px 8px ${palette.accentPrimary}33)`,
              }}
            >
              <defs>
                <linearGradient id={sheenId} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.34" />
                  <stop offset="48%" stopColor="#ffffff" stopOpacity="0.06" />
                  <stop offset="100%" stopColor="#000000" stopOpacity="0.22" />
                </linearGradient>
              </defs>

              {flag.shape === 'pennant' ? (
                <>
                  <polygon
                    points="2,2 32,2 17,45"
                    fill={fill}
                    fillOpacity={isDarkSurface ? 0.94 : 0.92}
                    stroke={isDarkSurface ? palette.accentSecondary : 'rgba(255,255,255,0.34)'}
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                    className="transition-colors duration-700"
                  />
                  <polygon
                    points="2,2 32,2 17,45"
                    fill={`url(#${sheenId})`}
                    pointerEvents="none"
                  />
                </>
              ) : (
                <>
                  <polygon
                    points="2,2 32,2 32,44 17,34 2,44"
                    fill={fill}
                    fillOpacity={isDarkSurface ? 0.94 : 0.92}
                    stroke={isDarkSurface ? palette.accentSecondary : 'rgba(255,255,255,0.34)'}
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                    className="transition-colors duration-700"
                  />
                  <polygon
                    points="2,2 32,2 32,44 17,34 2,44"
                    fill={`url(#${sheenId})`}
                    pointerEvents="none"
                  />
                </>
              )}

              {/* Stitched top cuff + cord bead */}
              <line
                x1="3.5"
                y1="5.5"
                x2="30.5"
                y2="5.5"
                stroke="rgba(255,255,255,0.38)"
                strokeWidth="1"
                strokeDasharray="2.5 2"
              />
              <circle cx="17" cy="2.2" r="2" fill="#F3E5AB" fillOpacity="0.85" />
            </svg>
          </div>
        );
      })}
    </div>
  );
}
