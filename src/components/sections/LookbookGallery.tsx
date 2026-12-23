import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useOptionalMotion } from '../../context/MotionContext';
import { useTheme } from '../../context/ThemeContext';
import { GALLERY_ITEMS } from '../../data/gallery';
import {
  FlexCarousel,
  type FlexCarouselItem,
  type FlexCarouselPreset,
} from '../react-bits/FlexCarousel';
import { ScrollReveal } from '../react-bits/ScrollReveal';
import { ShinyText } from '../react-bits/ShinyText';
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
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});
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
      document.documentElement.setAttribute('data-lookbook-active', 'true');
    } else {
      setAccentOverride(null);
      document.documentElement.removeAttribute('data-lookbook-active');
    }
  }, [activeAccent, isInView, setAccentOverride, suppressEffects]);

  useEffect(() => {
    return () => {
      setAccentOverride(null);
      document.documentElement.removeAttribute('data-lookbook-active');
    };
  }, [setAccentOverride]);

  const handleCarouselChange = useCallback((index: number) => {
    setActiveIndex(index);
    const nextColor = GALLERY_ITEMS[index]?.accentColor;
    if (nextColor) {
      setActiveAccent(nextColor);
    }
  }, []);

  const activeItem = GALLERY_ITEMS[activeIndex] ?? GALLERY_ITEMS[0];

  const handleScrollPastLookbook = useCallback(() => {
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
      {/* Subtle theater backdrop + feathered blurred light leak from the centered plate */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, black 24%, black 76%, transparent 100%)',
          maskImage:
            'linear-gradient(to bottom, transparent 0%, black 24%, black 76%, transparent 100%)',
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background: 'rgba(0, 0, 0, 0.36)',
          }}
        />
        {activeItem && !suppressEffects && (
          <div
            className="absolute inset-0"
            style={{
              WebkitMaskImage:
                'radial-gradient(ellipse 135% 120% at 50% 52%, black 38%, transparent 100%)',
              maskImage:
                'radial-gradient(ellipse 135% 120% at 50% 52%, black 38%, transparent 100%)',
            }}
          >
            <AnimatePresence mode="sync">
              <motion.img
                key={activeItem.id}
                src={activeItem.imageUrl}
                alt=""
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.42 }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.75,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="absolute inset-0 h-full w-full scale-110 object-cover object-[50%_28%] blur-[26px] saturate-150 brightness-110 select-none will-change-transform [transform:translateZ(0)] [contain:layout_paint]"
              />
            </AnimatePresence>
          </div>
        )}
      </div>
      <div className="relative z-10 w-full">
        <ScrollReveal
          as="div"
          mode="enter"
          effect="fade"
          duration={0.75}
          baseOpacity={0.12}
          baseRotation={2.5}
          enableBlur
          blurStrength={4}
        >
          <div className="relative z-20 mb-0 flex flex-col gap-4 px-5 sm:flex-row sm:items-end sm:justify-between md:px-8 lg:px-10">
            <div className="translate-y-4 md:translate-y-6">
              <span className="inline-flex items-center gap-1.5 font-label text-[11px] font-normal uppercase tracking-[0.2em] text-[#F3E5AB]/90">
                <Sparkles className="h-3 w-3 text-[#FDA4AF]" aria-hidden="true" />
                <ShinyText text="Editorial Plates" />
              </span>
              <h2
                id="lookbook-heading"
                className="mt-2 font-display text-[clamp(44px,7vw,112px)] font-bold uppercase leading-[0.9] tracking-[-0.03em]"
              >
                <ShinyText
                  text="Lookbook"
                  color="#b5b5b5"
                  shineColor="#ffffff"
                  speed={2}
                  shineWidth={54}
                  softness={0.95}
                  trigger="loop"
                  glow={0.5}
                  yoyo
                  followPointer
                />
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex w-fit items-center gap-2 rounded-[500px] border border-white/15 bg-black/55 px-4 py-2 font-label text-[11px] font-semibold uppercase tracking-[0.18em] text-[#c6c6c6] backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-accent-soft" aria-hidden="true" />
                <span>{String(GALLERY_ITEMS.length).padStart(2, '0')} PLATES</span>
              </div>

              <div className="hidden lg:block">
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
                  refraction={false}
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
          </div>
        </ScrollReveal>

        <div
          data-testid="lookbook-mobile-rail"
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-pl-5 px-5 pt-6 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:scroll-pl-8 md:gap-5 md:px-8 lg:hidden"
        >
          {GALLERY_ITEMS.map((item, idx) => {
            const isSelected = activeIndex === idx;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleCarouselChange(idx)}
                className={`group relative aspect-[4/5] w-[78vw] max-w-[340px] shrink-0 snap-start overflow-hidden rounded-[14px] border bg-black text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:w-[44vw] md:max-w-[380px] ${
                  isSelected
                    ? 'border-accent/80 ring-1 ring-accent/40'
                    : 'border-[#4d4d4d] hover:border-white/50'
                }`}
              >
                {failedIds[item.id] ? (
                  <div className="flex h-full w-full items-center justify-center bg-[#141416] p-5 text-center font-sans text-xs text-[#c6c6c6]">
                    Media unavailable — displaying fallback frame.
                  </div>
                ) : (
                  <img
                    src={item.imageUrl}
                    alt={item.imageAlt}
                    loading="lazy"
                    onError={() =>
                      setFailedIds((prev) => ({ ...prev, [item.id]: true }))
                    }
                    className="h-full w-full object-cover object-[50%_22%]"
                  />
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/92 via-black/50 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col gap-1.5 p-4">
                  <div className="flex items-center justify-between gap-2 font-label text-[11px] md:text-[10px] uppercase tracking-[0.18em] text-[#d4d4d4]">
                    <span className="font-semibold text-accent-soft">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>{item.shootDate}</span>
                  </div>
                  <h3 className="font-display text-2xl font-bold uppercase leading-[0.95] tracking-[-0.01em] text-[#ffffff]">
                    {item.title}
                  </h3>
                  <p className="font-label text-[11px] uppercase tracking-[0.14em] text-white/75">
                    {item.lookTitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <div
          className="lookbook-carousel-stage hidden lg:block relative -mt-4 md:-mt-8 w-full"
          style={{
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)',
            maskImage:
              'linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)',
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-y-16 inset-x-0 transition-all duration-700"
            style={{
              background: `radial-gradient(ellipse 96% 88% at 50% 50%, ${activeAccent}1a 0%, transparent 88%)`,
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
            liquid={0}
            autoplay
            interval={2.5}
            focusOnClick
            captions
            captureWheel
            pauseInit={suppressEffects}
            onChange={handleCarouselChange}
          />
        </div>

        <div className="pointer-events-none relative z-20 mt-6 flex justify-end px-5 pb-2 md:px-8 lg:-mt-14 lg:px-10">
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
              refraction={false}
              className="border border-white/25 px-1 py-0.5 shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
            >
              <button
                type="button"
                aria-label="Scroll past Lookbook to Selected Works"
                onClick={handleScrollPastLookbook}
                className="inline-flex min-h-[48px] md:min-h-[44px] lg:min-h-[36px] items-center gap-2 rounded-[500px] px-3.5 py-1.5 font-label text-[12px] md:text-[10px] font-semibold uppercase tracking-[0.16em] text-white/90 transition-colors hover:text-[#ffffff]"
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
