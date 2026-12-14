import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import SlingButton from '../react-bits/SlingButton';

export interface FloatingScrollTopProps {
  onScrollTop: () => void;
}

/**
 * Always-floating Scroll-to-Top SlingButton anchored on the bottom-left.
 * Plain clicks shake red with a "Pull & sling to scroll up" hint; only a
 * loaded sling release (or keyboard Enter) scrolls to the top.
 */
export function FloatingScrollTop({ onScrollTop }: FloatingScrollTopProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [rejected, setRejected] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const shakeTimerRef = useRef<number | null>(null);
  const hintTimerRef = useRef<number | null>(null);

  const handleReject = () => {
    setRejected(true);
    setShowHint(true);

    if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);

    shakeTimerRef.current = window.setTimeout(() => setRejected(false), 620);
    hintTimerRef.current = window.setTimeout(() => setShowHint(false), 1900);
  };

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
      if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    };
  }, []);

  return (
    <div className="fixed bottom-16 left-7 md:bottom-20 md:left-12 z-40 flex items-center gap-3">
      <motion.div
        animate={
          rejected && !prefersReducedMotion
            ? { x: [0, -7, 7, -6, 6, -3, 3, 0] }
            : { x: 0 }
        }
        transition={{ duration: 0.42, ease: 'easeOut' }}
      >
        <SlingButton
          onSend={onScrollTop}
          onReject={handleReject}
          ariaLabel="Drag and sling to scroll to top"
          padColor={rejected ? '#ef4444' : '#f5f5f5'}
          iconColor={rejected ? '#ffffff' : '#18181b'}
          accentColor={rejected ? '#ef4444' : '#f5f5f5'}
          wellColor={rejected ? '#7f1d1d' : '#27272a'}
          bandColor="#52525b"
          size={56}
          strokeWidth={3}
          armAt={48}
          maxPull={160}
          launchSpeed={2900}
          recoil={0.55}
          flight={120}
          particles={14}
          spread={60}
          axis="any"
          tapSends={false}
        />
      </motion.div>

      <AnimatePresence>
        {showHint && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={prefersReducedMotion ? false : { opacity: 0, x: -8, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, x: -6, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none rounded-[500px] border border-red-400/50 bg-black/80 px-3.5 py-1.5 font-label text-[10px] font-semibold uppercase tracking-[0.14em] text-red-200 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.45)] whitespace-nowrap"
          >
            Pull &amp; sling down ↓
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
