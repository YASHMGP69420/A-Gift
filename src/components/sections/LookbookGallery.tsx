import { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Orbit } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { GALLERY_ITEMS } from '../../data/gallery';
import {
  SpiralTreeGallery,
  type SpiralTreeGalleryItem,
} from '../react-bits/SpiralTreeGallery';
import { ShinyText } from '../react-bits/ShinyText';
import { SplitText } from '../react-bits/SplitText';
import { LookbookLightbox } from './LookbookLightbox';

export function LookbookGallery() {
  const { prefersReducedMotion, setAccentOverride } = useTheme();

  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [isInView, setIsInView] = useState(false);
  const [activeSpiralAccent, setActiveSpiralAccent] = useState<string>(
    GALLERY_ITEMS[0]?.accentColor ?? '#E11D48',
  );

  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  }, []);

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
    if (isInView) {
      setAccentOverride(activeSpiralAccent);
    } else {
      setAccentOverride(null);
    }
  }, [activeSpiralAccent, isInView, setAccentOverride]);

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
        {/* Clean minimal editorial header — z-20 keeps header strictly above spinning cards */}
        <div className="relative z-20 mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between md:mb-8">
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

          <div className="inline-flex w-fit items-center gap-2 rounded-[500px] border border-[#4d4d4d] bg-black/70 px-4 py-2 font-label text-[11px] font-semibold uppercase tracking-[0.18em] text-[#c6c6c6]">
            <Orbit className="h-3.5 w-3.5 text-accent-soft" aria-hidden="true" />
            <span>
              {String(GALLERY_ITEMS.length).padStart(2, '0')} PLATES · MORPHING SPIRAL
            </span>
          </div>
        </div>

        <SpiralTreeGallery
          items={GALLERY_ITEMS}
          reducedMotion={prefersReducedMotion}
          onSelect={handleSelectFrame}
          onActiveFrameChange={handleActiveFrameChange}
        />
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
