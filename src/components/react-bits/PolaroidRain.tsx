import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { useReducedMotion } from 'motion/react';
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
const DECODE_TIMEOUT_MS = 450;

const decodedUrls = new Set<string>();

function predecodeImages(urls: readonly string[]): Promise<void> {
  if (typeof window === 'undefined' || typeof Image === 'undefined') {
    return Promise.resolve();
  }
  const missing = Array.from(new Set(urls)).filter((url) => !decodedUrls.has(url));
  if (missing.length === 0) {
    return Promise.resolve();
  }

  const tasks = missing.map(
    (url) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = url;
        if (typeof img.decode === 'function') {
          img
            .decode()
            .then(() => {
              decodedUrls.add(url);
              resolve();
            })
            .catch(() => {
              resolve();
            });
        } else {
          img.onload = () => {
            decodedUrls.add(url);
            resolve();
          };
          img.onerror = () => resolve();
        }
      }),
  );

  const timeout = new Promise<void>((resolve) => {
    window.setTimeout(resolve, DECODE_TIMEOUT_MS);
  });

  return Promise.race([Promise.all(tasks).then(() => undefined), timeout]);
}

/**
 * Celebratory Polaroid Rain overlay triggered from the 01/07 EDITION badge
 * or after slinging back to the Hero section.
 * Uses pure GPU-composited CSS keyframes and pre-decoded images for locked 60-120fps.
 */
export function PolaroidRain({
  burstId,
  count = DEFAULT_DROP_COUNT,
  simultaneous = false,
  onComplete,
}: PolaroidRainProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const dropCount = Math.max(1, Math.min(GALLERY_ITEMS.length, Math.round(count)));
  const [readyBurstId, setReadyBurstId] = useState(0);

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
    if (burstId <= 0) {
      setReadyBurstId(0);
      return;
    }
    if (prefersReducedMotion) {
      const timer = window.setTimeout(() => {
        onComplete?.();
      }, 400);
      return () => window.clearTimeout(timer);
    }

    let cancelled = false;
    let clearTimer = 0;
    const urls = drops.map((drop) => drop.imageUrl);

    void predecodeImages(urls).then(() => {
      if (cancelled) return;
      setReadyBurstId(burstId);
      clearTimer = window.setTimeout(() => {
        onComplete?.();
      }, CLEAR_AFTER_MS);
    });

    return () => {
      cancelled = true;
      if (clearTimer) window.clearTimeout(clearTimer);
    };
  }, [burstId, drops, onComplete, prefersReducedMotion]);

  if (
    burstId <= 0 ||
    prefersReducedMotion ||
    drops.length === 0 ||
    readyBurstId !== burstId
  ) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      data-testid="polaroid-rain"
      className="pointer-events-none fixed inset-0 z-[45] overflow-hidden"
    >
      {drops.map((drop) => {
        const style = {
          left: `${drop.leftPct}%`,
          width: `${drop.widthPx}px`,
          animationDuration: `${drop.duration}s`,
          animationDelay: `${drop.delay}s`,
          '--polaroid-rot-start': `${drop.rotateStart}deg`,
          '--polaroid-rot-end': `${drop.rotateEnd}deg`,
          '--polaroid-drift-x': `${drop.driftX}px`,
        } as CSSProperties;

        return (
          <div
            key={drop.key}
            style={style}
            className="polaroid-drop absolute top-0 rounded-[3px] bg-[#f6f3ec] p-1.5 pb-5 shadow-[0_20px_50px_rgba(0,0,0,0.6)] ring-1 ring-black/10"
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
          </div>
        );
      })}
    </div>
  );
}
