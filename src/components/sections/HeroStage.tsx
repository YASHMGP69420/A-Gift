import { useEffect, useRef, useState, type FocusEvent } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowDown, Pause, Play } from 'lucide-react';
import { useMode } from '../../context/ModeContext';
import { useOptionalMotion } from '../../context/MotionContext';
import { getSelectionForeground, useTheme } from '../../context/ThemeContext';
import { BIRTHDAY_DATA } from '../../data/birthday';
import { PROFILE } from '../../data/profile';
import { BlurText } from '../react-bits/BlurText';
import { CircularText } from '../react-bits/CircularText';
import { Crosshair } from '../react-bits/Crosshair';
import { Magnet } from '../react-bits/Magnet';
import { SplitText } from '../react-bits/SplitText';

gsap.registerPlugin(ScrollTrigger);

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface HeroStageProps {
  introActive?: boolean;
  introColorized?: boolean;
}

export function HeroStage({
  introActive = false,
  introColorized = true,
}: HeroStageProps) {
  const { isBirthdayMode } = useMode();
  const lenis = useOptionalMotion()?.lenis ?? null;
  const {
    looks,
    activeLook,
    activeLookIndex,
    isManuallyPaused,
    isAutoAdvanceActive,
    selectLook,
    togglePause,
    setHoverPaused,
    setFocusPaused,
  } = useTheme();

  useEffect(() => {
    if (introActive) {
      setHoverPaused(true);
      return () => setHoverPaused(false);
    }
    return undefined;
  }, [introActive, setHoverPaused]);

  const prefersReducedMotion = Boolean(useReducedMotion());
  const [failedLookIds, setFailedLookIds] = useState<Record<string, boolean>>({});
  const sectionRef = useRef<HTMLElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const portraitContainerRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      if (
        prefersReducedMotion ||
        !portraitContainerRef.current ||
        !sectionRef.current
      ) {
        return;
      }

      const isFinePointer =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(pointer: fine)').matches;

      if (!isFinePointer) {
        return;
      }

      gsap.to(portraitContainerRef.current, {
        yPercent: 10,
        scale: 1.04,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion] },
  );

  const handleBlurCapture = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setFocusPaused(false);
    }
  };

  const handleImageError = (lookId: string) => {
    setFailedLookIds((prev) => ({ ...prev, [lookId]: true }));
  };

  const headline = isBirthdayMode
    ? `Happy Birthday, ${PROFILE.name}!`
    : PROFILE.name;

  const subtitle = isBirthdayMode
    ? BIRTHDAY_DATA.heroSubtitle
    : `${PROFILE.subtitle} · ${PROFILE.city} · ${PROFILE.availability}`;

  if (!activeLook) {
    return (
      <section
        aria-label="Hero Stage"
        className="min-h-dvh text-ink p-4 md:p-6 flex flex-col"
      >
        <div className="relative flex-1 border border-[rgba(250,248,245,0.14)] flex flex-col justify-between p-4 md:p-6">
          <header className="flex items-center justify-between">
            <span className="font-label text-xs font-semibold uppercase tracking-[0.18em] text-ink">
              {PROFILE.brandMark}
            </span>
            <span className="font-label text-xs font-semibold uppercase tracking-[0.18em] text-ink/80 border border-accent/50 px-2 py-1">
              {isBirthdayMode ? BIRTHDAY_DATA.editionBadge : 'REGULAR'}
            </span>
          </header>

          <div className="my-auto max-w-lg">
            <h1 className="font-display text-[clamp(36px,6vw,72px)] leading-none font-normal text-ink">
              No looks configured
            </h1>
            <p className="mt-4 font-sans text-base text-ink/80 leading-relaxed">
              Add at least one look entry in src/data/looks.ts to render the Hero Stage.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const hasImageError = Boolean(failedLookIds[activeLook.id]);

  return (
    <section
      ref={sectionRef}
      aria-label="Hero Stage"
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onFocusCapture={() => setFocusPaused(true)}
      onBlurCapture={handleBlurCapture}
      className="min-h-dvh text-ink p-4 md:p-6 flex flex-col overflow-x-clip"
    >
      <div
        ref={frameRef}
        className="relative flex-1 min-h-[calc(100dvh-2rem)] md:min-h-[calc(100dvh-3rem)] border border-[rgba(250,248,245,0.14)] flex flex-col justify-between overflow-hidden"
      >
        {!introActive && (
          <Crosshair
            containerRef={frameRef}
            color={`${activeLook.palette.accentPrimary}38`}
          />
        )}
        {/* Corner architectural hairlines */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 h-4 w-4 border-t border-l border-accent/30 z-20"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 h-4 w-4 border-t border-r border-accent/30 z-20"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 h-4 w-4 border-b border-l border-accent/30 z-20"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-0 h-4 w-4 border-b border-r border-accent/30 z-20"
        />

        {/* Edge-pinned header (top-right pill & 01/07 badge are rendered continuously by TopNav) */}
        <header
          className={`relative z-20 flex items-center justify-between gap-3 p-4 md:p-6 transition-opacity duration-700 ease-out ${
            introActive ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <span className="font-label text-xs font-semibold uppercase tracking-[0.18em] text-[#ffffff]">
            {PROFILE.brandMark}
          </span>
          <span className="h-8" aria-hidden="true" />
        </header>

        {/* Portrait Canvas: mobile 62dvh portrait-first, desktop full-bleed backdrop */}
        <div
          ref={portraitContainerRef}
          data-cursor="INSPECT"
          data-cursor-variant="lens"
          className="relative h-[62dvh] md:absolute md:inset-0 md:h-auto overflow-hidden"
        >
          <AnimatePresence mode="sync">
            {hasImageError ? (
              <motion.div
                key={`${activeLook.id}-fallback`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.8,
                  ease: EDITORIAL_EASE,
                }}
                className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center"
                style={{
                  background:
                    'radial-gradient(circle at 50% 35%, var(--accent-primary) 0%, #000000 72%)',
                }}
              >
                <span className="font-display text-6xl md:text-7xl font-bold tracking-widest text-[#ffffff]">
                  {PROFILE.brandMark}
                </span>
                <span className="mt-2 font-label text-xs uppercase tracking-[0.18em] text-accent-soft">
                  {activeLook.title}
                </span>
                <p
                  role="status"
                  className="mt-4 max-w-md rounded-[12px] border border-[#EF4444]/70 bg-black/60 px-3 py-2 font-serif text-xs text-[#ffffff]"
                >
                  Portrait failed to load — displaying curated fallback frame and palette. Check image URL in src/data/looks.ts.
                </p>
              </motion.div>
            ) : (
              <motion.img
                key={activeLook.id}
                src={activeLook.imageUrl}
                alt={activeLook.imageAlt}
                onError={() => handleImageError(activeLook.id)}
                initial={{
                  opacity: 0,
                  scale: prefersReducedMotion ? 1 : 1.03,
                }}
                animate={{
                  opacity: 1,
                  scale: 1,
                }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.8,
                  ease: EDITORIAL_EASE,
                }}
                className={`absolute inset-0 h-full w-full object-cover object-center select-none transition-[filter] duration-1000 ease-out ${
                  introColorized
                    ? 'grayscale-0 contrast-100 brightness-100'
                    : 'grayscale contrast-110 brightness-90'
                }`}
              />
            )}
          </AnimatePresence>

          {/* Bottom gradient scrim for razor-sharp typography over any dress color */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 z-10"
            style={{
              background:
                'linear-gradient(to top, rgba(0, 0, 0, 0.72) 0%, transparent 100%)',
            }}
          />
        </div>

        {/* Bottom Editorial Overlay */}
        <div
          className={`relative z-20 mt-auto flex flex-col gap-6 p-4 md:p-6 -mt-12 md:mt-auto transition-opacity duration-700 ease-out ${
            introActive ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            {/* Headline & Subtitle */}
            <div className="max-w-4xl">
              <SplitText
                key={isBirthdayMode ? 'birthday-head' : 'regular-head'}
                as="h1"
                text={headline}
                scrollTrigger={false}
                className={`font-display font-black uppercase leading-[0.86] tracking-[-0.02em] text-[#ffffff] ${
                  isBirthdayMode
                    ? 'text-[clamp(44px,8.5vw,122px)]'
                    : 'text-[clamp(56px,11vw,156px)]'
                }`}
              />
              <BlurText
                key={isBirthdayMode ? 'birthday-sub' : 'regular-sub'}
                as="p"
                text={subtitle}
                className="mt-4 font-serif text-[16px] leading-[1.88] text-[#c6c6c6]"
              />
            </div>

            {/* Right Metadata & 500px Pill Look Switcher */}
            <div className="flex flex-col items-start md:items-end gap-3">
              <CircularText
                text="SIPRA MOHANTY · 2026 · EDITION · "
                size={96}
                className="hidden lg:inline-flex text-ink/70"
              />
              <div className="hidden md:flex items-center gap-3 font-label text-[11px] font-normal uppercase tracking-[0.18em] text-[#c6c6c6]">
                <span>{PROFILE.role}</span>
                <span aria-hidden="true">·</span>
                <span>{activeLook.dressColorName}</span>
              </div>

              <div
                role="group"
                aria-label="Editorial look switcher"
                className="inline-flex flex-nowrap items-center gap-1 whitespace-nowrap rounded-[500px] border border-[#4d4d4d] bg-black/70 px-3 py-1.5"
              >
                {looks.map((look, index) => {
                  const isActive = index === activeLookIndex;
                  const lookAccent = look.palette.accentPrimary;
                  const lookContrastFg = getSelectionForeground(lookAccent);
                  return (
                    <Magnet key={look.id} maxPull={8}>
                      <button
                        type="button"
                        data-cursor={look.title}
                        onClick={() => selectLook(index)}
                        aria-label={`Select look ${look.index}: ${look.title}`}
                        aria-pressed={isActive}
                        style={
                          isActive
                            ? {
                                backgroundColor: lookAccent,
                                color: lookContrastFg,
                              }
                            : undefined
                        }
                        className={`relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-2.5 font-label text-[12px] font-bold uppercase tracking-[0.16em] transition-all duration-300 ease-out focus-visible:outline-2 focus-visible:outline-accent-soft rounded-[500px] ${
                          isActive
                            ? ''
                            : 'text-[#c6c6c6] hover:text-[#ffffff] hover:bg-white/10'
                        }`}
                      >
                        <span>{look.index}</span>
                        {isActive && (
                          <span
                            aria-hidden="true"
                            style={{ backgroundColor: `${lookContrastFg}33` }}
                            className="absolute bottom-1.5 left-3 right-3 h-[2px] overflow-hidden rounded-[500px]"
                          >
                            {isAutoAdvanceActive && !prefersReducedMotion ? (
                              <motion.span
                                key={`${look.id}-progress`}
                                initial={{ scaleX: 0 }}
                                animate={{ scaleX: 1 }}
                                transition={{ duration: 2, ease: 'linear' }}
                                style={{
                                  transformOrigin: 'left center',
                                  backgroundColor: lookContrastFg,
                                }}
                                className="block h-full w-full"
                              />
                            ) : (
                              <span
                                style={{ backgroundColor: lookContrastFg }}
                                className="block h-full w-full"
                              />
                            )}
                          </span>
                        )}
                      </button>
                    </Magnet>
                  );
                })}

                <span
                  aria-hidden="true"
                  className="mx-1 h-4 w-px bg-[#4d4d4d]"
                />

                <span className="hidden sm:inline-block px-2 font-label text-[11px] font-normal uppercase tracking-[0.18em] text-[#c6c6c6]">
                  {activeLook.title}
                </span>

                <Magnet maxPull={8}>
                  <button
                    type="button"
                    data-cursor={isManuallyPaused ? 'PLAY' : 'PAUSE'}
                    onClick={togglePause}
                    aria-label={
                      isManuallyPaused
                        ? 'Play look auto-advance'
                        : 'Pause look auto-advance'
                    }
                    aria-pressed={isManuallyPaused}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[500px] text-[#c6c6c6] hover:text-[#ffffff] transition-colors duration-200 ease-out focus-visible:outline-2 focus-visible:outline-accent-soft"
                  >
                    {isManuallyPaused ? (
                      <Play className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Pause className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </Magnet>
              </div>
            </div>
          </div>

          {/* Scroll Cue */}
          <div className="flex items-center justify-between pt-2 border-t border-[#4d4d4d]">
            <Magnet maxPull={10}>
              <a
                href={isBirthdayMode ? '#lookbook' : '#about'}
                onClick={(event) => {
                  const target = isBirthdayMode ? '#lookbook' : '#about';
                  event.preventDefault();
                  if (lenis) {
                    lenis.scrollTo(target, { duration: 1.15 });
                  } else {
                    document.querySelector(target)?.scrollIntoView({
                      behavior: prefersReducedMotion ? 'auto' : 'smooth',
                    });
                  }
                }}
                aria-label={
                  isBirthdayMode ? 'Explore Lookbook' : 'Explore About Me'
                }
                className="inline-flex items-center gap-2 font-label text-[11px] font-normal uppercase tracking-[0.18em] text-[#c6c6c6] hover:text-[#ffffff] transition-colors duration-200 ease-out focus-visible:outline-2 focus-visible:outline-accent-soft py-1"
              >
                <ArrowDown size={14} aria-hidden="true" />
                <span>SCROLL</span>
              </a>
            </Magnet>

            <span className="font-label text-[11px] font-normal uppercase tracking-[0.18em] text-[#808080]">
              {activeLook.index} / {String(looks.length).padStart(2, '0')}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
