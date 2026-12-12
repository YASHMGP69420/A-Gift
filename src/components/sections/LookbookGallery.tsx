import { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Grid2x2, Orbit } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { GALLERY_ITEMS } from '../../data/gallery';
import type { GalleryItem } from '../../data/types';
import {
  SpiralTreeGallery,
  type SpiralTreeGalleryItem,
} from '../react-bits/SpiralTreeGallery';
import { ShinyText } from '../react-bits/ShinyText';
import { SplitText } from '../react-bits/SplitText';
import { TiltedCard } from '../react-bits/TiltedCard';
import { LookbookLightbox } from './LookbookLightbox';

type LookbookViewMode = 'spiral' | 'grid';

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
  const { prefersReducedMotion, setAccentOverride } = useTheme();
  const isHoverFine = useIsHoverFine();

  const [viewMode, setViewMode] = useState<LookbookViewMode>('spiral');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [isInView, setIsInView] = useState(false);
  const [activeSpiralAccent, setActiveSpiralAccent] = useState<string>(
    GALLERY_ITEMS[0]?.accentColor ?? '#E11D48',
  );

  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  }, [viewMode]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setIsInView(Boolean(entry?.isIntersecting));
      },
      { threshold: 0.15 },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (isInView && viewMode === 'spiral') {
      setAccentOverride(activeSpiralAccent);
    } else {
      setAccentOverride(null);
    }
  }, [activeSpiralAccent, isInView, setAccentOverride, viewMode]);

  useEffect(() => {
    return () => {
      setAccentOverride(null);
    };
  }, [setAccentOverride]);

  const returnFocusRef = useRef<HTMLElement | null>(null);

  const handleOpenFrame = (index: number, triggerElement: HTMLElement) => {
    returnFocusRef.current = triggerElement;
    setActiveIndex(index);
  };

  const handleSelectFrame = (
    frame: SpiralTreeGalleryItem,
    triggerElement: HTMLElement,
  ) => {
    const matchedIndex = GALLERY_ITEMS.findIndex((item) => item.id === frame.id);
    if (matchedIndex !== -1) {
      handleOpenFrame(matchedIndex, triggerElement);
    }
  };

  const handleActiveFrameChange = useCallback((frame: SpiralTreeGalleryItem) => {
    setActiveSpiralAccent(frame.accentColor);
  }, []);

  const handleCloseLightbox = () => {
    setActiveIndex(null);
  };

  return (
    <section
      ref={sectionRef}
      id="lookbook"
      aria-labelledby="lookbook-heading"
      className="relative overflow-x-clip px-4 py-10 md:px-8 md:py-12 lg:px-10 text-[#ffffff]"
    >
      <div className="relative w-full">
        {/* Section header + Spiral/Grid 500px pill toggle */}
        <div className="mb-6 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between md:mb-8">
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
              onClick={() => setViewMode('spiral')}
              aria-pressed={viewMode === 'spiral'}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-[500px] px-[18px] py-[4px] font-label text-[14px] font-bold uppercase tracking-[0.1em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] ${
                viewMode === 'spiral'
                  ? 'bg-[#343755] text-[#ffffff]'
                  : 'text-[#c6c6c6] hover:text-[#ffffff]'
              }`}
            >
              <Orbit className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Spiral</span>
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

        {/* Spiral Mode (SpiralTreeGallery) OR Grid Mode */}
        {viewMode === 'spiral' ? (
          <SpiralTreeGallery
            items={GALLERY_ITEMS}
            reducedMotion={prefersReducedMotion}
            onSelect={handleSelectFrame}
            onActiveFrameChange={handleActiveFrameChange}
          />
        ) : (
          <div
            data-testid="lookbook-grid"
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 md:gap-8"
          >
            {GALLERY_ITEMS.map((item, idx) => (
              <TiltedCard
                key={item.id}
                maxTilt={8}
                className="overflow-visible rounded-[12px]"
              >
                <button
                  type="button"
                  data-cursor="VIEW"
                  data-cursor-label={item.title}
                  onClick={(event) => handleOpenFrame(idx, event.currentTarget)}
                  aria-label={`Inspect ${item.title} (${item.shootDate})`}
                  className="group relative block w-full overflow-hidden rounded-[12px] border border-[#4d4d4d] bg-black/50 backdrop-blur-[4px] text-left transition-[transform,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-white/60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-primary)]"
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
                    <p className="mt-1 line-clamp-2 font-sans text-[14px] leading-[1.6] text-[#c6c6c6]">
                      {item.caption}
                    </p>
                  </div>
                </button>
              </TiltedCard>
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
