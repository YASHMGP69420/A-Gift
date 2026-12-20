import { useEffect, useId, useRef, type CSSProperties } from 'react';
import { useReducedMotion } from 'motion/react';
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
        rafId = window.requestAnimationFrame(step);
      }
    };

    const scheduleStep = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(step);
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

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
      for (const el of innerRefs.current) {
        if (el) el.style.transform = '';
      }
    };
  }, [prefersReducedMotion]);

  const flagColors = [
    palette.accentPrimary,
    '#E8DFD1',
    palette.accentSecondary,
    '#F3E5AB',
  ] as const;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      data-testid="bunting-garland"
      className={`pointer-events-none absolute inset-x-0 top-0 z-[15] h-24 overflow-hidden rounded-t-[18px] transition-opacity duration-1000 ease-out ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Soft top-edge atmospheric vignette so the garland sits inside the photo lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/40 via-black/15 to-transparent"
      />

      {/* Fine draped twine cord */}
      <svg
        viewBox="0 0 1200 72"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-0 h-[72px] w-full"
      >
        <path
          d="M 0,5 Q 300,35 600,8 Q 900,35 1200,5"
          fill="none"
          stroke="rgba(0, 0, 0, 0.42)"
          strokeWidth="1.6"
        />
        <path
          d="M 0,4 Q 300,34 600,7 Q 900,34 1200,4"
          fill="none"
          stroke="rgba(243, 229, 171, 0.36)"
          strokeWidth="1"
        />
      </svg>

      {/* Sheer organza/silk pennants with soft fabric fold shading and zero outlines */}
      {FLAGS.map((flag, idx) => {
        const fill = flagColors[flag.colorSlot];
        const foldId = `${uid}-fold-${idx}`;
        const fadeId = `${uid}-fade-${idx}`;
        const style = {
          left: `${flag.leftPct}%`,
          top: `${flag.topPx - 1}px`,
          '--bunting-tilt': `${flag.tiltDeg}deg`,
          animationDuration: `${flag.durationSec}s`,
          animationDelay: `${flag.delaySec}s`,
        } as CSSProperties;

        const isPennant = flag.shape === 'pennant';
        const silkPath = isPennant
          ? 'M 2,3 L 26,3 L 15,40 Q 14,42 13,40 Z'
          : 'M 2,3 L 26,3 L 26,35 Q 26,37 24.5,36 L 14,29 L 3.5,36 Q 2,37 2,35 Z';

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
              <svg
                viewBox="0 0 28 44"
                className="h-9 w-[22px] sm:h-11 sm:w-[26px]"
                style={{
                  filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.32))',
                }}
              >
                <defs>
                  {/* Vertical sheer fade: denser at twine gather, airier toward tip */}
                  <linearGradient id={fadeId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={fill} stopOpacity="0.72" />
                    <stop offset="55%" stopColor={fill} stopOpacity="0.52" />
                    <stop offset="100%" stopColor={fill} stopOpacity="0.28" />
                  </linearGradient>
                  {/* Soft fabric fold & top-light shading */}
                  <linearGradient id={foldId} x1="0" y1="0" x2="1" y2="0.25">
                    <stop offset="0%" stopColor="#000000" stopOpacity="0.16" />
                    <stop offset="38%" stopColor="#ffffff" stopOpacity="0.18" />
                    <stop offset="62%" stopColor="#000000" stopOpacity="0.08" />
                    <stop offset="100%" stopColor="#000000" stopOpacity="0.2" />
                  </linearGradient>
                </defs>

                {/* Sheer silk body (zero hard outline) */}
                <path
                  d={silkPath}
                  fill={`url(#${fadeId})`}
                  className="transition-colors duration-700"
                />
                <path d={silkPath} fill={`url(#${foldId})`} pointerEvents="none" />

                {/* Subtle top gather shadow where fabric pinches on the twine */}
                <path
                  d="M 2.5,3.2 Q 14,5.2 25.5,3.2"
                  fill="none"
                  stroke="rgba(0,0,0,0.28)"
                  strokeWidth="1.2"
                />
              </svg>
            </span>
          </div>
        );
      })}
    </div>
  );
}
