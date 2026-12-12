import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { motion } from 'motion/react';
import { RotateCcw, Sparkles, Wind } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { BIRTHDAY_DATA } from '../../data/birthday';
import type { LookPalette } from '../../data/types';
import { fireEditorialConfetti } from '../../services/editorialConfetti';
import { Magnet } from '../react-bits/Magnet';

interface TaperConfig {
  id: string;
  height: number;
  threshold: number;
  label: string;
}

const TAPERS: readonly TaperConfig[] = [
  { id: 'taper-1', height: 120, threshold: 25, label: 'First architectural taper' },
  { id: 'taper-2', height: 148, threshold: 50, label: 'Second architectural taper' },
  { id: 'taper-3', height: 132, threshold: 75, label: 'Third architectural taper' },
  { id: 'taper-4', height: 112, threshold: 100, label: 'Fourth architectural taper' },
];

const DEFAULT_PALETTE: LookPalette = {
  surfaceTint: '#100C0D',
  surfaceGlass: 'rgba(27, 20, 22, 0.72)',
  accentPrimary: '#C9A96E',
  accentSecondary: '#8A5A44',
  accentFg: '#FAF8F5',
};

const TICK_MS = 50;
const HOLD_INCREMENT = 5; // +5 per 50ms => 1000ms full hold
const DECAY_DECREMENT = 4;
const SWEEP_INCREMENT = 10; // +10 per 50ms => 500ms accessible sweep
const SWIPE_COMPLETE_PX = 120;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function CandleSurprise() {
  const { activeLook, prefersReducedMotion } = useTheme();

  const [breathProgress, setBreathProgress] = useState(0);
  const [isExtinguished, setIsExtinguished] = useState(false);
  const [isHolding, setIsHolding] = useState(false);
  const [pointerOffset, setPointerOffset] = useState(0);

  const intervalRef = useRef<number | null>(null);
  const isPointerActiveRef = useRef(false);
  const swipeStartXRef = useRef<number | null>(null);
  const hasFiredWishRef = useRef(false);

  const clearBreathTimer = useCallback(() => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearBreathTimer();
    };
  }, [clearBreathTimer]);

  // Trigger wish reveal + celebration confetti once upon reaching 100%
  useEffect(() => {
    if (breathProgress >= 100 && !isExtinguished) {
      clearBreathTimer();
      isPointerActiveRef.current = false;
      swipeStartXRef.current = null;
      setIsHolding(false);
      setIsExtinguished(true);

      if (!hasFiredWishRef.current) {
        hasFiredWishRef.current = true;
        fireEditorialConfetti(
          activeLook?.palette ?? DEFAULT_PALETTE,
          prefersReducedMotion,
          'wish',
        );
      }
    }
  }, [
    breathProgress,
    isExtinguished,
    clearBreathTimer,
    activeLook,
    prefersReducedMotion,
  ]);

  const startHoldTimer = useCallback(() => {
    clearBreathTimer();
    intervalRef.current = window.setInterval(() => {
      setBreathProgress((prev) => clamp(prev + HOLD_INCREMENT, 0, 100));
    }, TICK_MS);
  }, [clearBreathTimer]);

  const startDecayTimer = useCallback(() => {
    clearBreathTimer();
    intervalRef.current = window.setInterval(() => {
      setBreathProgress((prev) => {
        const next = clamp(prev - DECAY_DECREMENT, 0, 100);
        if (next <= 0) {
          clearBreathTimer();
        }
        return next;
      });
    }, TICK_MS);
  }, [clearBreathTimer]);

  const startAccessibleSweep = useCallback(() => {
    if (isExtinguished) {
      return;
    }
    clearBreathTimer();
    setIsHolding(true);
    intervalRef.current = window.setInterval(() => {
      setBreathProgress((prev) => clamp(prev + SWEEP_INCREMENT, 0, 100));
    }, TICK_MS);
  }, [isExtinguished, clearBreathTimer]);

  const handleStagePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (isExtinguished) {
      return;
    }
    try {
      event.currentTarget.setPointerCapture?.(event.pointerId);
    } catch {
      // Ignore synthetic / jsdom pointerId capture errors
    }
    isPointerActiveRef.current = true;
    swipeStartXRef.current = event.clientX;
    setIsHolding(true);
    startHoldTimer();
  };

  const handleStagePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (!prefersReducedMotion && rect.width > 0) {
      const normalized = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      setPointerOffset(clamp(normalized, -1, 1));
    }

    if (
      !isExtinguished &&
      isPointerActiveRef.current &&
      swipeStartXRef.current !== null
    ) {
      const deltaX = Math.abs(event.clientX - swipeStartXRef.current);
      if (deltaX > 6) {
        const swipeProgress = clamp((deltaX / SWIPE_COMPLETE_PX) * 100, 0, 100);
        setBreathProgress((prev) => clamp(Math.max(prev, swipeProgress), 0, 100));
      }
    }
  };

  const handleStagePointerRelease = () => {
    if (!isPointerActiveRef.current) {
      return;
    }
    isPointerActiveRef.current = false;
    swipeStartXRef.current = null;
    setIsHolding(false);

    if (!isExtinguished) {
      startDecayTimer();
    }
  };

  const handleStagePointerLeave = () => {
    setPointerOffset(0);
    if (isPointerActiveRef.current) {
      handleStagePointerRelease();
    }
  };

  const handleBlowButtonKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      startAccessibleSweep();
    }
  };

  const handleRelight = () => {
    clearBreathTimer();
    isPointerActiveRef.current = false;
    swipeStartXRef.current = null;
    hasFiredWishRef.current = false;
    setIsHolding(false);
    setPointerOffset(0);
    setBreathProgress(0);
    setIsExtinguished(false);
  };

  const litCount = isExtinguished
    ? 0
    : TAPERS.filter((taper) => breathProgress < taper.threshold).length;

  const flameTiltDeg = prefersReducedMotion ? 0 : pointerOffset * 14;
  const flameSkewDeg = prefersReducedMotion ? 0 : pointerOffset * -8;

  return (
    <section
      id="candle-surprise"
      aria-label="Interactive Candle Surprise"
      className="relative mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-24 text-ink border-b border-[rgba(250,248,245,0.12)]"
    >
      <div className="mx-auto max-w-3xl text-center">
        <p className="font-label text-xs font-semibold uppercase tracking-[0.18em] text-accent-soft">
          {BIRTHDAY_DATA.wishEyebrow}
        </p>
        <h2 className="mt-3 font-display text-[clamp(34px,5vw,68px)] leading-[1.04] font-normal text-ink">
          Make a Wish
        </h2>
        <p className="mt-3 font-sans text-sm md:text-base text-ink/75">
          Press and hold, swipe across the flames, or use the blow control below to
          extinguish all four tapers.
        </p>
      </div>

      {/* Dark Frosted Architectural Plinth */}
      <div className="mx-auto mt-10 max-w-2xl">
        <div
          data-testid="candle-stage"
          data-cursor="BLOW"
          onPointerDown={handleStagePointerDown}
          onPointerMove={handleStagePointerMove}
          onPointerUp={handleStagePointerRelease}
          onPointerCancel={handleStagePointerRelease}
          onPointerLeave={handleStagePointerLeave}
          className="relative touch-pan-y select-none overflow-hidden border border-[rgba(250,248,245,0.14)] bg-glass/75 backdrop-blur-md px-6 pt-14 pb-8 md:px-10 md:pt-16 md:pb-10"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-6 h-32 rounded-full opacity-25 blur-2xl transition-opacity duration-500"
            style={{
              background:
                'radial-gradient(circle, rgba(243,229,171,0.55) 0%, rgba(201,169,110,0.12) 55%, transparent 75%)',
              opacity: isExtinguished ? 0 : 0.2 + (litCount / TAPERS.length) * 0.25,
            }}
          />

          <div className="relative z-10 flex items-end justify-center gap-6 sm:gap-10 md:gap-12">
            {TAPERS.map((taper, idx) => {
              const isLit = !isExtinguished && breathProgress < taper.threshold;
              const svgHeight = taper.height + 72;

              return (
                <div
                  key={taper.id}
                  data-testid={taper.id}
                  data-lit={isLit ? 'true' : 'false'}
                  aria-label={`${taper.label}: ${isLit ? 'lit' : 'extinguished'}`}
                  className="flex flex-col items-center"
                >
                  <svg
                    width="48"
                    height={svgHeight}
                    viewBox={`0 0 48 ${svgHeight}`}
                    className="overflow-visible"
                    role="img"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient
                        id={`wax-${taper.id}`}
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="0"
                      >
                        <stop offset="0%" stopColor="#E6DCCB" />
                        <stop offset="45%" stopColor="#FAF8F5" />
                        <stop offset="100%" stopColor="#C9B9A2" />
                      </linearGradient>
                      <radialGradient id={`flame-${taper.id}`} cx="50%" cy="62%" r="55%">
                        <stop offset="0%" stopColor="#FFFDF5" />
                        <stop offset="48%" stopColor="#F3E5AB" />
                        <stop offset="100%" stopColor="#C9A96E" stopOpacity="0" />
                      </radialGradient>
                    </defs>

                    {/* Rising smoke & ember wisp when extinguished */}
                    {!isLit && (
                      <motion.g
                        data-testid={`${taper.id}-smoke`}
                        initial={
                          prefersReducedMotion
                            ? { opacity: 0.45, y: 0 }
                            : { opacity: 0, y: 6 }
                        }
                        animate={
                          prefersReducedMotion
                            ? { opacity: 0.45, y: 0 }
                            : {
                                opacity: [0.65, 0.35, 0],
                                y: [0, -24, -46],
                                x: [0, idx % 2 === 0 ? 4 : -4, idx % 2 === 0 ? -2 : 3],
                              }
                        }
                        transition={{
                          duration: prefersReducedMotion ? 0 : 2.2,
                          repeat: prefersReducedMotion ? 0 : Infinity,
                          ease: 'easeOut',
                        }}
                      >
                        <path
                          d="M24 56 C20 44, 29 34, 23 20 C20 13, 25 8, 24 4"
                          fill="none"
                          stroke="rgba(250,248,245,0.45)"
                          strokeWidth="1.4"
                          strokeLinecap="round"
                        />
                        <circle cx="24" cy="54" r="1.6" fill="#F3E5AB" opacity="0.85" />
                      </motion.g>
                    )}

                    {/* Architectural flame */}
                    {isLit && (
                      <g
                        style={{
                          transformOrigin: '24px 56px',
                          transform: `rotate(${flameTiltDeg}deg) skewX(${flameSkewDeg}deg)`,
                          transition: prefersReducedMotion
                            ? 'none'
                            : 'transform 140ms ease-out',
                        }}
                      >
                        <motion.ellipse
                          cx="24"
                          cy="39"
                          rx="11"
                          ry="17"
                          fill={`url(#flame-${taper.id})`}
                          animate={
                            prefersReducedMotion
                              ? undefined
                              : {
                                  scaleY: [1, 1.06, 0.96, 1],
                                  scaleX: [1, 0.95, 1.04, 1],
                                }
                          }
                          transition={{
                            duration: 1.4 + idx * 0.15,
                            repeat: Infinity,
                            ease: 'easeInOut',
                          }}
                          style={{ transformOrigin: '24px 54px' }}
                        />
                        <path
                          d="M24 22 C28.5 31, 30 41, 24 53 C18 41, 19.5 31, 24 22 Z"
                          fill="#F3E5AB"
                        />
                        <path
                          d="M24 31 C26.2 36.5, 26.8 43.5, 24 51 C21.2 43.5, 21.8 36.5, 24 31 Z"
                          fill="#FFFDF8"
                        />
                      </g>
                    )}

                    {/* Wick */}
                    <line
                      x1="24"
                      y1="53"
                      x2="24"
                      y2="62"
                      stroke="#2B2224"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />

                    {/* Minimalist cylindrical wax taper */}
                    <rect
                      x="15"
                      y="62"
                      width="18"
                      height={taper.height}
                      rx="2"
                      fill={`url(#wax-${taper.id})`}
                    />

                    {/* Hairline metallic collar */}
                    <rect
                      x="13"
                      y={62 + taper.height - 6}
                      width="22"
                      height="6"
                      rx="1"
                      fill="rgba(201, 169, 110, 0.45)"
                      stroke="rgba(250, 248, 245, 0.24)"
                      strokeWidth="0.75"
                    />
                  </svg>
                </div>
              );
            })}
          </div>

          {/* Plinth horizon line */}
          <div
            aria-hidden="true"
            className="mx-auto mt-1 h-[1px] w-full max-w-md bg-gradient-to-r from-transparent via-[rgba(243,229,171,0.45)] to-transparent"
          />

          {/* Breath Progress Meter */}
          <div className="mt-6">
            <div className="flex items-center justify-between font-label text-[11px] uppercase tracking-[0.18em] text-ink/70">
              <span>{isExtinguished ? 'Wish Sealed' : 'Breath Meter'}</span>
              <span>{Math.round(breathProgress)}%</span>
            </div>
            <div
              role="progressbar"
              aria-label="Breath progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(breathProgress)}
              className="mt-2 h-1.5 w-full overflow-hidden bg-[rgba(250,248,245,0.12)]"
            >
              <div
                className="h-full bg-accent-soft transition-[width] duration-75"
                style={{ width: `${clamp(breathProgress, 0, 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Universal Accessible Controls & Wish Reveal */}
        <div className="mt-6 flex flex-col items-center gap-6">
          {!isExtinguished && (
            <button
              type="button"
              onClick={startAccessibleSweep}
              onKeyDown={handleBlowButtonKeyDown}
              aria-pressed={isHolding}
              className="min-h-[44px] inline-flex items-center gap-2.5 border border-[rgba(250,248,245,0.24)] bg-surface/80 px-6 py-3 font-label text-xs font-semibold uppercase tracking-[0.18em] text-ink transition-colors hover:border-accent-soft hover:text-accent-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft"
            >
              <Wind className="h-4 w-4 text-accent-soft" aria-hidden="true" />
              <span>Hold or Press to Blow Out Candles</span>
            </button>
          )}

          <div aria-live="polite" className="w-full">
            {isExtinguished && (
              <div
                data-testid="wish-reveal"
                className="border border-[rgba(243,229,171,0.28)] bg-glass/80 backdrop-blur-md p-6 md:p-8 text-center"
              >
                <div className="inline-flex items-center gap-2 font-label text-xs font-semibold uppercase tracking-[0.18em] text-accent-soft">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{BIRTHDAY_DATA.editionBadge}</span>
                </div>
                <h3 className="mt-3 font-display text-2xl md:text-3xl font-normal text-ink">
                  {BIRTHDAY_DATA.wishTitle}
                </h3>
                <p className="mx-auto mt-3 max-w-xl font-sans text-sm md:text-base leading-relaxed text-ink/90">
                  {BIRTHDAY_DATA.wishMessage}
                </p>

                <div className="mt-6 flex justify-center">
                  <Magnet>
                    <button
                      type="button"
                      onClick={handleRelight}
                      className="min-h-[44px] inline-flex items-center gap-2 border border-accent-soft/60 bg-accent-soft/10 px-6 py-3 font-label text-xs font-semibold uppercase tracking-[0.18em] text-accent-soft transition-colors hover:bg-accent-soft/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{BIRTHDAY_DATA.relightLabel}</span>
                    </button>
                  </Magnet>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
