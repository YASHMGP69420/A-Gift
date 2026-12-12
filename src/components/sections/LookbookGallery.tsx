import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { motion } from 'motion/react';
import { Grid2x2, Move } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { GALLERY_ITEMS } from '../../data/gallery';
import type { GalleryItem } from '../../data/types';
import { ShinyText } from '../react-bits/ShinyText';
import { SplitText } from '../react-bits/SplitText';
import { LookbookLightbox } from './LookbookLightbox';

type LookbookViewMode = 'spatial' | 'grid';

const HOVER_FINE_QUERY = '(hover: hover) and (pointer: fine)';

function useIsHoverFine(): boolean {
  const [isHoverFine, setIsHoverFine] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return false;
    }
    return window.matchMedia(HOVER_FINE_QUERY).matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return;
    }

    const mql = window.matchMedia(HOVER_FINE_QUERY);
    setIsHoverFine(mql.matches);

    const handleChange = (event: MediaQueryListEvent) => {
      setIsHoverFine(event.matches);
    };

    mql.addEventListener?.('change', handleChange);
    return () => {
      mql.removeEventListener?.('change', handleChange);
    };
  }, []);

  return isHoverFine;
}

function getAspectClass(aspect: GalleryItem['aspect']): string {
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

export function LookbookGallery() {
  const { prefersReducedMotion } = useTheme();
  const isHoverFine = useIsHoverFine();

  const [viewMode, setViewMode] = useState<LookbookViewMode>('spatial');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const constraintsRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef(false);
  const dragResetTimerRef = useRef<number | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    return () => {
      if (dragResetTimerRef.current !== null) {
        window.clearTimeout(dragResetTimerRef.current);
      }
    };
  }, []);

  const handleDragStart = () => {
    if (dragResetTimerRef.current !== null) {
      window.clearTimeout(dragResetTimerRef.current);
      dragResetTimerRef.current = null;
    }
    isDraggingRef.current = true;
  };

  const handleDragEnd = () => {
    dragResetTimerRef.current = window.setTimeout(() => {
      isDraggingRef.current = false;
      dragResetTimerRef.current = null;
    }, 0);
  };

  const handleOpenFrame = (
    index: number,
    event: MouseEvent<HTMLButtonElement>,
  ) => {
    if (isDraggingRef.current) {
      return;
    }
    returnFocusRef.current = event.currentTarget;
    setActiveIndex(index);
  };

  const handleCloseLightbox = () => {
    setActiveIndex(null);
  };

  return (
    <section
      id="lookbook"
      aria-labelledby="lookbook-heading"
      className="relative overflow-hidden px-5 py-24 md:px-12 md:py-36 text-[#ffffff]"
    >
      <div className="relative mx-auto max-w-[1344px]">
        {/* Section header + Spatial/Grid toggle pill */}
        <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between md:mb-14">
          <div>
            <span className="font-label text-[11px] font-normal uppercase tracking-[0.2em]">
              <ShinyText text="Editorial Plates" />
            </span>
            <h2 id="lookbook-heading" className="mt-2">
              <SplitText
                text="Lookbook"
                as="span"
                className="block font-display text-[clamp(44px,7vw,112px)] font-bold uppercase leading-[0.9] tracking-[-0.03em] text-[#ffffff]"
              />
            </h2>
          </div>

          <div
            role="group"
            aria-label="Lookbook view mode"
            className="inline-flex w-fit items-center rounded-[500px] border border-[#4d4d4d] bg-black/50 p-1 backdrop-blur-[4px]"
          >
            <button
              type="button"
              onClick={() => setViewMode('spatial')}
              aria-pressed={viewMode === 'spatial'}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-[500px] px-[18px] py-[4px] font-label text-[14px] font-bold uppercase tracking-[0.1em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] ${
                viewMode === 'spatial'
                  ? 'bg-[#343755] text-[#ffffff]'
                  : 'text-[#c6c6c6] hover:text-[#ffffff]'
              }`}
            >
              <Move className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Spatial</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-pressed={viewMode === 'grid'}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-[500px] px-[18px] py-[4px] font-label text-[14px] font-bold uppercase tracking-[0.1em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] ${
                viewMode === 'grid'
                  ? 'bg-[#343755] text-[#ffffff]'
                  : 'text-[#c6c6c6] hover:text-[#ffffff]'
              }`}
            >
              <Grid2x2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Grid</span>
            </button>
          </div>
        </div>

        {/* Spatial Mode: Desktop Draggable Canvas OR Mobile Touch Snap Deck */}
        {viewMode === 'spatial' ? (
          isHoverFine ? (
            <div
              ref={constraintsRef}
              data-testid="lookbook-spatial-stage"
              className="relative overflow-hidden rounded-[12px] border border-[#4d4d4d] bg-black/50 backdrop-blur-[4px] px-[28px] py-8 lg:py-12"
            >
              <div className="mb-6 flex items-center justify-between font-label text-[11px] uppercase tracking-[0.18em] text-[#c6c6c6]">
                <span>Drag frames to arrange · Click to inspect</span>
                <span>{GALLERY_ITEMS.length} Plates</span>
              </div>

              <div className="grid grid-cols-2 gap-8 lg:grid-cols-3 lg:gap-12">
                {GALLERY_ITEMS.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    drag={!prefersReducedMotion}
                    dragConstraints={constraintsRef}
                    dragElastic={0.12}
                    onDragStart={handleDragStart}
                    onDragEnd={handleDragEnd}
                    data-cursor="DRAG"
                    data-testid={`spatial-frame-${item.id}`}
                    initial={
                      prefersReducedMotion
                        ? false
                        : {
                            x: item.spatial.x * 4,
                            y: item.spatial.y * 3,
                            rotate: item.spatial.rotate,
                          }
                    }
                    whileDrag={prefersReducedMotion ? undefined : { scale: 1.03, zIndex: 20 }}
                    className="group relative cursor-grab active:cursor-grabbing"
                  >
                    <button
                      type="button"
                      onClick={(event) => handleOpenFrame(idx, event)}
                      aria-label={`Inspect ${item.title} (${item.shootDate})`}
                      className="relative block w-full overflow-hidden rounded-[12px] border border-[#4d4d4d] bg-black/50 backdrop-blur-[4px] text-left transition-transform duration-300 ease-out group-hover:-translate-y-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-primary)]"
                    >
                      <div className={`w-full overflow-hidden ${getAspectClass(item.aspect)}`}>
                        <img
                          src={item.imageUrl}
                          alt={item.imageAlt}
                          draggable={false}
                          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        />
                      </div>

                      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100">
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
                        <p className="mt-1 line-clamp-2 font-serif text-[16px] leading-[1.88] text-[#c6c6c6]">
                          {item.caption}
                        </p>
                      </div>
                    </button>
                  </motion.div>
                ))}
              </div>
            </div>
          ) : (
            <div
              data-testid="lookbook-touch-deck"
              className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-4 -mx-4 px-4"
            >
              {GALLERY_ITEMS.map((item, idx) => (
                <div
                  key={item.id}
                  className="w-[82vw] max-w-sm shrink-0 snap-center"
                >
                  <button
                    type="button"
                    onClick={(event) => handleOpenFrame(idx, event)}
                    aria-label={`Inspect ${item.title} (${item.shootDate})`}
                    className="group relative block w-full overflow-hidden rounded-[12px] border border-[#4d4d4d] bg-black/50 backdrop-blur-[4px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
                  >
                    <div className={`w-full overflow-hidden ${getAspectClass(item.aspect)}`}>
                      <img
                        src={item.imageUrl}
                        alt={item.imageAlt}
                        draggable={false}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-4 opacity-100">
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
                      <p className="mt-1 line-clamp-2 font-serif text-[16px] leading-[1.88] text-[#c6c6c6]">
                        {item.caption}
                      </p>
                    </div>
                  </button>
                </div>
              ))}
            </div>
          )
        ) : (
          /* Grid Mode */
          <div
            data-testid="lookbook-grid"
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 md:gap-8"
          >
            {GALLERY_ITEMS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                data-cursor="VIEW"
                data-cursor-label={item.title}
                onClick={(event) => handleOpenFrame(idx, event)}
                aria-label={`Inspect ${item.title} (${item.shootDate})`}
                className="group relative block w-full overflow-hidden rounded-[12px] border border-[#4d4d4d] bg-black/50 backdrop-blur-[4px] text-left transition-transform duration-300 ease-out hover:-translate-y-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-primary)]"
              >
                <div className={`w-full overflow-hidden ${getAspectClass(item.aspect)}`}>
                  <img
                    src={item.imageUrl}
                    alt={item.imageAlt}
                    draggable={false}
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                </div>

                <div
                  className={`pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/88 via-black/55 to-transparent p-4 transition-opacity duration-300 ${
                    isHoverFine
                      ? 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
                      : 'opacity-100'
                  }`}
                >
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
                  <p className="mt-1 line-clamp-2 font-serif text-[16px] leading-[1.88] text-[#c6c6c6]">
                    {item.caption}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <LookbookLightbox
        items={GALLERY_ITEMS}
        activeIndex={activeIndex}
        onClose={handleCloseLightbox}
        onSelectIndex={setActiveIndex}
        returnFocusRef={returnFocusRef}
      />
    </section>
  );
}
