import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import { CursorFlower } from './CursorFlower';
import { SipraPortalShader } from './SipraPortalShader';

export interface SipraUnlockOverlayProps {
  /** Active only when in Regular Mode */
  active: boolean;
  /** Called right when Birthday Mode should mount seamlessly underneath the veil */
  onUnlock: () => void;
  /** Optional accent hex for the warm center glow */
  accentColor?: string;
}

const SECRET = 'sipra';
const IDLE_RESET_MS = 3200;
const HOLD_BEFORE_REVEAL_MS = 750;
const REVEAL_DURATION_MS = 1850;
const DISMISS_DURATION_MS = 620;

const SPARKLES: ReadonlyArray<{
  x: string;
  y: string;
  size: number;
  delay: number;
  dur: number;
}> = [
  { x: '16%', y: '24%', size: 8, delay: 0, dur: 2.8 },
  { x: '84%', y: '20%', size: 10, delay: 0.4, dur: 3.1 },
  { x: '22%', y: '74%', size: 7, delay: 0.8, dur: 2.6 },
  { x: '80%', y: '72%', size: 9, delay: 0.2, dur: 3.3 },
  { x: '50%', y: '16%', size: 6, delay: 0.6, dur: 2.5 },
  { x: '12%', y: '50%', size: 7, delay: 1.0, dur: 2.9 },
  { x: '88%', y: '48%', size: 8, delay: 0.5, dur: 2.7 },
  { x: '34%', y: '82%', size: 6, delay: 0.3, dur: 3.0 },
  { x: '66%', y: '20%', size: 7, delay: 0.9, dur: 2.8 },
  { x: '62%', y: '78%', size: 6, delay: 0.15, dur: 2.7 },
];

const FLOATING_BLOSSOMS: ReadonlyArray<{
  x: string;
  y: string;
  size: number;
  look: number;
  tint: 'accent' | 'gold';
  rot: number;
  delay: number;
  opacity: number;
}> = [
  { x: '12%', y: '28%', size: 34, look: 0, tint: 'accent', rot: -18, delay: 0, opacity: 0.82 },
  { x: '86%', y: '24%', size: 40, look: 1, tint: 'gold', rot: 22, delay: 0.12, opacity: 0.8 },
  { x: '16%', y: '70%', size: 30, look: 2, tint: 'gold', rot: 14, delay: 0.18, opacity: 0.74 },
  { x: '83%', y: '68%', size: 36, look: 3, tint: 'accent', rot: -20, delay: 0.08, opacity: 0.8 },
  { x: '28%', y: '18%', size: 22, look: 1, tint: 'gold', rot: 10, delay: 0.22, opacity: 0.6 },
  { x: '72%', y: '16%', size: 24, look: 2, tint: 'accent', rot: -14, delay: 0.14, opacity: 0.62 },
  { x: '28%', y: '82%', size: 24, look: 3, tint: 'accent', rot: -10, delay: 0.24, opacity: 0.58 },
  { x: '72%', y: '80%', size: 22, look: 0, tint: 'gold', rot: 18, delay: 0.2, opacity: 0.6 },
];

const BOKEH_ORBS: ReadonlyArray<{
  x: string;
  y: string;
  size: number;
  tone: 'accent' | 'gold' | 'soft';
  dur: number;
}> = [
  { x: '10%', y: '16%', size: 170, tone: 'accent', dur: 6.2 },
  { x: '86%', y: '14%', size: 210, tone: 'gold', dur: 7.4 },
  { x: '14%', y: '80%', size: 190, tone: 'soft', dur: 6.8 },
  { x: '88%', y: '78%', size: 180, tone: 'accent', dur: 7.0 },
  { x: '50%', y: '88%', size: 240, tone: 'gold', dur: 8.2 },
];

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
}

export function SipraUnlockOverlay({
  active,
  onUnlock,
  accentColor = '#FDA4AF',
}: SipraUnlockOverlayProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [typed, setTyped] = useState('');
  const [phase, setPhase] = useState<'idle' | 'typing' | 'hold' | 'reveal' | 'dismiss'>('idle');
  const [boopedIdx, setBoopedIdx] = useState<number | null>(null);
  const [portalFallback, setPortalFallback] = useState(false);
  const onUnlockRef = useRef(onUnlock);
  onUnlockRef.current = onUnlock;
  const accentColorRef = useRef(accentColor);
  accentColorRef.current = accentColor;
  const unlockingRef = useRef(false);

  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const smoothX = useSpring(tiltX, { stiffness: 140, damping: 18 });
  const smoothY = useSpring(tiltY, { stiffness: 140, damping: 18 });

  const timersRef = useRef<{
    idle: number;
    hold: number;
    done: number;
    dismiss: number;
    boop: number;
  }>({
    idle: 0,
    hold: 0,
    done: 0,
    dismiss: 0,
    boop: 0,
  });

  const clearTimers = () => {
    window.clearTimeout(timersRef.current.idle);
    window.clearTimeout(timersRef.current.hold);
    window.clearTimeout(timersRef.current.done);
    window.clearTimeout(timersRef.current.dismiss);
    window.clearTimeout(timersRef.current.boop);
  };

  useEffect(() => {
    if (!active) {
      // Keep reveal animation alive if we just unlocked Birthday Mode underneath!
      if (unlockingRef.current) {
        return;
      }
      clearTimers();
      setTyped('');
      setPhase('idle');
      setBoopedIdx(null);
      return;
    }

    let progress = '';
    let unlocking = false;
    unlockingRef.current = false;

    const dismiss = () => {
      window.clearTimeout(timersRef.current.idle);
      window.clearTimeout(timersRef.current.dismiss);
      if (!progress) return;
      progress = '';
      setBoopedIdx(null);

      if (prefersReducedMotion) {
        setTyped('');
        setPhase('idle');
        return;
      }

      setPhase('dismiss');
      timersRef.current.dismiss = window.setTimeout(() => {
        setTyped('');
        setPhase('idle');
      }, DISMISS_DURATION_MS);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (unlocking) return;

      if (event.key === 'Escape' || event.key === 'Backspace') {
        if (progress.length > 0) dismiss();
        return;
      }

      if (
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.repeat ||
        event.key.length !== 1 ||
        isEditableTarget(event.target)
      ) {
        return;
      }

      const ch = event.key.toLowerCase();
      const expected = SECRET[progress.length];

      if (ch === expected) {
        window.clearTimeout(timersRef.current.idle);
        window.clearTimeout(timersRef.current.dismiss);
        progress += ch;
        setTyped(progress);
        setPhase('typing');

        if (progress === SECRET) {
          unlocking = true;
          unlockingRef.current = true;
          if (prefersReducedMotion) {
            onUnlockRef.current();
            unlockingRef.current = false;
            setTyped('');
            setPhase('idle');
            return;
          }

          // Hold full glowing word while Birthday Mode mounts seamlessly underneath
          setPhase('hold');
          onUnlockRef.current();

          timersRef.current.hold = window.setTimeout(() => {
            setPhase('reveal');
            timersRef.current.done = window.setTimeout(() => {
              progress = '';
              unlocking = false;
              unlockingRef.current = false;
              setTyped('');
              setPhase('idle');
              setBoopedIdx(null);
            }, REVEAL_DURATION_MS);
          }, HOLD_BEFORE_REVEAL_MS);
          return;
        }

        timersRef.current.idle = window.setTimeout(dismiss, IDLE_RESET_MS);
      } else if (ch === SECRET[0]) {
        window.clearTimeout(timersRef.current.idle);
        window.clearTimeout(timersRef.current.dismiss);
        progress = ch;
        setTyped(progress);
        setPhase('typing');
        timersRef.current.idle = window.setTimeout(dismiss, IDLE_RESET_MS);
      } else if (progress.length > 0) {
        dismiss();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (!unlocking && !unlockingRef.current) {
        clearTimers();
      }
    };
  }, [active, prefersReducedMotion]);

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, []);

  const showOverlay = phase !== 'idle' && typed.length > 0;
  const isDismissing = phase === 'dismiss';
  const isHolding = phase === 'hold';
  const isRevealing = phase === 'reveal';

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const nx = (event.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
    const ny = (event.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    tiltX.set(nx * 18);
    tiltY.set(ny * 12);
  };

  const triggerBoop = (idx: number) => {
    if (isDismissing || isRevealing) return;
    window.clearTimeout(timersRef.current.boop);
    setBoopedIdx(idx);
    timersRef.current.boop = window.setTimeout(() => setBoopedIdx(null), 420);
  };

  return (
    <AnimatePresence>
      {showOverlay && (
        <motion.div
          key="sipra-unlock-overlay"
          aria-hidden="true"
          data-testid="sipra-unlock-overlay"
          onPointerMove={handlePointerMove}
          initial={{ opacity: 0 }}
          animate={{
            opacity: isDismissing || isRevealing ? 0 : 1,
          }}
          exit={{ opacity: 0 }}
          transition={{
            duration: prefersReducedMotion
              ? 0
              : isRevealing
                ? 1.55
                : isDismissing
                  ? 0.6
                  : 0.38,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="fixed inset-0 z-[70] flex flex-col items-center justify-center pointer-events-none overflow-hidden"
          style={{
            backdropFilter: prefersReducedMotion ? undefined : 'blur(9px)',
            WebkitBackdropFilter: prefersReducedMotion ? undefined : 'blur(9px)',
            background: `radial-gradient(ellipse 68% 58% at 50% 48%, color-mix(in srgb, ${accentColor} 24%, rgba(16, 10, 22, 0.8)) 0%, rgba(5, 3, 9, 0.9) 100%)`,
          }}
        >
          {/* Single-quad GLSL portal ring shader (Spike 005) — falls back cleanly to CSS ring on WebGL loss */}
          {!prefersReducedMotion && !portalFallback && (
            <SipraPortalShader
              phase={phase}
              progress={typed.length / SECRET.length}
              accentColor={accentColor}
              revealDurationMs={REVEAL_DURATION_MS}
              dismissDurationMs={DISMISS_DURATION_MS}
              onFallback={() => setPortalFallback(true)}
            />
          )}

          {/* Fallback expanding golden-rose iris shockwave ring if WebGL is unavailable or lost */}
          {isRevealing && !prefersReducedMotion && portalFallback && (
            <motion.div
              initial={{ scale: 0.15, opacity: 0.9 }}
              animate={{ scale: 5.4, opacity: 0 }}
              transition={{ duration: 1.65, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute h-64 w-64 rounded-full"
              style={{
                border: `2px solid ${accentColor}`,
                boxShadow: `0 0 80px 24px color-mix(in srgb, ${accentColor} 55%, transparent), inset 0 0 60px rgba(243, 229, 171, 0.45)`,
              }}
            />
          )}

          {/* Soft golden bloom flash right at the reveal moment */}
          {isRevealing && !prefersReducedMotion && (
            <motion.div
              initial={{ opacity: 0.5 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 1.35, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute inset-0"
              style={{
                background: `radial-gradient(circle at 50% 50%, rgba(243,229,171,0.55) 0%, color-mix(in srgb, ${accentColor} 32%, transparent) 42%, transparent 72%)`,
              }}
            />
          )}

          {/* Soft glowing bokeh orbs in the dimmed background */}
          {!prefersReducedMotion &&
            BOKEH_ORBS.map((orb, i) => {
              const color =
                orb.tone === 'gold'
                  ? 'rgba(243, 229, 171, 0.22)'
                  : orb.tone === 'soft'
                    ? 'rgba(253, 164, 175, 0.18)'
                    : `color-mix(in srgb, ${accentColor} 22%, transparent)`;
              return (
                <motion.span
                  key={`bokeh-${i}`}
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={
                    isRevealing
                      ? { opacity: 0, scale: 1.5 }
                      : isDismissing
                        ? { opacity: 0, scale: 0.65 }
                        : {
                            opacity: [0.35, 0.65, 0.35],
                            scale: [0.92, 1.08, 0.92],
                            y: [0, i % 2 === 0 ? -16 : 16, 0],
                          }
                  }
                  transition={{
                    duration: isRevealing ? 1.1 : isDismissing ? 0.45 : orb.dur,
                    repeat: isRevealing || isDismissing ? 0 : Infinity,
                    ease: 'easeInOut',
                  }}
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
                  style={{
                    left: orb.x,
                    top: orb.y,
                    width: orb.size,
                    height: orb.size,
                    background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
                  }}
                />
              );
            })}

          {/* Floating CursorFlower blossoms framing the word */}
          {!prefersReducedMotion &&
            FLOATING_BLOSSOMS.map((b, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, scale: 0.2, rotate: b.rot - 25 }}
                animate={
                  isRevealing
                    ? { opacity: 0, scale: 1.55, y: -48, rotate: b.rot + 35 }
                    : isDismissing
                      ? { opacity: 0, scale: 0.4, y: 24 }
                      : {
                          opacity: b.opacity,
                          scale: 1,
                          y: [0, i % 2 === 0 ? -12 : 12, 0],
                          rotate: [b.rot, b.rot + 10, b.rot],
                        }
                }
                transition={{
                  duration: isRevealing ? 0.7 : isDismissing ? 0.38 : 3.2,
                  delay: isRevealing ? i * 0.04 : b.delay,
                  repeat: isRevealing || isDismissing ? 0 : Infinity,
                  ease: 'easeInOut',
                }}
                className="pointer-events-none absolute"
                style={{
                  left: b.x,
                  top: b.y,
                  width: b.size,
                  height: b.size,
                  filter: `drop-shadow(0 0 12px ${b.tint === 'gold' ? '#F3E5AB' : accentColor})`,
                }}
              >
                <CursorFlower
                  lookIndex={b.look}
                  color={b.tint === 'gold' ? '#F3E5AB' : accentColor}
                  className="h-full w-full"
                />
              </motion.span>
            ))}

          {/* Ambient drifting sparkle motes */}
          {!prefersReducedMotion &&
            SPARKLES.map((s, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, scale: 0 }}
                animate={
                  isRevealing
                    ? { opacity: 0, scale: 2.4, y: -40 }
                    : isDismissing
                      ? { opacity: 0, scale: 0.3, y: 18 }
                      : {
                          opacity: [0.25, 0.95, 0.25],
                          scale: [0.7, 1.28, 0.7],
                          y: [0, i % 2 === 0 ? -14 : 14, 0],
                        }
                }
                transition={{
                  duration: isRevealing ? 0.55 : isDismissing ? 0.36 : s.dur,
                  delay: isRevealing ? i * 0.02 : isDismissing ? 0 : s.delay,
                  repeat: isRevealing || isDismissing ? 0 : Infinity,
                  ease: 'easeInOut',
                }}
                className="pointer-events-none absolute rounded-full"
                style={{
                  left: s.x,
                  top: s.y,
                  width: s.size,
                  height: s.size,
                  background: i % 3 === 0 ? '#F3E5AB' : accentColor,
                  boxShadow: `0 0 18px ${i % 3 === 0 ? '#F3E5AB' : accentColor}`,
                }}
              />
            ))}

          {/* Bouncy interactive floating word */}
          <motion.div
            style={{
              x: prefersReducedMotion ? 0 : smoothX,
              y: prefersReducedMotion ? 0 : smoothY,
              perspective: 900,
            }}
            className="flex items-center justify-center gap-2 sm:gap-4 md:gap-7 px-4"
          >
            {Array.from(typed).map((char, idx) => {
              const floatDir = idx % 2 === 0 ? -1 : 1;
              const isBooped = boopedIdx === idx;
              return (
                <motion.span
                  key={`${idx}-${char}`}
                  onPointerEnter={() => triggerBoop(idx)}
                  onClick={() => triggerBoop(idx)}
                  whileHover={
                    prefersReducedMotion || isDismissing || isRevealing
                      ? undefined
                      : { scale: 1.22, rotate: floatDir * -8, y: -16 }
                  }
                  whileTap={
                    prefersReducedMotion || isDismissing || isRevealing
                      ? undefined
                      : { scale: 0.88 }
                  }
                  initial={{
                    opacity: 0,
                    y: 42,
                    scale: 0.45,
                    rotate: floatDir * 12,
                    rotateX: -36,
                    filter: prefersReducedMotion ? 'none' : 'blur(8px)',
                  }}
                  animate={
                    isRevealing
                      ? {
                          opacity: 0,
                          y: -60,
                          scale: 1.38,
                          rotate: floatDir * 10,
                          filter: prefersReducedMotion ? 'none' : 'blur(18px)',
                        }
                      : isHolding
                        ? {
                            opacity: 1,
                            y: 0,
                            scale: 1.08,
                            rotate: 0,
                            rotateX: 0,
                            filter: 'blur(0px)',
                          }
                        : isDismissing
                          ? {
                              opacity: 0,
                              y: 28,
                              scale: 0.82,
                              rotate: floatDir * -5,
                              filter: prefersReducedMotion ? 'none' : 'blur(10px)',
                            }
                          : isBooped
                            ? {
                                opacity: 1,
                                y: -16,
                                scale: 1.2,
                                rotate: floatDir * -6,
                                rotateX: 0,
                                filter: 'blur(0px)',
                              }
                            : {
                                opacity: 1,
                                y: floatDir * 5,
                                scale: 1,
                                rotate: floatDir * 1.5,
                                rotateX: 0,
                                filter: 'blur(0px)',
                              }
                  }
                  exit={{ opacity: 0, scale: 0.75 }}
                  transition={
                    isRevealing
                      ? {
                          duration: prefersReducedMotion ? 0 : 1.2,
                          delay: idx * 0.08,
                          ease: [0.16, 1, 0.3, 1],
                        }
                      : isDismissing
                        ? {
                            duration: prefersReducedMotion ? 0 : 0.52,
                            delay: (typed.length - 1 - idx) * 0.045,
                            ease: [0.4, 0, 0.2, 1],
                          }
                        : {
                            type: 'spring',
                            stiffness: 260,
                            damping: 22,
                            mass: 0.85,
                          }
                  }
                  className="pointer-events-auto inline-block cursor-pointer font-display text-[clamp(4.75rem,15vw,12rem)] font-black uppercase leading-none tracking-[0.04em] text-[#FAF8F5] select-none will-change-[transform,opacity,filter]"
                  style={{
                    textShadow: `0 0 42px color-mix(in srgb, ${accentColor} 80%, transparent), 0 0 90px color-mix(in srgb, #F3E5AB 40%, transparent), 0 14px 34px rgba(0,0,0,0.55)`,
                  }}
                >
                  <motion.span
                    className="inline-block"
                    animate={
                      prefersReducedMotion || isRevealing || isDismissing || isHolding
                        ? { y: 0 }
                        : { y: [0, floatDir * 6, 0] }
                    }
                    transition={
                      prefersReducedMotion || isRevealing || isDismissing || isHolding
                        ? { duration: 0.3 }
                        : {
                            duration: 2.6,
                            repeat: Infinity,
                            ease: 'easeInOut',
                            delay: idx * 0.22,
                          }
                    }
                  >
                    {char}
                  </motion.span>
                </motion.span>
              );
            })}
          </motion.div>

          {/* Glowing 5-dot progress indicator */}
          <motion.div
            animate={{
              opacity: isDismissing || isRevealing ? 0 : 1,
              y: isDismissing ? 12 : 0,
            }}
            transition={{ duration: 0.3 }}
            className="mt-8 flex items-center gap-3"
          >
            {Array.from(SECRET).map((_, idx) => {
              const filled = idx < typed.length;
              const isNext = idx === typed.length && phase === 'typing';
              return (
                <motion.span
                  key={idx}
                  animate={{
                    scale: filled ? 1.25 : isNext ? [1, 1.3, 1] : 0.85,
                    opacity: filled ? 1 : isNext ? 0.75 : 0.28,
                  }}
                  transition={
                    isNext
                      ? { duration: 1.1, repeat: Infinity, ease: 'easeInOut' }
                      : { type: 'spring', stiffness: 460, damping: 16 }
                  }
                  className="h-2.5 w-2.5 rounded-full"
                  style={{
                    backgroundColor: filled ? '#F3E5AB' : '#FAF8F5',
                    boxShadow: filled
                      ? `0 0 14px #F3E5AB, 0 0 28px ${accentColor}`
                      : 'none',
                  }}
                />
              );
            })}
          </motion.div>

          {/* Subtle romantic tagline below the dots */}
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{
              opacity: isDismissing || isRevealing ? 0 : 0.78,
              y: isDismissing ? 14 : 0,
            }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 font-label text-[11px] uppercase tracking-[0.28em] text-[#F3E5AB]"
          >
            {isHolding ? 'happy birthday, sipra' : 'a little surprise awaits…'}
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
