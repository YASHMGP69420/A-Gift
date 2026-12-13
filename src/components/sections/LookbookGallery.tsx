import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, Sparkles } from 'lucide-react';
import { useOptionalMotion } from '../../context/MotionContext';
import { useTheme } from '../../context/ThemeContext';
import { GALLERY_ITEMS } from '../../data/gallery';
import {
  FlexCarousel,
  type FlexCarouselItem,
  type FlexCarouselPreset,
} from '../react-bits/FlexCarousel';
import { ShinyText } from '../react-bits/ShinyText';
import { SplitText } from '../react-bits/SplitText';
import GlassSurface from '../react-bits/GlassSurface';
import GooeyNav from '../react-bits/GooeyNav';

const PRESET_OPTIONS: ReadonlyArray<{
  id: FlexCarouselPreset;
  label: string;
}> = [
  { id: 'liquid', label: 'Liquid' },
  { id: 'ribbon', label: 'Ribbon' },
  { id: 'vortex', label: 'Vortex' },
  { id: 'arch', label: 'Arch' },
];

export interface LookbookGalleryProps {
  suppressEffects?: boolean;
}

export function LookbookGallery({
  suppressEffects = false,
}: LookbookGalleryProps = {}) {
  const { prefersReducedMotion, setAccentOverride } = useTheme();
  const motionCtx = useOptionalMotion();
  const lenis = motionCtx?.lenis ?? null;

  const [preset, setPreset] = useState<FlexCarouselPreset>('liquid');
  const [isInView, setIsInView] = useState(false);
  const [activeAccent, setActiveAccent] = useState<string>(
    GALLERY_ITEMS[0]?.accentColor ?? '#E11D48',
  );

  const sectionRef = useRef<HTMLElement | null>(null);
  const hasSnappedRef = useRef(false);
  const skipSnapRef = useRef(false);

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
    if (isInView && !suppressEffects) {
      setAccentOverride(activeAccent);
    } else {
      setAccentOverride(null);
    }
  }, [activeAccent, isInView, setAccentOverride, suppressEffects]);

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

  // Smoothly align the Lookbook section when scrolling pauses while partially in view
  useEffect(() => {
    if (prefersReducedMotion || suppressEffects || typeof window === 'undefined') {
      return;
    }

    let snapTimer = 0;

    const checkSnap = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;

      if (rect.bottom <= 0 || rect.top >= vh) {
        hasSnappedRef.current = false;
        skipSnapRef.current = false;
        return;
      }

      if (skipSnapRef.current || hasSnappedRef.current) {
        return;
      }

      // Only gently align Lookbook when entering from above; never yank the
      // user back up once they are scrolling down toward Selected Works.
      const enteringFromAbove =
        rect.top > 18 &&
        rect.top < vh * 0.48 &&
        rect.bottom > vh * 0.45;

      if (enteringFromAbove) {
        hasSnappedRef.current = true;
        if (lenis) {
          lenis.scrollTo(el, { offset: 0, duration: 0.65 });
        } else {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    };

    const onScroll = () => {
      window.clearTimeout(snapTimer);
      snapTimer = window.setTimeout(checkSnap, 170);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.clearTimeout(snapTimer);
      window.removeEventListener('scroll', onScroll);
    };
  }, [lenis, prefersReducedMotion, suppressEffects]);

  const handleScrollPastLookbook = useCallback(() => {
    skipSnapRef.current = true;
    hasSnappedRef.current = true;
    const nextTarget =
      document.getElementById('projects') ??
      (sectionRef.current?.nextElementSibling as HTMLElement | null);
    if (!nextTarget) return;

    if (lenis) {
      lenis.scrollTo(nextTarget, { duration: 1.0 });
    } else {
      nextTarget.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [lenis]);

  return (
    <section
      ref={sectionRef}
      id="lookbook"
      aria-labelledby="lookbook-heading"
      className="relative z-10 overflow-x-clip pt-4 pb-12 md:pt-5 md:pb-16 text-[#ffffff]"
    >
      {/* Dimmed theater backdrop across the entire Lookbook section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, transparent 0%, rgba(0, 0, 0, 0.72) 12%, rgba(0, 0, 0, 0.72) 88%, transparent 100%)',
        }}
      />
      <div className="relative z-10 w-full">
        <div className="relative z-20 mb-0 flex flex-col gap-4 px-4 sm:flex-row sm:items-end sm:justify-between md:px-8 lg:px-10">
          <div className="translate-y-4 md:translate-y-6">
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
            <div className="inline-flex w-fit items-center gap-2 rounded-[500px] border border-white/15 bg-black/55 px-4 py-2 font-label text-[11px] font-semibold uppercase tracking-[0.18em] text-[#c6c6c6] backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-accent-soft" aria-hidden="true" />
              <span>{String(GALLERY_ITEMS.length).padStart(2, '0')} PLATES</span>
            </div>

            <GlassSurface
              width="fit-content"
              height="auto"
              borderRadius={999}
              borderWidth={0.07}
              blur={10}
              opacity={0.92}
              displace={0.5}
              backgroundOpacity={0.36}
              saturation={1.25}
              distortionScale={-120}
              redOffset={0}
              greenOffset={8}
              blueOffset={16}
              style={{ overflow: 'visible' }}
              className="border border-white/20 px-1 py-0.5 shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
            >
              <GooeyNav
                ariaLabel="Lookbook lens preset"
                theme="dark"
                size="sm"
                frame={false}
                activeIndex={Math.max(
                  0,
                  PRESET_OPTIONS.findIndex((o) => o.id === preset),
                )}
                onChange={(idx) => {
                  const chosen = PRESET_OPTIONS[idx];
                  if (chosen) setPreset(chosen.id);
                }}
                particleCount={12}
                spread={42}
                animationTime={520}
                className="font-label text-[10px] font-semibold uppercase tracking-[0.15em]"
                itemClassName="!px-3.5 !py-1.5 min-h-[34px]"
                items={PRESET_OPTIONS.map((option) => ({
                  label: option.label,
                }))}
              />
            </GlassSurface>
          </div>
        </div>

        <div
          className="relative -mt-4 md:-mt-8 h-[80dvh] min-h-[520px] w-full"
          style={{
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent 0%, black 7%, black 93%, transparent 100%)',
            maskImage:
              'linear-gradient(to bottom, transparent 0%, black 7%, black 93%, transparent 100%)',
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-y-12 inset-x-0 transition-all duration-700"
            style={{
              background: `radial-gradient(ellipse 46% 42% at 50% 50%, ${activeAccent}10 0%, transparent 70%)`,
            }}
          />
          <FlexCarousel
            items={flexItems}
            preset={preset}
            intro="rise"
            cardHeight={0.56}
            gap={18}
            radius={10}
            squeeze={0.2}
            focusOnClick
            captions
            captureWheel
            pauseInit={suppressEffects}
            onChange={handleCarouselChange}
          />
        </div>

        <div className="pointer-events-none relative z-20 -mt-12 flex justify-end px-4 pb-2 md:-mt-14 md:px-8 lg:px-10">
          <div className="pointer-events-auto">
            <GlassSurface
              width="fit-content"
              height="auto"
              borderRadius={999}
              borderWidth={0.07}
              blur={10}
              opacity={0.92}
              displace={0.45}
              backgroundOpacity={0.44}
              saturation={1.25}
              distortionScale={-120}
              redOffset={0}
              greenOffset={8}
              blueOffset={16}
              className="border border-white/25 px-1 py-0.5 shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
            >
              <button
                type="button"
                aria-label="Scroll past Lookbook to Selected Works"
                onClick={handleScrollPastLookbook}
                className="inline-flex min-h-[36px] items-center gap-2 rounded-[500px] px-3.5 py-1.5 font-label text-[10px] font-semibold uppercase tracking-[0.16em] text-white/90 transition-colors hover:text-[#ffffff]"
              >
                <span>Next · Selected Works</span>
                <ArrowDown className="h-3.5 w-3.5 text-accent-soft" aria-hidden="true" />
              </button>
            </GlassSurface>
          </div>
        </div>
      </div>
    </section>
  );
}
