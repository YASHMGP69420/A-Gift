import { useEffect, useId, useRef, type CSSProperties } from 'react';
import { useReducedMotion } from 'motion/react';
import type { LookPalette } from '../../data/types';
import { scheduleFrame, subscribePointerMove } from '../../services/frameHub';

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
    tiltDeg: 5.8 + ((i * 7) % 5) * 0.6,
    durationSec: 2.15 + ((i * 3) % 5) * 0.18,
    delaySec: -((i * 0.37) % 2.8),
    colorSlot: (i % 4) as 0 | 1 | 2 | 3,
    shape: i % 2 === 0 ? 'pennant' : 'swallowtail',
    hideOnNarrow: i % 2 === 1,
  };
});

const INTERACT_RADIUS_X = 145;
const INTERACT_RADIUS_Y = 145;

/**
 * Lush, GPU-composited bunting flag garland along the top edge of the Hero frame.
 * Adapts dynamically to the active HeroLook palette, sways gently in a breeze,
 * and brushes away with a springy swing-back when the cursor sweeps near.
 */
export function BuntingGarland({ palette, visible = true }: BuntingGarlandProps) {
  const uid = useId().replace(/:/g, '');
  const prefersReducedMotion = Boolean(useReducedMotion());
  const containerRef = useRef<HTMLDivElement | null>(null);
  const innerRefs = useRef<Array<HTMLSpanElement | null>>([]);

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') {
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    const angles = new Float32Array(FLAG_COUNT);
    const velocities = new Float32Array(FLAG_COUNT);
    const pointer = {
      x: -9999,
      y: -9999,
      vx: 0,
      active: false,
    };

    let rafId = 0;

    const step = () => {
      rafId = 0;
      const rect = container.getBoundingClientRect();
      const width = rect.width;
      const nearGarland =
        pointer.active &&
        width > 0 &&
        pointer.y >= rect.top - 48 &&
        pointer.y <= rect.bottom + INTERACT_RADIUS_Y;

      let moving = false;

      for (let i = 0; i < FLAG_COUNT; i += 1) {
        const el = innerRefs.current[i];
        if (!el) continue;

        const spec = FLAGS[i]!;
        let targetAngle = 0;

        if (nearGarland) {
          const flagX = rect.left + (spec.leftPct / 100) * width;
          const flagY = rect.top + spec.topPx + 22;
          const dx = flagX - pointer.x;
          const dy = flagY - pointer.y;
          const absDx = Math.abs(dx);
          const absDy = Math.abs(dy);

          if (absDx < INTERACT_RADIUS_X && absDy < INTERACT_RADIUS_Y) {
            const falloffX = 1 - absDx / INTERACT_RADIUS_X;
            const falloffY = 1 - absDy / INTERACT_RADIUS_Y;
            const falloff = falloffX * falloffY;
            const dir = dx === 0 ? (pointer.vx >= 0 ? 1 : -1) : Math.sign(dx);
            const raw = dir * falloff * 24 + pointer.vx * falloff * 0.65;
            targetAngle = Math.max(-34, Math.min(34, raw));
          }
        }

        // Under-damped spring for lively pendulum swing-back
        const force = (targetAngle - angles[i]!) * 0.14;
        velocities[i] = (velocities[i]! + force) * 0.82;
        angles[i] = angles[i]! + velocities[i]!;

        const angle = angles[i]!;
        const vel = velocities[i]!;

        if (Math.abs(angle) > 0.04 || Math.abs(vel) > 0.04) {
          moving = true;
          el.style.transform = `rotate(${angle.toFixed(2)}deg) translate3d(${(angle * 0.18).toFixed(2)}px, ${(-Math.abs(angle) * 0.06).toFixed(2)}px, 0)`;
        } else if (angle !== 0 || vel !== 0) {
          angles[i] = 0;
          velocities[i] = 0;
          el.style.transform = '';
        }
      }

      pointer.vx *= 0.72;
      if (moving || (nearGarland && Math.abs(pointer.vx) > 0.15)) {
        cancelStep = scheduleFrame(() => {
          cancelStep = null;
          step();
        });
      }
    };

    let cancelStep: (() => void) | null = null;
    const scheduleStep = () => {
      if (!cancelStep && !rafId) {
        cancelStep = scheduleFrame(() => {
          cancelStep = null;
          step();
        });
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pointer.vx = pointer.active
        ? Math.max(-28, Math.min(28, e.clientX - pointer.x))
        : 0;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      scheduleStep();
    };

    const onPointerLeave = () => {
      pointer.active = false;
      pointer.vx = 0;
      scheduleStep();
    };

    const unsubPointerMove = subscribePointerMove(onPointerMove);
    document.addEventListener('mouseleave', onPointerLeave, { passive: true });

    return () => {
      cancelStep?.();
      cancelStep = null;
      if (rafId) window.cancelAnimationFrame(rafId);
      unsubPointerMove();
      document.removeEventListener('mouseleave', onPointerLeave);
      for (const el of innerRefs.current) {
        if (el) el.style.transform = '';
      }
    };
  }, [prefersReducedMotion]);

  const flagColors = [
    palette.accentPrimary,
    '#FAF8F5',
    palette.accentSecondary,
    '#F3E5AB',
  ] as const;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      data-testid="bunting-garland"
      className={`pointer-events-none absolute inset-x-0 top-0 z-[15] h-28 overflow-hidden rounded-t-[18px] transition-opacity duration-1000 ease-out ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Draped braided champagne garland cord */}
      <svg
        viewBox="0 0 1200 72"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-0 h-[72px] w-full transition-[clip-path] duration-900 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          clipPath: visible || prefersReducedMotion ? 'inset(0 0% 0 0)' : 'inset(0 100% 0 0)',
        }}
      >
        <path
          d="M 0,5.5 Q 300,35.5 600,8.5 Q 900,35.5 1200,5.5"
          fill="none"
          stroke="rgba(0, 0, 0, 0.36)"
          strokeWidth="2.4"
        />
        <path
          d="M 0,4 Q 300,34 600,7 Q 900,34 1200,4"
          fill="none"
          stroke="rgba(243, 229, 171, 0.68)"
          strokeWidth="1.8"
        />
        <path
          d="M 0,4 Q 300,34 600,7 Q 900,34 1200,4"
          fill="none"
          stroke="rgba(255, 255, 255, 0.45)"
          strokeWidth="1"
          strokeDasharray="4 4"
        />
      </svg>

      {/* Packed, swaying editorial fabric flags */}
      {FLAGS.map((flag, idx) => {
        const fill = flagColors[flag.colorSlot];
        const isLightFabric = flag.colorSlot === 1 || flag.colorSlot === 3;
        const sheenId = `${uid}-sheen-${idx}`;
        const style = {
          left: `${flag.leftPct}%`,
          top: `${flag.topPx - 2}px`,
          '--bunting-tilt': `${flag.tiltDeg}deg`,
          animationDuration: `${flag.durationSec}s`,
          animationDelay: `${flag.delaySec}s`,
        } as CSSProperties;

        const isPennant = flag.shape === 'pennant';
        const outerPath = isPennant
          ? 'M 3,5 L 33,5 L 19.2,49 Q 18,52 16.8,49 Z'
          : 'M 3,5 L 33,5 L 33,43 Q 33,45 31,44 L 18,35 L 5,44 Q 3,45 3,43 Z';
        const innerTrimPath = isPennant
          ? 'M 6.5,8.5 L 29.5,8.5 L 18,44 Z'
          : 'M 6.5,8.5 L 29.5,8.5 L 29.5,39.5 L 18,31.5 L 6.5,39.5 Z';

        return (
          <div
            key={idx}
            style={style}
            className={`bunting-flag absolute ${
              flag.hideOnNarrow ? 'hidden sm:block' : 'block'
            }`}
          >
            <span
              ref={(el) => {
                innerRefs.current[idx] = el;
              }}
              className="block origin-top will-change-transform"
            >
              <span
                className={`block origin-top ${
                  visible ? (prefersReducedMotion ? 'opacity-100' : 'bunting-drop') : 'opacity-0'
                }`}
                style={
                  visible && !prefersReducedMotion
                    ? { animationDelay: `${idx * 34}ms` }
                    : undefined
                }
              >
                <svg
                  viewBox="0 0 36 54"
                  className="h-9 w-[26px] sm:h-[42px] sm:w-[30px]"
                  style={{
                    filter: `drop-shadow(0 6px 12px rgba(0,0,0,0.42)) drop-shadow(0 2px 8px ${palette.accentPrimary}29)`,
                  }}
                >
                <defs>
                  <linearGradient id={sheenId} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.32" />
                    <stop offset="45%" stopColor="#ffffff" stopOpacity="0.04" />
                    <stop offset="100%" stopColor="#000000" stopOpacity="0.18" />
                  </linearGradient>
                </defs>

                {/* Fabric pennant/swallowtail body */}
                <path
                  d={outerPath}
                  fill={fill}
                  fillOpacity={0.94}
                  stroke={isLightFabric ? 'rgba(201,169,110,0.55)' : 'rgba(255,255,255,0.34)'}
                  strokeWidth="1"
                  className="transition-colors duration-700"
                />
                <path d={outerPath} fill={`url(#${sheenId})`} pointerEvents="none" />

                {/* Delicate inset border trim */}
                <path
                  d={innerTrimPath}
                  fill="none"
                  stroke={isLightFabric ? 'rgba(201,169,110,0.45)' : 'rgba(255,255,255,0.28)'}
                  strokeWidth="0.8"
                  strokeDasharray={isPennant ? undefined : '2 2'}
                />

                {/* Micro 4-point sparkle motif on alternating flags */}
                {idx % 2 === 0 && (
                  <path
                    d="M 18,16 L 19.3,19.7 L 23,21 L 19.3,22.3 L 18,26 L 16.7,22.3 L 13,21 L 16.7,19.7 Z"
                    fill={isLightFabric ? palette.accentPrimary : '#FAF8F5'}
                    fillOpacity={0.82}
                    className="transition-colors duration-700"
                  />
                )}

                {/* Folded top fabric sleeve wrapping around the cord */}
                <rect
                  x="2.5"
                  y="2.5"
                  width="31"
                  height="5"
                  rx="2.2"
                  fill={fill}
                  stroke={isLightFabric ? 'rgba(201,169,110,0.65)' : 'rgba(255,255,255,0.42)'}
                  strokeWidth="0.9"
                  className="transition-colors duration-700"
                />
                <line
                  x1="4.5"
                  y1="4.2"
                  x2="31.5"
                  y2="4.2"
                  stroke="rgba(255,255,255,0.42)"
                  strokeWidth="0.8"
                />
                <circle cx="18" cy="2.6" r="1.8" fill="#F3E5AB" fillOpacity="0.92" />
              </svg>
              </span>
            </span>
          </div>
        );
      })}
    </div>
  );
}
