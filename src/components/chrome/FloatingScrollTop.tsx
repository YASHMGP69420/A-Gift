import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from 'motion/react';
import { useTheme } from '../../context/ThemeContext';
import { fireSlingConfetti } from '../../services/editorialConfetti';
import SlingButton from '../react-bits/SlingButton';

export interface FloatingScrollTopProps {
  onScrollTop: () => void;
}

/**
 * Floating Scroll-to-Top SlingButton anchored on the bottom-left.
 * Hidden while on the Hero section, popping in once the visitor scrolls past it.
 * Plain clicks shake red and update the custom cursor hint to "PULL DOWN & SLING ↓";
 * only a loaded sling release (or keyboard Enter) scrolls to the top.
 */
export function FloatingScrollTop({ onScrollTop }: FloatingScrollTopProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const isCoarsePointer =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;
  const { activeLook } = useTheme();
  const { scrollY } = useScroll();
  const [visible, setVisible] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.scrollY > window.innerHeight * 0.72
      : false,
  );
  const [rejected, setRejected] = useState(false);
  const [showTouchHint, setShowTouchHint] = useState(false);
  const shakeTimerRef = useRef<number | null>(null);
  const cursorTimerRef = useRef<number | null>(null);
  const hintTimerRef = useRef<number | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const slingUsedRef = useRef(false);
  const [cursorRejected, setCursorRejected] = useState(false);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const threshold =
      typeof window !== 'undefined' ? window.innerHeight * 0.72 : 600;
    const pastHero = latest > threshold;

    if (pastHero) {
      if (hideTimerRef.current) {
        window.clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
      setVisible(true);
    } else if (slingUsedRef.current) {
      if (!hideTimerRef.current) {
        hideTimerRef.current = window.setTimeout(() => {
          hideTimerRef.current = null;
          slingUsedRef.current = false;
          setVisible(false);
        }, 500);
      }
    } else {
      setVisible(false);
    }
  });

  const handleSlingSend = () => {
    slingUsedRef.current = true;
    if (activeLook) {
      fireSlingConfetti(activeLook.palette, prefersReducedMotion);
    }
    onScrollTop();
  };

  const handleReject = () => {
    setRejected(true);
    setCursorRejected(true);
    setShowTouchHint(true);

    if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    if (cursorTimerRef.current) window.clearTimeout(cursorTimerRef.current);
    if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);

    shakeTimerRef.current = window.setTimeout(() => setRejected(false), 620);
    cursorTimerRef.current = window.setTimeout(
      () => setCursorRejected(false),
      1600,
    );
    hintTimerRef.current = window.setTimeout(
      () => setShowTouchHint(false),
      1500,
    );
  };

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
      if (cursorTimerRef.current) window.clearTimeout(cursorTimerRef.current);
      if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="floating-scroll-top"
          initial={
            prefersReducedMotion ? false : { opacity: 0, scale: 0.55, y: 18 }
          }
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={
            prefersReducedMotion ? undefined : { opacity: 0, scale: 0.6, y: 14 }
          }
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { type: 'spring', stiffness: 420, damping: 24 }
          }
          className="fixed bottom-[calc(env(safe-area-inset-bottom)+6rem)] left-3 z-40 sm:left-6 md:bottom-[calc(env(safe-area-inset-bottom)+7rem)] md:left-16"
        >
          <div className="relative flex items-center">
            <motion.div
              animate={
                rejected && !prefersReducedMotion
                  ? { x: [0, -7, 7, -6, 6, -3, 3, 0] }
                  : { x: 0 }
              }
              transition={{ duration: 0.42, ease: 'easeOut' }}
              className="sling-tug-group relative"
            >
              <div
                className={
                  !rejected && !prefersReducedMotion
                    ? 'sling-tug-idle will-change-transform'
                    : ''
                }
              >
                <SlingButton
                  onSend={handleSlingSend}
                  onReject={handleReject}
                  ariaLabel="Drag and sling to scroll to top"
                  cursorLabel={
                    cursorRejected ? 'PULL DOWN & SLING ↓' : 'PULL & SLING'
                  }
                  padColor={rejected ? '#ef4444' : '#f5f5f5'}
                  iconColor={rejected ? '#ffffff' : '#18181b'}
                  accentColor={rejected ? '#ef4444' : 'var(--accent-primary)'}
                  wellColor={rejected ? '#7f1d1d' : '#27272a'}
                  bandColor="#52525b"
                  size={56}
                  strokeWidth={3}
                  armAt={isCoarsePointer ? 28 : 48}
                  maxPull={160}
                  launchSpeed={2900}
                  recoil={0.55}
                  flight={180}
                  particles={32}
                  particleColors={[
                    'var(--accent-primary)',
                    'var(--accent-secondary)',
                    '#F3E5AB',
                    '#FAF8F5',
                  ]}
                  confettiParticles
                  spread={66}
                  axis="any"
                  tapSends={false}
                />
              </div>
            </motion.div>

            <AnimatePresence>
              {showTouchHint && (
                <motion.span
                  key="sling-touch-hint"
                  role="status"
                  aria-live="polite"
                  initial={
                    prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: -6 }
                  }
                  animate={{ opacity: 1, x: 0 }}
                  exit={
                    prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -4 }
                  }
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.18,
                    ease: 'easeOut',
                  }}
                  className="pointer-events-none absolute left-full ml-2.5 top-1/2 -translate-y-1/2 whitespace-nowrap rounded-[500px] border border-[#4d4d4d] bg-black/85 px-3 py-1 font-label text-[12px] md:text-[10px] font-semibold uppercase tracking-[0.14em] text-[#ffffff] backdrop-blur-md"
                >
                  Pull down &amp; sling
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
