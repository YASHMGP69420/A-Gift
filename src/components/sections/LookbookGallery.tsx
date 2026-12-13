import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'motion/react';
import { Sparkles } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { GALLERY_ITEMS } from '../../data/gallery';
import {
  FlexCarousel,
  type FlexCarouselItem,
  type FlexCarouselPreset,
} from '../react-bits/FlexCarousel';
import { ShinyText } from '../react-bits/ShinyText';
import { SplitText } from '../react-bits/SplitText';

const PRESET_OPTIONS: ReadonlyArray<{
  id: FlexCarouselPreset;
  label: string;
}> = [
  { id: 'liquid', label: 'Liquid' },
  { id: 'ribbon', label: 'Ribbon' },
  { id: 'vortex', label: 'Vortex' },
  { id: 'arch', label: 'Arch' },
];

export function LookbookGallery() {
  const { prefersReducedMotion, setAccentOverride } = useTheme();

  const [preset, setPreset] = useState<FlexCarouselPreset>('liquid');
  const [isInView, setIsInView] = useState(false);
  const [activeAccent, setActiveAccent] = useState<string>(
    GALLERY_ITEMS[0]?.accentColor ?? '#E11D48',
  );

  const sectionRef = useRef<HTMLElement | null>(null);

  const flexItems: FlexCarouselItem[] = useMemo(
    () =>
      GALLERY_ITEMS.map((item) => ({
        src: item.imageUrl,
        alt: item.imageAlt,
        title: item.title,
        subtitle: `${item.lookTitle} · ${item.shootDate}`,
      })),
    [],
  );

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
      setAccentOverride(activeAccent);
    } else {
      setAccentOverride(null);
    }
  }, [activeAccent, isInView, setAccentOverride]);

  useEffect(() => {
    return () => {
      setAccentOverride(null);
    };
  }, [setAccentOverride]);

  const handleCarouselChange = useCallback((index: number) => {
    const nextColor = GALLERY_ITEMS[index]?.accentColor;
    if (nextColor) {
      setActiveAccent(nextColor);
    }
  }, []);

  return (
    <section
      ref={sectionRef}
      id="lookbook"
      aria-labelledby="lookbook-heading"
      className="relative overflow-x-clip px-4 py-10 md:px-8 md:py-12 lg:px-10 text-[#ffffff]"
    >
      <div className="relative w-full">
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

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex w-fit items-center gap-2 rounded-[500px] border border-[#4d4d4d] bg-black/70 px-4 py-2 font-label text-[11px] font-semibold uppercase tracking-[0.18em] text-[#c6c6c6]">
              <Sparkles className="h-3.5 w-3.5 text-accent-soft" aria-hidden="true" />
              <span>{String(GALLERY_ITEMS.length).padStart(2, '0')} PLATES</span>
            </div>

            <div
              role="group"
              aria-label="Lookbook lens preset"
              className="inline-flex items-center rounded-[500px] border border-[#4d4d4d] bg-black/70 p-1"
            >
              {PRESET_OPTIONS.map((option) => {
                const isSelected = preset === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setPreset(option.id)}
                    className={`relative min-h-[34px] rounded-[500px] px-3.5 py-1 font-label text-[10px] font-semibold uppercase tracking-[0.15em] transition-colors ${
                      isSelected
                        ? 'text-[#ffffff]'
                        : 'text-[#c6c6c6] hover:text-[#ffffff]'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="lookbook-preset-pill"
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : { type: 'spring', stiffness: 360, damping: 30 }
                        }
                        aria-hidden="true"
                        className="absolute inset-0 rounded-[500px] bg-[#343755]"
                      />
                    )}
                    <span className="relative z-10">{option.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="relative h-[68dvh] min-h-[460px] max-h-[720px] w-full overflow-hidden rounded-[16px] border border-[#4d4d4d]/70 bg-black/45">
          <FlexCarousel
            items={flexItems}
            preset={preset}
            intro="rise"
            cardHeight={0.58}
            gap={14}
            radius={8}
            squeeze={0.2}
            focusOnClick
            captions
            onChange={handleCarouselChange}
          />
        </div>
      </div>
    </section>
  );
}
