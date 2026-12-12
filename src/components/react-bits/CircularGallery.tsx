import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type WheelEvent,
} from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { GalleryItem } from '../../data/types';

export type CircularGalleryItem = Pick<
  GalleryItem,
  'id' | 'index' | 'title' | 'shootDate' | 'caption' | 'imageUrl' | 'imageAlt' | 'aspect'
>;

export interface CircularGalleryProps {
  items: ReadonlyArray<CircularGalleryItem>;
  onSelect: (index: number, triggerElement: HTMLElement) => void;
  reducedMotion?: boolean;
  className?: string;
}

const DRAG_THRESHOLD_PX = 6;
const CARD_STEP_PX = 290;

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) {
    return min;
  }
  return Math.min(max, Math.max(min, value));
}

function getAspectClass(aspect: CircularGalleryItem['aspect']): string {
  switch (aspect) {
    case 'landscape':
      return 'aspect-[16/10]';
    case 'square':
      return 'aspect-square';
    case 'portrait':
    default:
      return 'aspect-[4/5]';
  }
}

export function CircularGallery({
  items,
  onSelect,
  reducedMotion = false,
  className = '',
}: CircularGalleryProps) {
  const maxIndex = Math.max(0, items.length - 1);
  const [offset, setOffset] = useState(0);

  const isPointerDownRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartOffsetRef = useRef(0);
  const didDragRef = useRef(false);
  const dragResetTimerRef = useRef<number | null>(null);
  const stripItemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    setOffset((prev) => clamp(prev, 0, maxIndex));
  }, [maxIndex]);

  useEffect(() => {
    return () => {
      if (dragResetTimerRef.current !== null) {
        window.clearTimeout(dragResetTimerRef.current);
      }
    };
  }, []);

  const activeIndex = items.length === 0 ? 0 : Math.round(clamp(offset, 0, maxIndex));

  const stepTo = useCallback(
    (nextIndex: number) => {
      if (items.length === 0) {
        return;
      }
      const clamped = Math.round(clamp(nextIndex, 0, maxIndex));
      setOffset(clamped);
      if (reducedMotion) {
        stripItemRefs.current[clamped]?.scrollIntoView?.({
          behavior: 'auto',
          inline: 'center',
          block: 'nearest',
        });
      }
    },
    [items.length, maxIndex, reducedMotion],
  );

  const handlePrev = useCallback(() => {
    stepTo(activeIndex - 1);
  }, [activeIndex, stepTo]);

  const handleNext = useCallback(() => {
    stepTo(activeIndex + 1);
  }, [activeIndex, stepTo]);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || items.length === 0) {
      return;
    }
    if (event.pointerType === 'mouse' && event.button !== 0) {
      return;
    }
    if (dragResetTimerRef.current !== null) {
      window.clearTimeout(dragResetTimerRef.current);
      dragResetTimerRef.current = null;
    }
    isPointerDownRef.current = true;
    dragStartXRef.current = event.clientX;
    dragStartOffsetRef.current = offset;
    didDragRef.current = false;
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || !isPointerDownRef.current || items.length === 0) {
      return;
    }
    const dx = event.clientX - dragStartXRef.current;
    if (Math.abs(dx) > DRAG_THRESHOLD_PX) {
      didDragRef.current = true;
    }
    const nextOffset = clamp(dragStartOffsetRef.current - dx / CARD_STEP_PX, 0, maxIndex);
    setOffset(nextOffset);
  };

  const handlePointerEnd = () => {
    if (!isPointerDownRef.current) {
      return;
    }
    isPointerDownRef.current = false;

    if (didDragRef.current) {
      setOffset((prev) => Math.round(clamp(prev, 0, maxIndex)));
      dragResetTimerRef.current = window.setTimeout(() => {
        didDragRef.current = false;
        dragResetTimerRef.current = null;
      }, 0);
    }
  };

  const handleWheel = (event: WheelEvent<HTMLDivElement>) => {
    if (reducedMotion || items.length <= 1) {
      return;
    }
    const primaryDelta =
      Math.abs(event.deltaX) >= Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    if (!Number.isFinite(primaryDelta) || primaryDelta === 0) {
      return;
    }
    setOffset((prev) => clamp(prev + primaryDelta / 240, 0, maxIndex));
  };

  const handleFrameClick = (index: number, event: MouseEvent<HTMLButtonElement>) => {
    if (didDragRef.current) {
      event.preventDefault();
      return;
    }
    setOffset(index);
    onSelect(index, event.currentTarget);
  };

  if (items.length === 0) {
    return null;
  }

  return (
    <div
      data-testid="lookbook-circular-stage"
      className={`relative overflow-hidden rounded-[12px] border border-[#4d4d4d] bg-black/50 backdrop-blur-[4px] px-5 py-6 md:px-8 md:py-8 ${className}`.trim()}
    >
      {/* Top status bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 font-label text-[11px] uppercase tracking-[0.18em] text-[#c6c6c6]">
        <span>Drag or scroll arc · Click to inspect</span>
        <span>{items.length} Plates</span>
      </div>

      {reducedMotion ? (
        /* Reduced-motion fallback: calm horizontal snap/step strip without 3D arc wobble */
        <div
          data-testid="lookbook-circular-reduced-strip"
          className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4"
        >
          {items.map((item, idx) => (
            <button
              key={item.id}
              ref={(el) => {
                stripItemRefs.current[idx] = el;
              }}
              type="button"
              data-testid={`circular-frame-${item.id}`}
              data-cursor="DRAG"
              onClick={(event) => handleFrameClick(idx, event)}
              aria-label={`Inspect ${item.title} (${item.shootDate})`}
              className="group relative w-[78vw] max-w-[300px] shrink-0 snap-center overflow-hidden rounded-[12px] border border-[#4d4d4d] bg-black/50 backdrop-blur-[4px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
            >
              <div className={`w-full overflow-hidden ${getAspectClass(item.aspect)}`}>
                <img
                  src={item.imageUrl}
                  alt={item.imageAlt}
                  draggable={false}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="pointer-events-none bg-black/85 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-[11px] uppercase tracking-[0.18em] text-[#c6c6c6]">
                    {item.shootDate}
                  </span>
                  <span className="font-label text-[11px] uppercase tracking-[0.18em] text-[#c6c6c6]">
                    {item.index}
                  </span>
                </div>
                <p className="mt-1 font-display text-lg font-bold uppercase text-[#ffffff]">
                  {item.title}
                </p>
                <p className="mt-1 line-clamp-2 font-sans text-[14px] leading-[1.6] text-[#c6c6c6]">
                  {item.caption}
                </p>
              </div>
            </button>
          ))}
        </div>
      ) : (
        /* Interactive CSS-3D curved arc stage */
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onWheel={handleWheel}
          style={{ perspective: '1200px' }}
          className="relative flex h-[430px] w-full cursor-grab items-center justify-center overflow-hidden select-none touch-pan-y active:cursor-grabbing sm:h-[470px]"
        >
          <div
            style={{ transformStyle: 'preserve-3d' }}
            className="relative flex h-full w-full items-center justify-center"
          >
            {items.map((item, idx) => {
              const delta = idx - offset;
              const absDelta = Math.abs(delta);
              const translateX = delta * CARD_STEP_PX;
              const translateY = Math.pow(delta, 2) * 14;
              const rotateY = clamp(delta * -12, -32, 32);
              const scale = Math.max(0.78, 1 - absDelta * 0.12);
              const opacity = absDelta > 3.2 ? 0 : Math.max(0.28, 1 - absDelta * 0.24);
              const zIndex = Math.round(100 - absDelta * 10);

              return (
                <motion.div
                  key={item.id}
                  initial={false}
                  animate={{
                    x: translateX,
                    y: translateY,
                    rotateY,
                    scale,
                    opacity,
                  }}
                  transition={{
                    type: 'spring',
                    stiffness: 240,
                    damping: 28,
                    mass: 0.7,
                  }}
                  style={{
                    zIndex,
                    transformStyle: 'preserve-3d',
                  }}
                  className="absolute w-[240px] sm:w-[270px]"
                >
                  <button
                    type="button"
                    data-testid={`circular-frame-${item.id}`}
                    data-cursor="DRAG"
                    onClick={(event) => handleFrameClick(idx, event)}
                    aria-label={`Inspect ${item.title} (${item.shootDate})`}
                    className="group relative block w-full overflow-hidden rounded-[12px] border border-[#4d4d4d] bg-black/50 backdrop-blur-[4px] text-left transition-colors hover:border-white/70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-primary)]"
                  >
                    <div className={`w-full overflow-hidden ${getAspectClass(item.aspect)}`}>
                      <img
                        src={item.imageUrl}
                        alt={item.imageAlt}
                        draggable={false}
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    </div>

                    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/65 to-transparent p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label text-[11px] uppercase tracking-[0.18em] text-[#c6c6c6]">
                          {item.shootDate}
                        </span>
                        <span className="font-label text-[11px] uppercase tracking-[0.18em] text-[#c6c6c6]">
                          {item.index}
                        </span>
                      </div>
                      <p className="mt-1 font-display text-lg font-bold uppercase text-[#ffffff]">
                        {item.title}
                      </p>
                      <p className="mt-1 line-clamp-2 font-sans text-[14px] leading-[1.6] text-[#c6c6c6]">
                        {item.caption}
                      </p>
                    </div>
                  </button>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* Bottom controls: Prev / Next + index indicator + dot indicators */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#4d4d4d]/60 pt-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrev}
            disabled={activeIndex <= 0}
            aria-label="Previous gallery plate"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[500px] border border-[#4d4d4d] bg-black/50 text-[#ffffff] transition-colors hover:border-white disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            disabled={activeIndex >= maxIndex}
            aria-label="Next gallery plate"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[500px] border border-[#4d4d4d] bg-black/50 text-[#ffffff] transition-colors hover:border-white disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center gap-2" aria-label="Gallery plate indicators">
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => stepTo(idx)}
              aria-label={`Jump to plate ${item.index}`}
              aria-current={idx === activeIndex ? 'true' : undefined}
              className={`h-2 rounded-[500px] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] ${
                idx === activeIndex
                  ? 'w-6 bg-[#ffffff]'
                  : 'w-2 bg-[#4d4d4d] hover:bg-[#c6c6c6]'
              }`}
            />
          ))}
        </div>

        <span
          data-testid="circular-active-indicator"
          className="font-label text-[12px] uppercase tracking-[0.18em] text-[#c6c6c6]"
        >
          {String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
        </span>
      </div>
    </div>
  );
}
