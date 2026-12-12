import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { motion } from 'motion/react';
import { RotateCcw, Sparkles, Volume2, VolumeX, Wind } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { BIRTHDAY_DATA } from '../../data/birthday';
import type { LookPalette } from '../../data/types';
import {
  playTaperExtinguishChime,
  playWishChord,
  unlockBirthdayAudio,
} from '../../services/birthdayAudio';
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
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [isInView, setIsInView] = useState(true);

  const sectionRef = useRef<HTMLElement | null>(null);
  const intervalRef = useRef<number | null>(null);
  const isPointerActiveRef = useRef(false);
  const swipeStartXRef = useRef<number | null>(null);
  const lastMoveXRef = useRef<number | null>(null);
  const hasFiredWishRef = useRef(false);
  const emberCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageBoxRef = useRef<HTMLDivElement | null>(null);
  const startEmberLoopRef = useRef<(() => void) | null>(null);
  const prevLitRef = useRef<boolean[]>(TAPERS.map(() => true));
  const particlesRef = useRef<
    Array<{
      kind: 'ember' | 'smoke';
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      decay: number;
      size: number;
    }>
  >([]);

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
        if (soundEnabled) {
          playWishChord();
        }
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
    soundEnabled,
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
    const vx = lastMoveXRef.current !== null ? event.clientX - lastMoveXRef.current : 0;
    lastMoveXRef.current = event.clientX;
    if (!prefersReducedMotion && rect.width > 0) {
      const normalized = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const velocityBias = clamp(vx * 0.04, -0.45, 0.45);
      setPointerOffset(clamp(normalized + velocityBias, -1, 1));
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
    lastMoveXRef.current = null;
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
    lastMoveXRef.current = null;
    hasFiredWishRef.current = false;
    prevLitRef.current = TAPERS.map(() => true);
    particlesRef.current = [];
    setIsHolding(false);
    setPointerOffset(0);
    setBreathProgress(0);
    setIsExtinguished(false);
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next) {
      unlockBirthdayAudio();
      playTaperExtinguishChime(2);
    }
  };

  const litStates = TAPERS.map(
    (taper) => !isExtinguished && breathProgress < taper.threshold,
  );
  const litCount = litStates.filter(Boolean).length;

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') {
      prevLitRef.current = litStates;
      return;
    }

    const stage = stageBoxRef.current;
    const width = stage?.clientWidth || 560;
    const height = stage?.clientHeight || 320;

    let spawned = false;
    litStates.forEach((isLit, idx) => {
      if (prevLitRef.current[idx] && !isLit) {
        spawned = true;
        if (soundEnabled) {
          playTaperExtinguishChime(idx);
        }
        const x = width * (0.24 + idx * 0.173);
        const y = Math.max(48, height - 180);
        for (let i = 0; i < 16; i += 1) {
          particlesRef.current.push({
            kind: 'ember',
            x,
            y,
            vx: (Math.random() - 0.5) * 2.2,
            vy: -1.3 - Math.random() * 2.3,
            life: 1,
            decay: 0.02 + Math.random() * 0.015,
            size: 1.5 + Math.random() * 2,
          });
        }
        for (let i = 0; i < 8; i += 1) {
          particlesRef.current.push({
            kind: 'smoke',
            x: x + (Math.random() - 0.5) * 6,
            y: y - 4,
            vx: (Math.random() - 0.5) * 0.55,
            vy: -0.65 - Math.random() * 0.85,
            life: 1,
            decay: 0.01 + Math.random() * 0.006,
            size: 5 + Math.random() * 7,
          });
        }
      }
    });

    if (spawned) {
      startEmberLoopRef.current?.();
    }

    prevLitRef.current = litStates;
  }, [litStates, prefersReducedMotion, soundEnabled]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === 'undefined') {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        setIsInView(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') {
      startEmberLoopRef.current = null;
      return;
    }
    const canvas = emberCanvasRef.current;
    if (!canvas) return;

    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext('2d');
    } catch {
      ctx = null;
    }
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, canvas.clientWidth);
      const h = Math.max(1, canvas.clientHeight);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    let rafId = 0;
    const renderParticles = (now: number) => {
      rafId = 0;
      if (!ctx) return;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      const list = particlesRef.current;
      for (let i = list.length - 1; i >= 0; i -= 1) {
        const p = list[i];
        p.x += p.vx + Math.sin(now * 0.005 + i) * 0.14;
        p.y += p.vy;
        p.life -= p.decay;
        if (p.life <= 0) {
          list.splice(i, 1);
          continue;
        }
        if (p.kind === 'ember') {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = `rgba(244, 185, 86, ${p.life.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.fillStyle = `rgba(220, 220, 226, ${(p.life * 0.22).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (1.7 - p.life), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (list.length > 0) {
        rafId = window.requestAnimationFrame(renderParticles);
      }
    };

    const startLoop = () => {
      if (!rafId && particlesRef.current.length > 0) {
        rafId = window.requestAnimationFrame(renderParticles);
      }
    };

    startEmberLoopRef.current = startLoop;
    startLoop();

    return () => {
      startEmberLoopRef.current = null;
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [prefersReducedMotion]);

  const flameTiltDeg = prefersReducedMotion ? 0 : pointerOffset * 14;
  const flameSkewDeg = prefersReducedMotion ? 0 : pointerOffset * -8;

  return (
    <section
      ref={sectionRef}
      id="candle-surprise"
      aria-label="Interactive Candle Surprise"
      style={{ contain: 'layout style' }}
      className="relative mx-auto max-w-[1440px] px-5 py-12 md:px-10 md:py-16 lg:px-14 text-[#ffffff] border-b border-[#4d4d4d]"
    >
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5 text-left space-y-6">
          <div>
            <p className="font-label text-xs font-normal uppercase tracking-[0.18em] text-[#c6c6c6]">
              {BIRTHDAY_DATA.wishEyebrow}
            </p>
            <h2 className="mt-3 font-display text-[clamp(36px,4.5vw,68px)] leading-[1.04] font-bold uppercase text-[#ffffff]">
              Make a Wish
            </h2>
            <p className="mt-3 font-serif text-[16px] leading-[1.88] text-[#c6c6c6]">
              Press and hold, swipe across the flames, or use the blow control below to
              extinguish all four tapers.
            </p>
          </div>

          {/* Universal Accessible Controls & Wish Reveal */}
          <div className="flex flex-col items-start gap-6">
            <div className="flex flex-wrap items-center gap-3">
              {!isExtinguished && (
                <button
                  type="button"
                  onClick={startAccessibleSweep}
                  onKeyDown={handleBlowButtonKeyDown}
                  aria-pressed={isHolding}
                  className="min-h-[44px] inline-flex items-center gap-2.5 rounded-[500px] bg-[#343755] hover:bg-accent px-[18px] py-[8px] font-label text-[14px] font-bold uppercase tracking-[0.1em] text-[#ffffff] transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <Wind className="h-4 w-4 text-[#ffffff]" aria-hidden="true" />
                  <span>Hold or Press to Blow Out Candles</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleToggleSound}
                aria-pressed={soundEnabled}
                aria-label={soundEnabled ? 'Mute birthday chime' : 'Enable birthday chime'}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-[500px] border border-[#4d4d4d] bg-black/50 px-4 py-2 font-label text-[11px] font-normal uppercase tracking-[0.14em] text-[#c6c6c6] hover:border-accent hover:text-[#ffffff] transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {soundEnabled ? (
                  <Volume2 className="h-3.5 w-3.5 text-accent-soft" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5 text-[#c6c6c6]" aria-hidden="true" />
                )}
                <span>{soundEnabled ? 'Chime: On' : 'Chime: Off'}</span>
              </button>
            </div>

            <div aria-live="polite" className="w-full">
              {isExtinguished && (
                <div
                  data-testid="wish-reveal"
                  className="rounded-[12px] border border-[#4d4d4d] bg-black/70 px-[28px] py-8 text-left"
                >
                  <div className="inline-flex items-center gap-2 font-label text-[11px] font-normal uppercase tracking-[0.18em] text-[#c6c6c6]">
                    <Sparkles className="h-3.5 w-3.5 text-[#c6c6c6]" aria-hidden="true" />
                    <span>{BIRTHDAY_DATA.editionBadge}</span>
                  </div>
                  <h3 className="mt-3 font-display text-2xl md:text-3xl font-bold uppercase text-[#ffffff]">
                    {BIRTHDAY_DATA.wishTitle}
                  </h3>
                  <p className="mt-3 max-w-xl font-serif text-[16px] leading-[1.88] text-[#c6c6c6]">
                    {BIRTHDAY_DATA.wishMessage}
                  </p>

                  <div className="mt-6 flex justify-start">
                    <Magnet>
                      <button
                        type="button"
                        onClick={handleRelight}
                        className="min-h-[44px] inline-flex items-center gap-2.5 rounded-[500px] bg-[#343755] hover:bg-accent px-[18px] py-[8px] font-label text-[14px] font-bold uppercase tracking-[0.1em] text-[#ffffff] transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      >
                        <RotateCcw className="h-3.5 w-3.5 text-[#ffffff]" aria-hidden="true" />
                        <span>{BIRTHDAY_DATA.relightLabel}</span>
                      </button>
                    </Magnet>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Dark Frosted Architectural Plinth */}
        <div className="lg:col-span-7">
          <div
            ref={stageBoxRef}
            data-testid="candle-stage"
            data-cursor="BLOW"
            onPointerDown={handleStagePointerDown}
            onPointerMove={handleStagePointerMove}
            onPointerUp={handleStagePointerRelease}
            onPointerCancel={handleStagePointerRelease}
            onPointerLeave={handleStagePointerLeave}
            className="relative touch-pan-y select-none overflow-hidden rounded-[12px] border border-[#4d4d4d] bg-black/70 px-6 sm:px-10 pt-14 pb-8 md:pt-16 md:pb-10"
          >
            {/* 01/07 Dusk Violet + Champagne Portal Ring Glow (Spike 002) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#343755]/45 transition-transform duration-700"
              style={{
                boxShadow: isExtinguished
                  ? '0 0 60px rgba(201,169,110,0.28), inset 0 0 40px rgba(52,55,85,0.4)'
                  : '0 0 36px rgba(52,55,85,0.25)',
                transform: `translate(-50%, -50%) scale(${isExtinguished ? 1.12 : 1})`,
              }}
            />

            {/* 60fps Canvas Ember & Smoke Overlay (Spike 001) */}
            {!prefersReducedMotion && (
              <canvas
                ref={emberCanvasRef}
                aria-hidden="true"
                data-testid="candle-ember-canvas"
                className="pointer-events-none absolute inset-0 z-20 h-full w-full"
              />
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-10 top-6 h-32 rounded-full opacity-25 blur-2xl transition-opacity duration-500"
              style={{
                background:
                  'radial-gradient(circle, rgba(243,229,171,0.55) 0%, rgba(201,169,110,0.12) 55%, transparent 75%)',
                opacity: isExtinguished ? 0 : 0.2 + (litCount / TAPERS.length) * 0.25,
              }}
            />

            <div className="relative z-10 flex items-end justify-center gap-8 sm:gap-12 md:gap-16">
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
                            prefersReducedMotion || !isInView
                              ? { opacity: 0.45, y: 0 }
                              : {
                                  opacity: [0.65, 0.35, 0],
                                  y: [0, -24, -46],
                                  x: [0, idx % 2 === 0 ? 4 : -4, idx % 2 === 0 ? -2 : 3],
                                }
                          }
                          transition={{
                            duration: prefersReducedMotion || !isInView ? 0 : 2.2,
                            repeat: prefersReducedMotion || !isInView ? 0 : Infinity,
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
                              prefersReducedMotion || !isInView
                                ? undefined
                                : {
                                    scaleY: [1, 1.06, 0.96, 1],
                                    scaleX: [1, 0.95, 1.04, 1],
                                  }
                            }
                            transition={{
                              duration: 1.4 + idx * 0.15,
                              repeat: prefersReducedMotion || !isInView ? 0 : Infinity,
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
              className="mx-auto mt-1 h-[1px] w-full max-w-xl bg-gradient-to-r from-transparent via-[rgba(243,229,171,0.45)] to-transparent"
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
        </div>
      </div>
    </section>
  );
}
