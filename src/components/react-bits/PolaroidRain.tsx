import { useEffect, useMemo } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { GALLERY_ITEMS } from '../../data/gallery';

interface PolaroidDrop {
  key: string;
  imageUrl: string;
  imageAlt: string;
  caption: string;
  leftPct: number;
  widthPx: number;
  delay: number;
  duration: number;
  rotateStart: number;
  rotateEnd: number;
  driftX: number;
}

export interface PolaroidRainProps {
  burstId: number;
  count?: number;
  simultaneous?: boolean;
  onComplete?: () => void;
}

const DEFAULT_DROP_COUNT = 14;
const CLEAR_AFTER_MS = 7200;

/**
 * Celebratory Polaroid Rain overlay triggered from the 01/07 EDITION badge
 * or after slinging back to the Hero section.
 * Drops Sipra's real editorial plates across the viewport without blocking input.
 */
export function PolaroidRain({
  burstId,
  count = DEFAULT_DROP_COUNT,
  simultaneous = false,
  onComplete,
}: PolaroidRainProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const dropCount = Math.max(1, Math.min(GALLERY_ITEMS.length, Math.round(count)));

  const drops = useMemo<PolaroidDrop[]>(() => {
    if (burstId <= 0 || prefersReducedMotion) return [];

    // Spread drops evenly across columns with slight deterministic jitter per burstId
    const pool = [...GALLERY_ITEMS];
    const picked: PolaroidDrop[] = [];

    for (let i = 0; i < dropCount; i++) {
      const item = pool[(i * 3 + burstId * 5) % pool.length];
      const lane = (i + 0.5) / dropCount;
      const jitter = (((i * 37 + burstId * 13) % 11) - 5) * 1.1;
      const leftPct = Math.min(88, Math.max(3, lane * 86 + jitter));
      const rotateStart = (((i * 19 + burstId * 7) % 28) - 14);
      const rotateEnd = rotateStart + (((i % 2 === 0 ? 1 : -1) * (8 + (i % 7))));

      picked.push({
        key: `${burstId}-${i}-${item.id}`,
        imageUrl: item.imageUrl,
        imageAlt: item.imageAlt,
        caption: item.lookTitle,
        leftPct,
        widthPx: 112 + (i % 3) * 18,
        delay: simultaneous
          ? (i % 2) * 0.05
          : (i % 7) * 0.28 + Math.floor(i / 7) * 0.65,
        duration: simultaneous ? 3.8 + (i % 3) * 0.3 : 4.3 + (i % 4) * 0.45,
        rotateStart,
        rotateEnd,
        driftX: ((i % 2 === 0 ? 1 : -1) * (18 + (i % 5) * 8)),
      });
    }

    return picked;
  }, [burstId, dropCount, prefersReducedMotion, simultaneous]);

  useEffect(() => {
    if (burstId <= 0) return;
    const timer = window.setTimeout(() => {
      onComplete?.();
    }, prefersReducedMotion ? 400 : CLEAR_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, [burstId, onComplete, prefersReducedMotion]);

  if (burstId <= 0 || prefersReducedMotion || drops.length === 0) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      data-testid="polaroid-rain"
      className="pointer-events-none fixed inset-0 z-[45] overflow-hidden"
    >
      <AnimatePresence>
        {drops.map((drop) => (
          <motion.div
            key={drop.key}
            initial={{
              y: '-32vh',
              x: 0,
              rotate: drop.rotateStart,
              opacity: 0,
              scale: 0.92,
            }}
            animate={{
              y: '116vh',
              x: drop.driftX,
              rotate: drop.rotateEnd,
              opacity: [0, 0.96, 0.96, 0],
              scale: 1,
            }}
            transition={{
              duration: drop.duration,
              delay: drop.delay,
              ease: [0.22, 0.61, 0.36, 1],
              opacity: {
                times: [0, 0.08, 0.85, 1],
                duration: drop.duration,
                delay: drop.delay,
              },
            }}
            style={{
              left: `${drop.leftPct}%`,
              width: `${drop.widthPx}px`,
            }}
            className="absolute top-0 rounded-[3px] bg-[#f6f3ec] p-1.5 pb-5 shadow-[0_20px_50px_rgba(0,0,0,0.6)] ring-1 ring-black/10 will-change-transform"
          >
            <div className="aspect-[4/5] w-full overflow-hidden bg-[#181615]">
              <img
                src={drop.imageUrl}
                alt=""
                loading="eager"
                decoding="async"
                className="h-full w-full object-cover object-top"
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-1 px-0.5 font-label text-[8px] font-semibold uppercase tracking-[0.14em] text-[#221f1c]">
              <span className="truncate">{drop.caption}</span>
              <span className="shrink-0 text-[#7c6a46]">01/07</span>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
