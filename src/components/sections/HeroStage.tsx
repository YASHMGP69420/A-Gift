import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowDown, PartyPopper, Pause, Play, Sparkles } from 'lucide-react';
import { useMode } from '../../context/ModeContext';
import { useOptionalMotion } from '../../context/MotionContext';
import { useTheme } from '../../context/ThemeContext';
import { BIRTHDAY_DATA } from '../../data/birthday';
import { PROFILE } from '../../data/profile';
import { fireEditorialConfetti } from '../../services/editorialConfetti';
import { BlurText } from '../react-bits/BlurText';
import { BuntingGarland } from '../react-bits/BuntingGarland';
import { FloralHeroText } from '../birthday/FloralHeroText';
import GlassSurface from '../react-bits/GlassSurface';
import GooeyNav from '../react-bits/GooeyNav';
import { LiquidDrag, type LiquidDragTransitionFrame } from '../react-bits/LiquidDrag';
import { Magnet } from '../react-bits/Magnet';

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
  } = useTheme();

  const prefersReducedMotion = Boolean(useReducedMotion());
  const [failedLookIds, setFailedLookIds] = useState<Record<string, boolean>>({});
  const sectionRef = useRef<HTMLElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const portraitContainerRef = useRef<HTMLDivElement | null>(null);
  const headlineWrapRef = useRef<HTMLDivElement | null>(null);
  const layerARef = useRef<HTMLDivElement | null>(null);
  const layerBRef = useRef<HTMLDivElement | null>(null);
  const prevMetaRef = useRef<{ slideA: number; slideB: number; active: boolean }>({
    slideA: activeLookIndex,
    slideB: activeLookIndex,
    active: false,
  });
  const settledFromWipeRef = useRef(false);
  const [transitionMeta, setTransitionMeta] = useState({
    slideA: activeLookIndex,
    slideB: activeLookIndex,
    active: false,
  });
  const [isFrameHovered, setIsFrameHovered] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(max-width: 767px)').matches
      : false,
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }
    const mql = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsMobileViewport(mql.matches);
    sync();
    mql.addEventListener('change', sync);
    return () => mql.removeEventListener('change', sync);
  }, []);

  // Pause auto-advance only while the intro is active.
  // Pointer hover is visual-only; scroll movement can place the hero beneath a
  // stationary cursor and must never leave the photo rotation stuck.
  useEffect(() => {
    if (introActive) {
      setHoverPaused(true);
      return () => setHoverPaused(false);
    }
    return undefined;
  }, [introActive, setHoverPaused]);

  const handleFramePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || event.pointerType !== 'mouse') return;
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    el.style.setProperty('--hud-x', `${x.toFixed(1)}px`);
    el.style.setProperty('--hud-y', `${y.toFixed(1)}px`);
  };

  const handleFramePointerEnter = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse') {
      setIsFrameHovered(true);
    }
  };

  const handleFramePointerLeave = () => {
    setIsFrameHovered(false);
  };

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
        force3D: true,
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

  const handleImageError = (lookId: string) => {
    setFailedLookIds((prev) => ({ ...prev, [lookId]: true }));
  };

  useEffect(() => {
    if (!prevMetaRef.current.active) {
      prevMetaRef.current = {
        slideA: activeLookIndex,
        slideB: activeLookIndex,
        active: false,
      };
      settledFromWipeRef.current = false;
      setTransitionMeta((prev) =>
        prev.slideA === activeLookIndex &&
        prev.slideB === activeLookIndex &&
        !prev.active
          ? prev
          : { slideA: activeLookIndex, slideB: activeLookIndex, active: false },
      );
    }
  }, [activeLookIndex]);

  const handleTransitionFrame = useCallback(
    (frame: LiquidDragTransitionFrame) => {
      const prev = prevMetaRef.current;
      if (
        prev.slideA !== frame.slideA ||
        prev.slideB !== frame.slideB ||
        prev.active !== frame.active
      ) {
        if (prev.active && !frame.active && frame.slideA !== prev.slideA) {
          settledFromWipeRef.current = true;
        } else if (frame.active) {
          settledFromWipeRef.current = false;
        }
        prevMetaRef.current = {
          slideA: frame.slideA,
          slideB: frame.slideB,
          active: frame.active,
        };
        setTransitionMeta({
          slideA: frame.slideA,
          slideB: frame.slideB,
          active: frame.active,
        });
      }

      const layerA = layerARef.current;
      const layerB = layerBRef.current;

      if (prefersReducedMotion || !frame.active) {
        if (layerA) {
          layerA.style.transform = '';
          layerA.style.clipPath = '';
          layerA.style.opacity = '';
        }
        if (layerB) {
          layerB.style.visibility = 'hidden';
          layerB.style.opacity = '0';
          layerB.style.transform = '';
          layerB.style.clipPath = '';
        }
        return;
      }

      const prog = Math.min(1, Math.max(0, frame.progress));
      const speed = Math.min(3, Math.max(-3, frame.velocity));
      const tSmooth = Math.min(1, Math.min(prog, 1 - prog) / 0.18);
      const amount = tSmooth * tSmooth * (3 - 2 * tSmooth);

      const stageWidth =
        frameRef.current?.offsetWidth ||
        headlineWrapRef.current?.offsetWidth ||
        720;
      // Match React Bits LiquidDrag title offset (0.2422 * stageWidth) + subtle tilt
      const maxShift = Math.max(140, Math.min(stageWidth * 0.2422, 340));
      const txA = -prog * maxShift;
      const txB = (1 - prog) * maxShift;
      const rotA = -prog * 3.2;
      const rotB = (1 - prog) * 3.2;
      const skewDeg = Math.max(-8, Math.min(8, -speed * 2.8 * amount));
      const tiltY = (frame.pointerY - 0.5) * 10 * amount;

      if (layerA) {
        layerA.style.transformOrigin = 'left center';
        layerA.style.transform = `translate3d(${txA.toFixed(2)}px, ${tiltY.toFixed(2)}px, 0) rotate(${rotA.toFixed(2)}deg) skewX(${skewDeg.toFixed(2)}deg)`;
        layerA.style.clipPath = '';
        layerA.style.opacity = String(Math.max(0, 1 - prog * 1.15));
      }
      if (layerB) {
        layerB.style.visibility = 'visible';
        layerB.style.transformOrigin = 'left center';
        layerB.style.transform = `translate3d(${txB.toFixed(2)}px, ${tiltY.toFixed(2)}px, 0) rotate(${rotB.toFixed(2)}deg) skewX(${skewDeg.toFixed(2)}deg)`;
        layerB.style.clipPath = '';
        layerB.style.opacity = String(Math.max(0, Math.min(1, prog * 1.15 - 0.15)));
      }
    },
    [prefersReducedMotion],
  );

  const liquidSlides = useMemo(
    () =>
      looks.map((look) => ({
        id: look.id,
        src:
          isMobileViewport && look.mobileImageUrl
            ? look.mobileImageUrl
            : look.imageUrl,
        alt: look.imageAlt,
        objectPosition:
          isMobileViewport && look.mobileObjectPosition
            ? look.mobileObjectPosition
            : (look.objectPosition ?? 'center center'),
        rightAnchored: !isMobileViewport && Boolean(look.rightAnchored),
      })),
    [looks, isMobileViewport],
  );

  const headline = isBirthdayMode
    ? `Happy Birthday,\n${PROFILE.name}!`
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
              Portfolio visuals are currently unavailable.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const hasImageError = Boolean(failedLookIds[activeLook.id]);
  const activeImageUrl =
    isMobileViewport && activeLook.mobileImageUrl
      ? activeLook.mobileImageUrl
      : activeLook.imageUrl;
  const desktopObjectPos = activeLook.objectPosition ?? 'center center';
  const mobileObjectPos =
    isMobileViewport && activeLook.mobileObjectPosition
      ? activeLook.mobileObjectPosition
      : desktopObjectPos.replace(/^center\b/i, '85%');

  return (
    <section
      ref={sectionRef}
      aria-label="Hero Stage"
      style={{ overflowAnchor: 'none' }}
      className="relative min-h-dvh text-ink p-3 pb-24 sm:p-4 sm:pb-24 md:p-6 md:pb-12 flex flex-col overflow-x-clip"
    >
      {/* Ambient Light-Leak Bleed behind Hero Frame & flowing into Marquee */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 -top-4 -bottom-36 z-0 overflow-x-clip [contain:layout_paint] [transform:translateZ(0)] transition-opacity duration-1000 ease-out ${
          introActive ? 'opacity-0' : 'opacity-100'
        }`}
        style={{
          WebkitMaskImage:
            'radial-gradient(ellipse 92% 84% at 50% 42%, black 46%, transparent 96%)',
          maskImage:
            'radial-gradient(ellipse 92% 84% at 50% 42%, black 46%, transparent 96%)',
        }}
      >
        {!hasImageError && !isMobileViewport && (
          <AnimatePresence mode="sync">
            <motion.img
              key={`${activeLook.id}-glow`}
              src={activeImageUrl}
              alt=""
              decoding="async"
              initial={{ opacity: 0 }}
              animate={{ opacity: introColorized ? 0.52 : 0.24 }}
              exit={{ opacity: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.8,
                ease: EDITORIAL_EASE,
              }}
              style={{
                '--hero-object-pos-desktop': desktopObjectPos,
                '--hero-object-pos-mobile': mobileObjectPos,
              } as React.CSSProperties}
              className={`hero-portrait-img absolute inset-0 h-full w-full scale-110 object-cover blur-[56px] saturate-150 select-none will-change-transform [transform:translateZ(0)] transition-[filter] duration-1000 ${
                introColorized ? 'grayscale-0' : 'grayscale'
              }`}
            />
          </AnimatePresence>
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 transition-opacity duration-1000"
          style={{
            background: isMobileViewport
              ? `radial-gradient(ellipse 90% 80% at 50% 42%, ${activeLook.palette.accentPrimary}47 0%, ${activeLook.palette.accentSecondary}24 46%, transparent 80%)`
              : `radial-gradient(ellipse 84% 78% at 50% 48%, ${activeLook.palette.accentPrimary}2E 0%, ${activeLook.palette.accentSecondary}14 48%, transparent 80%)`,
          }}
        />
      </div>

      <div
        ref={frameRef}
        style={{
          touchAction: 'pan-y pinch-zoom',
          boxShadow: introActive
            ? 'none'
            : `0 0 72px -18px ${activeLook.palette.accentPrimary}38`,
        }}
        onPointerMove={handleFramePointerMove}
        onPointerEnter={handleFramePointerEnter}
        onPointerLeave={handleFramePointerLeave}
        className={`hero-stage-frame group/hud relative z-10 flex-1 rounded-[18px] border flex flex-col justify-between overflow-visible transition-[box-shadow,border-color] duration-700 ${
          isBirthdayMode
            ? 'border-[#F3E5AB]/25 hover:border-[#F3E5AB]/40'
            : 'border-white/[0.12] hover:border-white/[0.2]'
        }`}
      >
        {/* Cursor-reactive glass specular edge sheen (Regular Mode) or warm celebration rim glow (Birthday Mode) */}
        {!isBirthdayMode && !introActive && !prefersReducedMotion && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 z-20 rounded-[18px] p-[1px] transition-opacity duration-500 ${
              isFrameHovered ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              background: `radial-gradient(360px circle at var(--hud-x, 50%) var(--hud-y, 50%), ${activeLook.palette.accentSecondary}88, ${activeLook.palette.accentPrimary}33 45%, transparent 72%)`,
              WebkitMask:
                'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
              WebkitMaskComposite: 'xor',
              maskComposite: 'exclude',
            }}
          />
        )}
        {isBirthdayMode ? (
          <>
            <Sparkles
              aria-hidden="true"
              className="pointer-events-none absolute bottom-3 left-3 z-20 h-3.5 w-3.5 text-[#F3E5AB]/45 hidden md:block"
            />
            <Sparkles
              aria-hidden="true"
              className="pointer-events-none absolute bottom-3 right-3 z-20 h-3.5 w-3.5 text-[#FDA4AF]/45 hidden md:block"
            />
          </>
        ) : (
          <>
            {/* Curved architectural corner highlights */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 h-5 w-5 rounded-tl-[18px] border-t border-l border-accent/45 z-20 transition-colors duration-500"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 h-5 w-5 rounded-tr-[18px] border-t border-r border-accent/45 z-20 transition-colors duration-500"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-0 h-5 w-5 rounded-bl-[18px] border-b border-l border-accent/45 z-20 transition-colors duration-500"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 right-0 h-5 w-5 rounded-br-[18px] border-b border-r border-accent/45 z-20 transition-colors duration-500"
            />
          </>
        )}

        {/* Festive swaying bunting flags along the top edge in 01/07 Birthday Mode */}
        {isBirthdayMode && (
          <BuntingGarland palette={activeLook.palette} visible={!introActive} />
        )}

        {/* Edge-pinned header (hidden on <768px where MobileTopNav already renders SM) */}
        <header
          className={`relative z-20 hidden md:flex items-center justify-between gap-3 p-4 md:p-6 transition-opacity duration-700 ease-out ${
            introActive ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <span className="font-label text-xs font-semibold uppercase tracking-[0.18em] text-[#ffffff]">
            {PROFILE.brandMark}
          </span>
          <span className="h-8" aria-hidden="true" />
        </header>

        {/* Portrait Canvas: full-bleed backdrop from top to SCROLL cue */}
        <div
          ref={portraitContainerRef}
          className="hero-portrait-frame absolute inset-0 rounded-[18px] overflow-hidden will-change-transform [transform:translateZ(0)]"
        >
          {hasImageError ? (
            <motion.div
              key={`${activeLook.id}-fallback`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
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
                Media unavailable — displaying fallback frame.
              </p>
            </motion.div>
          ) : (
            <LiquidDrag
              slides={liquidSlides}
              activeIndex={activeLookIndex}
              onIndexChange={selectLook}
              onImageError={handleImageError}
              onTransitionFrame={handleTransitionFrame}
              dragTargetRef={frameRef}
              showArrows={false}
              prefersReducedMotion={prefersReducedMotion}
              introColorized={introColorized}
            />
          )}

          {/* Bottom gradient scrim for razor-sharp typography over any dress color */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] md:h-1/2 z-10 bg-gradient-to-t from-black/82 via-black/38 to-transparent md:from-black/58 md:via-transparent"
          />
        </div>

        {/* Bottom Editorial Overlay */}
        <div
          className={`relative z-20 mt-auto flex flex-col gap-4 md:gap-6 p-4 md:p-6 transition-opacity duration-700 ease-out ${
            introActive ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <div className="flex flex-col gap-4 md:gap-6 md:flex-col md:items-start lg:flex-row lg:items-end lg:justify-between">
            {/* Headline & Subtitle */}
            <div
              className={`min-w-0 flex-1 ${
                isBirthdayMode ? 'max-w-5xl cursor-pointer' : 'max-w-4xl'
              }`}
              data-cursor={isBirthdayMode ? 'CELEBRATE' : undefined}
            >
              {(() => {
                const headlineClassName = `font-display font-black uppercase tracking-[-0.02em] ${
                  isBirthdayMode
                    ? 'leading-[0.96] text-[clamp(36px,8.6vw,132px)] md:text-[clamp(44px,6.5vw,76px)] lg:text-[clamp(36px,8.6vw,132px)]'
                    : 'leading-[0.86] text-[clamp(38px,9.5vw,136px)] md:text-[clamp(48px,7.2vw,84px)] lg:text-[clamp(38px,9.5vw,136px)]'
                }`;
                return (
                  <div ref={headlineWrapRef} className="relative">
                    <div ref={layerARef} className="relative will-change-transform">
                      <FloralHeroText
                        key={isBirthdayMode ? 'birthday-head' : 'regular-head'}
                        text={headline}
                        activeLook={looks[transitionMeta.slideA] ?? activeLook}
                        introActive={introActive}
                        prefersReducedMotion={prefersReducedMotion}
                        regrowOnLookChange={!settledFromWipeRef.current}
                        className={headlineClassName}
                        onCelebrateClick={
                          isBirthdayMode
                            ? () =>
                                fireEditorialConfetti(
                                  activeLook.palette,
                                  prefersReducedMotion,
                                  'entry',
                                )
                            : undefined
                        }
                      />
                    </div>
                    <div
                      ref={layerBRef}
                      className="pointer-events-none absolute inset-0 will-change-transform"
                      style={{ visibility: 'hidden', opacity: 0 }}
                    >
                      <FloralHeroText
                        key={isBirthdayMode ? 'birthday-head-next' : 'regular-head-next'}
                        text={headline}
                        activeLook={looks[transitionMeta.slideB] ?? activeLook}
                        introActive={introActive}
                        prefersReducedMotion={prefersReducedMotion}
                        isDecorative
                        className={headlineClassName}
                      />
                    </div>
                  </div>
                );
              })()}
              <BlurText
                key={isBirthdayMode ? 'birthday-sub' : 'regular-sub'}
                as="p"
                text={subtitle}
                immediate={!introActive}
                className="relative z-30 mt-5 md:mt-6 font-serif text-[16px] leading-[1.88] text-[#c6c6c6] [text-shadow:0_2px_10px_rgba(0,0,0,0.65)]"
              />
            </div>

            {/* Right Metadata & 500px Pill Look Switcher */}
            <div className="relative z-30 flex flex-col items-start md:items-end gap-3">
              <div className="hidden md:flex items-center gap-3 font-label text-[11px] font-normal uppercase tracking-[0.18em] text-[#c6c6c6]">
                <span>{PROFILE.role}</span>
                <span aria-hidden="true">·</span>
                <span>{activeLook.dressColorName}</span>
              </div>

              <GlassSurface
                width="fit-content"
                height="auto"
                borderRadius={999}
                borderWidth={0.07}
                blur={10}
                opacity={0.92}
                displace={0.5}
                backgroundOpacity={0.44}
                saturation={1.25}
                distortionScale={-120}
                redOffset={0}
                greenOffset={8}
                blueOffset={16}
                style={{ overflow: 'visible' }}
                className="border border-white/20 px-2 py-0.5 shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
              >
                <div
                  role="group"
                  aria-label="Editorial look switcher"
                  className="inline-flex flex-nowrap items-center gap-1 whitespace-nowrap"
                >
                  <GooeyNav
                    ariaLabel="Look selector"
                    theme="dark"
                    size="sm"
                    frame={false}
                    activeIndex={activeLookIndex}
                    onChange={(idx) => selectLook(idx)}
                    particleCount={18}
                    spread={64}
                    animationTime={520}
                    gooeyness={0.78}
                    wobble={0.72}
                    className="[&_.gooey-nav__list]:flex-nowrap"
                    itemClassName="min-h-[48px] min-w-[48px] md:min-h-[44px] md:min-w-[44px] justify-center !px-2.5 !py-0 font-label text-[13px] md:text-[12px] font-bold uppercase tracking-[0.16em]"
                    items={looks.map((look) => ({
                      label: look.index,
                      ariaLabel: `Select look ${look.index}: ${look.title}`,
                      dataCursor: look.title,
                    }))}
                  />

                  <span
                    aria-hidden="true"
                    className="mx-1 h-4 w-px bg-[#4d4d4d]"
                  />

                  <div className="hidden sm:flex flex-col items-center px-2">
                    <div className="w-[138px] truncate text-center font-label text-[11px] font-normal uppercase tracking-[0.18em] text-[#c6c6c6]">
                      {activeLook.title}
                    </div>
                    <div
                      aria-hidden="true"
                      className="mt-1 block h-[1.5px] w-[138px] overflow-hidden rounded-full bg-white/10"
                    >
                      <motion.div
                        key={`${activeLook.id}-${isAutoAdvanceActive ? 'live' : 'paused'}`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: isAutoAdvanceActive ? 1 : 0.25 }}
                        transition={{
                          duration: isAutoAdvanceActive ? 3 : 0.2,
                          ease: 'linear',
                        }}
                        style={{ transformOrigin: 'left' }}
                        className="h-full w-full bg-accent-soft"
                      />
                    </div>
                  </div>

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
                      className="inline-flex min-h-[48px] min-w-[48px] md:min-h-[44px] md:min-w-[44px] items-center justify-center rounded-[500px] text-[#c6c6c6] hover:text-[#ffffff] transition-colors duration-200 ease-out focus-visible:outline-2 focus-visible:outline-accent-soft"
                    >
                      {isManuallyPaused ? (
                        <Play className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Pause className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </Magnet>

                  {isBirthdayMode && (
                    <>
                      <span
                        aria-hidden="true"
                        className="mx-0.5 h-4 w-px bg-[#4d4d4d]"
                      />
                      <Magnet maxPull={8}>
                        <button
                          type="button"
                          data-cursor="POP"
                          onClick={() =>
                            fireEditorialConfetti(
                              activeLook.palette,
                              prefersReducedMotion,
                              'entry',
                            )
                          }
                          aria-label="Pop celebration confetti"
                          className="inline-flex min-h-[48px] min-w-[48px] md:min-h-[44px] md:min-w-[44px] items-center justify-center gap-1.5 rounded-[500px] px-2.5 font-label text-[12px] md:text-[11px] font-bold uppercase tracking-[0.14em] text-accent-soft hover:text-[#ffffff] transition-colors duration-200 ease-out focus-visible:outline-2 focus-visible:outline-accent-soft"
                        >
                          <PartyPopper className="h-3.5 w-3.5" aria-hidden="true" />
                          <span className="hidden sm:inline">Pop</span>
                        </button>
                      </Magnet>
                    </>
                  )}
                </div>
              </GlassSurface>
            </div>
          </div>

          {/* Scroll Cue */}
          <div className="relative z-30 flex items-center justify-between pt-2 border-t border-[#4d4d4d]">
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
                className="inline-flex min-h-[48px] md:min-h-0 md:py-1 items-center gap-2 font-label text-[12px] md:text-[11px] font-normal uppercase tracking-[0.18em] text-[#c6c6c6] hover:text-[#ffffff] transition-colors duration-200 ease-out focus-visible:outline-2 focus-visible:outline-accent-soft"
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
