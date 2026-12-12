import { useRef, useState, type FocusEvent } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowDown, Pause, Play, Sparkles } from 'lucide-react';
import { useMode } from '../../context/ModeContext';
import { useOptionalMotion } from '../../context/MotionContext';
import { useTheme } from '../../context/ThemeContext';
import { BIRTHDAY_DATA } from '../../data/birthday';
import { PROFILE } from '../../data/profile';
import { BlurText } from '../react-bits/BlurText';
import { Magnet } from '../react-bits/Magnet';
import { SplitText } from '../react-bits/SplitText';

gsap.registerPlugin(ScrollTrigger);

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function HeroStage() {
  const { isBirthdayMode } = useMode();
  const motionCtx = useOptionalMotion();
  const lenis = motionCtx?.lenis ?? null;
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

  const prefersReducedMotion = Boolean(useReducedMotion());
  const [failedLookIds, setFailedLookIds] = useState<Record<string, boolean>>({});
  const sectionRef = useRef<HTMLElement | null>(null);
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
      <div className="relative flex-1 min-h-[calc(100dvh-2rem)] md:min-h-[calc(100dvh-3rem)] flex flex-col justify-between overflow-hidden">

        {/* Edge-pinned header */}
        <header className="relative z-20 flex items-center justify-between gap-4 p-4 md:p-6">
          <span className="font-label text-[11px] font-normal uppercase tracking-[0.18em] text-[#ffffff]">
            {PROFILE.brandMark}
          </span>

          <div className="flex items-center gap-3 md:gap-4">
            <nav
              aria-label="Primary sections"
              className="hidden md:flex items-center gap-2"
            >
              {[
                { href: '#projects', label: 'Works' },
                { href: '#lookbook', label: 'Lookbook' },
                { href: '#contact', label: 'Connect' },
              ].map((item, idx) => (
                <div key={item.href} className="inline-flex items-center gap-2">
                  {idx > 0 && (
                    <span aria-hidden="true" className="text-[#808080] text-xs select-none">
                      ·
                    </span>
                  )}
                  <a
                    href={item.href}
                    onClick={(event) => {
                      if (lenis) {
                        event.preventDefault();
                        lenis.scrollTo(item.href);
                      }
                    }}
                    className="inline-flex items-center rounded-[5px] border-2 border-white/60 px-[6px] py-[1px] font-label text-[11px] font-normal uppercase tracking-[0.12em] text-[#ffffff] hover:border-white hover:bg-white/10 transition-[opacity,border-color,background-color] duration-300 ease-out focus-visible:outline-1 focus-visible:outline-white/60"
                  >
                    {item.label}
                  </a>
                </div>
              ))}
            </nav>

            <span className="inline-flex items-center gap-2 rounded-[500px] border border-[#4d4d4d] bg-black/50 backdrop-blur-[4px] px-[14px] py-[3px] font-label text-[11px] font-normal uppercase tracking-[0.16em] text-[#ffffff]">
              {isBirthdayMode ? (
                <Sparkles className="h-3.5 w-3.5 text-accent-soft" aria-hidden="true" />
              ) : (
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-accent"
                />
              )}
              <span>{isBirthdayMode ? BIRTHDAY_DATA.editionBadge : 'REGULAR'}</span>
            </span>
          </div>
        </header>

        {/* Centered Portal Portrait Frame floating in #000000 void */}
        <div
          ref={portraitContainerRef}
          className="mx-auto my-auto relative w-[min(76vw,380px)] md:w-[min(42vw,440px)] aspect-[4/5] rounded-t-[500px] rounded-b-[12px] md:rounded-full overflow-hidden border border-[#4d4d4d] bg-black/50 ring-1 ring-[var(--accent-primary)]/45"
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
                className="absolute inset-0 h-full w-full object-cover object-[50%_18%] select-none"
              />
            )}
          </AnimatePresence>

          {/* Subtle portal rim vignette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 z-10"
            style={{
              background:
                'linear-gradient(to top, rgba(0, 0, 0, 0.65) 0%, transparent 100%)',
            }}
          />
        </div>

        {/* Bottom Editorial Overlay */}
        <div className="relative z-20 mt-auto flex flex-col gap-6 p-4 md:p-6">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            {/* Headline & Subtitle */}
            <div className="max-w-4xl">
              <SplitText
                as="h1"
                text={headline}
                scrollTrigger={false}
                className="font-display text-[clamp(36px,6.5vw,88px)] font-bold uppercase tracking-[-0.03em] leading-[0.95] text-[#ffffff]"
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
              <div className="hidden md:flex items-center gap-3 font-label text-[11px] font-normal uppercase tracking-[0.18em] text-[#c6c6c6]">
                <span>{PROFILE.role}</span>
                <span aria-hidden="true">·</span>
                <span>{activeLook.dressColorName}</span>
              </div>

              <div
                role="group"
                aria-label="Editorial look switcher"
                className="inline-flex flex-nowrap items-center gap-1 whitespace-nowrap rounded-[500px] border border-[#4d4d4d] bg-black/50 backdrop-blur-[4px] px-3 py-1.5"
              >
                {looks.map((look, index) => {
                  const isActive = index === activeLookIndex;
                  return (
                    <Magnet key={look.id} maxPull={8}>
                      <button
                        type="button"
                        data-cursor={look.title}
                        onClick={() => selectLook(index)}
                        aria-label={`Select look ${look.index}: ${look.title}`}
                        aria-pressed={isActive}
                        className={`relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-2 font-label text-[12px] font-bold uppercase tracking-[0.16em] transition-colors duration-200 ease-out focus-visible:outline-2 focus-visible:outline-accent-soft rounded-[500px] ${
                          isActive
                            ? 'bg-[#343755] text-[#ffffff]'
                            : 'text-[#c6c6c6] hover:text-[#ffffff]'
                        }`}
                      >
                        <span>{look.index}</span>
                        {isActive && (
                          <span
                            aria-hidden="true"
                            className="absolute bottom-1.5 left-3 right-3 h-[2px] overflow-hidden bg-white/20 rounded-[500px]"
                          >
                            {isAutoAdvanceActive && !prefersReducedMotion ? (
                              <motion.span
                                key={`${look.id}-progress`}
                                initial={{ scaleX: 0 }}
                                animate={{ scaleX: 1 }}
                                transition={{ duration: 2, ease: 'linear' }}
                                style={{ transformOrigin: 'left center' }}
                                className="block h-full w-full bg-accent"
                              />
                            ) : (
                              <span className="block h-full w-full bg-accent" />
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
                href="#lookbook"
                aria-label="Explore Lookbook"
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
