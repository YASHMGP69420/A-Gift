import { useCallback, useEffect, useState } from 'react';
import { motion, type PanInfo } from 'motion/react';
import { ChevronLeft, ChevronRight, Layers } from 'lucide-react';
import type { GalleryItem } from '../../data/types';
import { DecryptedText } from './DecryptedText';
import { Magnet } from './Magnet';
import { SpotlightCard } from './SpotlightCard';

export interface StackProps {
  items: ReadonlyArray<GalleryItem>;
  onSelect: (item: GalleryItem, triggerElement: HTMLElement) => void;
  onTopCardChange?: (item: GalleryItem) => void;
  reducedMotion?: boolean;
  className?: string;
}

const SWIPE_THRESHOLD_PX = 90;
const SWIPE_VELOCITY_THRESHOLD = 420;

export function Stack({
  items,
  onSelect,
  onTopCardChange,
  reducedMotion = false,
  className = '',
}: StackProps) {
  const [topIndex, setTopIndex] = useState(0);
  const count = items.length;

  useEffect(() => {
    if (count > 0 && topIndex >= count) {
      setTopIndex(0);
    }
  }, [count, topIndex]);

  const topItem = items[topIndex];

  useEffect(() => {
    if (topItem) {
      onTopCardChange?.(topItem);
    }
  }, [onTopCardChange, topItem]);

  const stepDeck = useCallback(
    (delta: number) => {
      if (count <= 1) return;
      setTopIndex((prev) => (((prev + delta) % count) + count) % count);
    },
    [count],
  );

  const handleDragEnd = (
    _event: unknown,
    info: PanInfo,
  ) => {
    const dist = Math.hypot(info.offset.x, info.offset.y);
    const speed = Math.hypot(info.velocity.x, info.velocity.y);
    if (dist >= SWIPE_THRESHOLD_PX || speed >= SWIPE_VELOCITY_THRESHOLD) {
      stepDeck(info.offset.x < 0 ? 1 : 1);
    }
  };

  if (count === 0 || !topItem) {
    return null;
  }

  const orderedIndices = Array.from({ length: count }, (_, offset) => {
    const idx = (topIndex + offset) % count;
    return { idx, offset, item: items[idx]! };
  }).reverse();

  const activeAccent = topItem.accentColor;

  return (
    <div
      data-testid="lookbook-stack"
      className={`relative grid grid-cols-1 items-center gap-10 py-6 lg:grid-cols-12 lg:gap-12 ${className}`}
    >
      {/* Left: Draggable Spring Photo Deck */}
      <div className="relative flex min-h-[440px] sm:min-h-[520px] items-center justify-center lg:col-span-7">
        {/* Ambient radial accent glow behind the deck */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-25 blur-3xl transition-colors duration-500"
          style={{
            background: `radial-gradient(circle, ${activeAccent} 0%, transparent 72%)`,
          }}
        />

        <div className="relative h-[400px] w-[280px] sm:h-[460px] sm:w-[340px]">
          {orderedIndices.map(({ item, offset }) => {
            const isTop = offset === 0;
            const sign = offset % 2 === 0 ? 1 : -1;
            const rotateZ = isTop ? 0 : sign * Math.min(offset * 3.8, 13);
            const translateX = isTop ? 0 : sign * Math.min(offset * 12, 34);
            const translateY = offset * 8;
            const scale = Math.max(0.84, 1 - offset * 0.04);
            const opacity = Math.max(0.42, 1 - offset * 0.14);

            return (
              <motion.div
                key={item.id}
                data-testid={`stack-card-${item.id}`}
                data-top={isTop ? 'true' : 'false'}
                style={{
                  zIndex: count - offset,
                  originX: 0.5,
                  originY: 0.65,
                }}
                animate={{
                  x: translateX,
                  y: translateY,
                  rotateZ,
                  scale,
                  opacity,
                }}
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 260, damping: 24, mass: 0.7 }
                }
                drag={isTop && !reducedMotion}
                dragConstraints={{ top: 0, bottom: 0, left: 0, right: 0 }}
                dragElastic={0.48}
                whileDrag={{ scale: 1.03, cursor: 'grabbing' }}
                onDragEnd={isTop ? handleDragEnd : undefined}
                className="absolute inset-0 will-change-transform"
              >
                <button
                  type="button"
                  data-cursor={isTop ? 'DRAG / VIEW' : 'VIEW'}
                  data-cursor-label={item.title}
                  onClick={(event) => {
                    if (isTop) {
                      onSelect(item, event.currentTarget);
                    } else {
                      stepDeck(offset);
                    }
                  }}
                  aria-label={
                    isTop
                      ? `Inspect ${item.title} (${item.shootDate})`
                      : `Bring ${item.title} to front`
                  }
                  style={
                    isTop
                      ? {
                          borderColor: item.accentColor,
                          boxShadow: `0 24px 64px -12px ${item.accentColor}55`,
                        }
                      : undefined
                  }
                  className={`group flex h-full w-full flex-col overflow-hidden rounded-[12px] border bg-black/85 text-left transition-[border-color,box-shadow] duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-primary)] ${
                    isTop ? '' : 'border-[#4d4d4d]'
                  }`}
                >
                  <div className="relative flex-1 w-full overflow-hidden">
                    <img
                      src={item.imageUrl}
                      alt={item.imageAlt}
                      draggable={false}
                      className={`h-full w-full object-cover transition-[filter,transform] duration-500 ease-out group-hover:scale-[1.03] ${
                        isTop
                          ? 'grayscale-0 brightness-100'
                          : 'grayscale-[45%] brightness-90'
                      }`}
                    />
                  </div>
                  <div className="border-t border-[#4d4d4d]/80 bg-black/90 px-4 py-3.5">
                    <div className="flex items-center justify-between font-label text-[11px] uppercase tracking-[0.18em] text-[#c6c6c6]">
                      <span>{item.shootDate}</span>
                      <span>{item.index}</span>
                    </div>
                    <p className="mt-1 font-display text-xl font-bold uppercase leading-[1.05] text-[#ffffff]">
                      {item.title}
                    </p>
                  </div>
                </button>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Right: Editorial Spotlight Readout & Deck Controls */}
      <div className="lg:col-span-5">
        <SpotlightCard
          spotlightColor={`${activeAccent}2E`}
          className="rounded-[12px] border border-[#4d4d4d] border-t-2 bg-black/75 transition-colors duration-500"
        >
          <div
            style={{ borderTopColor: activeAccent }}
            className="p-6 md:p-8"
          >
            <div className="inline-flex items-center gap-2 font-label text-[11px] uppercase tracking-[0.2em] text-[#c6c6c6]">
              <Layers className="h-3.5 w-3.5 text-accent-soft" aria-hidden="true" />
              <span>Interactive Deck · Drag or Cycle</span>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 font-label text-[11px] uppercase tracking-[0.18em] text-[#c6c6c6]">
              <DecryptedText key={`stack-idx-${topItem.id}`} text={topItem.index} />
              <DecryptedText
                key={`stack-date-${topItem.id}`}
                text={topItem.shootDate}
              />
            </div>

            <h3 className="mt-3 font-display text-3xl font-bold uppercase leading-[0.98] text-[#ffffff] md:text-4xl">
              {topItem.title}
            </h3>

            <p className="mt-3 font-sans text-[15px] leading-[1.7] text-[#c6c6c6]">
              {topItem.caption}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#4d4d4d] pt-5">
              <Magnet maxPull={6}>
                <button
                  type="button"
                  data-cursor="INSPECT"
                  onClick={(event) => onSelect(topItem, event.currentTarget)}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-[500px] bg-[#343755] px-5 py-2 font-label text-[12px] font-bold uppercase tracking-[0.12em] text-[#ffffff] transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
                >
                  Open Plate
                </button>
              </Magnet>

              <div className="flex items-center gap-2">
                <Magnet maxPull={4}>
                  <button
                    type="button"
                    onClick={() => stepDeck(-1)}
                    aria-label="Previous stack plate"
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[500px] border border-[#4d4d4d] bg-black/60 text-[#ffffff] transition-colors hover:border-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                </Magnet>

                <span
                  data-testid="stack-active-indicator"
                  className="px-2 font-display text-sm font-bold uppercase tracking-[0.16em] text-[#ffffff]"
                >
                  {String(topIndex + 1).padStart(2, '0')} /{' '}
                  {String(count).padStart(2, '0')}
                </span>

                <Magnet maxPull={4}>
                  <button
                    type="button"
                    onClick={() => stepDeck(1)}
                    aria-label="Next stack plate"
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[500px] border border-[#4d4d4d] bg-black/60 text-[#ffffff] transition-colors hover:border-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </Magnet>
              </div>
            </div>
          </div>
        </SpotlightCard>
      </div>
    </div>
  );
}
