import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { Sparkles } from 'lucide-react';
import { useMode } from '../../context/ModeContext';
import { useOptionalMotion } from '../../context/MotionContext';
import { BIRTHDAY_DATA } from '../../data/birthday';
import { PROFILE } from '../../data/profile';
import GooeyNav from '../react-bits/GooeyNav';
import { ShinyText } from '../react-bits/ShinyText';

interface TopNavProps {
  introActive?: boolean;
  onPolaroidRain?: () => void;
  polaroidActive?: boolean;
}

export function TopNav({
  introActive = false,
  onPolaroidRain,
  polaroidActive = false,
}: TopNavProps) {
  const { isBirthdayMode } = useMode();
  const navLinks = [
    { href: '#projects', label: 'Works' },
    isBirthdayMode
      ? { href: '#lookbook', label: 'Lookbook' }
      : { href: '#practice', label: 'Practice' },
    { href: '#contact', label: 'Connect' },
  ] as const;
  const motionCtx = useOptionalMotion();
  const lenis = motionCtx?.lenis ?? null;
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [showSideChrome, setShowSideChrome] = useState(false);
  const [activeNavIndex, setActiveNavIndex] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window === 'undefined' ? 1280 : window.innerWidth,
  );

  useEffect(() => {
    const syncViewportWidth = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', syncViewportWidth, { passive: true });
    return () => window.removeEventListener('resize', syncViewportWidth);
  }, []);

  const { scrollY } = useScroll();
  const rawProgress = useTransform(scrollY, [0, 140], [0, 1], { clamp: true });
  const smooth = useSpring(
    rawProgress,
    prefersReducedMotion
      ? { stiffness: 1000, damping: 100 }
      : { stiffness: 190, damping: 28, mass: 0.55 },
  );

  useMotionValueEvent(smooth, 'change', (latest) => {
    const shouldShow = latest > 0.28;
    setShowSideChrome((prev) => (prev === shouldShow ? prev : shouldShow));
  });

  const isMobileViewport = viewportWidth < 768;
  const isNarrowViewport = viewportWidth < 380;
  const baseWidth = isBirthdayMode
    ? isNarrowViewport
      ? 316
      : isMobileViewport
        ? 356
        : 472
    : isMobileViewport
      ? 286
      : 344;
  const clampedBase = `min(calc(100vw - 16px), ${baseWidth}px)`;
  const pillInset = isMobileViewport ? 12 : 28;
  const translateY = useTransform(smooth, [0, 1], [pillInset, 0]);
  const translateX = useTransform(smooth, [0, 1], [-pillInset, 0]);
  const width = useTransform(
    smooth,
    (v) => `calc(${clampedBase} + (100% - ${clampedBase}) * ${v.toFixed(4)})`,
  );
  const height = useTransform(smooth, [0, 1], [isMobileViewport ? 40 : 38, 64]);
  const borderRadius = useTransform(smooth, [0, 1], [999, 0]);
  const backgroundColor = useTransform(
    smooth,
    [0, 1],
    ['rgba(0, 0, 0, 0.45)', 'rgba(0, 0, 0, 0.68)'],
  );
  const borderColor = useTransform(
    smooth,
    [0, 1],
    ['rgba(255, 255, 255, 0.16)', 'rgba(255, 255, 255, 0.08)'],
  );
  const leftSlotWidth = useTransform(
    smooth,
    [0, 1],
    [0, isNarrowViewport ? 0 : isMobileViewport ? 44 : 120],
  );
  const leftSlotOpacity = useTransform(smooth, [0.25, 0.85], [0, 1]);
  const rightSlotWidth = useTransform(
    smooth,
    [0, 1],
    [
      isBirthdayMode
        ? isNarrowViewport
          ? 76
          : isMobileViewport
            ? 86
            : 128
        : 0,
      isBirthdayMode
        ? isNarrowViewport
          ? 80
          : isMobileViewport
            ? 94
            : 140
        : isNarrowViewport
          ? 0
          : isMobileViewport
            ? 44
            : 140,
    ],
  );

  return (
    <div
      className={`fixed top-0 inset-x-0 z-30 pointer-events-none flex justify-end pt-[env(safe-area-inset-top)] transition-opacity duration-700 ease-out ${
        introActive ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <motion.header
        aria-label="Primary navigation"
        style={{
          y: translateY,
          x: translateX,
          width,
          minWidth: clampedBase,
          maxWidth: '100%',
          height,
          borderRadius,
          backgroundColor,
          borderColor,
          contain: 'layout style',
        }}
        className="pointer-events-auto relative flex items-center justify-between border px-2 backdrop-blur-md overflow-visible will-change-[transform,width,height,border-radius] max-[380px]:px-1 md:px-6"
      >
        <motion.div
          style={{ width: leftSlotWidth, opacity: leftSlotOpacity }}
          className="flex items-center overflow-hidden shrink-0"
        >
          {showSideChrome && (
            <a
              href="#"
              data-cursor="TOP"
              onClick={(event) => {
                event.preventDefault();
                if (lenis) {
                  lenis.scrollTo(0, { duration: 1.15 });
                } else {
                  window.scrollTo({
                    top: 0,
                    behavior: prefersReducedMotion ? 'auto' : 'smooth',
                  });
                }
              }}
              className="font-label text-xs font-semibold uppercase tracking-[0.18em] text-[#ffffff] hover:text-accent-soft transition-colors whitespace-nowrap"
            >
              {PROFILE.brandMark}
            </a>
          )}
        </motion.div>

        <GooeyNav
          ariaLabel="Primary sections"
          theme="dark"
          size="sm"
          frame={false}
          activeIndex={activeNavIndex}
          onChange={(idx) => setActiveNavIndex(idx)}
          particleCount={14}
          spread={52}
          animationTime={540}
          className="font-label text-[11px] md:text-xs font-normal md:font-medium uppercase tracking-[0.14em] [&_.gooey-nav__list]:flex-nowrap"
          itemClassName="max-lg:min-h-[44px] max-lg:inline-flex max-lg:items-center !px-2 !py-1 max-[380px]:!px-1.5 md:!px-3.5 lg:!py-1"
          items={navLinks.map((item) => ({
            label: item.label,
            href: item.href,
            onClick: () => {
              if (lenis) {
                lenis.scrollTo(item.href, { duration: 1.15 });
              } else {
                document.querySelector(item.href)?.scrollIntoView({
                  behavior: prefersReducedMotion ? 'auto' : 'smooth',
                });
              }
            },
          }))}
        />

        <motion.div
          style={{ width: rightSlotWidth }}
          className="flex items-center justify-end overflow-hidden shrink-0 transition-[width] duration-300 ease-out"
        >
          <AnimatePresence initial={false}>
            {isBirthdayMode && (
              <motion.button
                key="edition-badge"
                type="button"
                data-cursor="POLAROID"
                aria-label="Trigger Polaroid Rain"
                aria-pressed={polaroidActive}
                onClick={onPolaroidRain}
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.9 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                className={`relative overflow-hidden inline-flex items-center gap-1.5 rounded-[500px] border max-lg:min-h-[44px] max-[380px]:px-2 max-[380px]:text-[9px] px-2.5 py-0.5 font-label text-[10px] font-semibold uppercase tracking-[0.14em] text-ink/95 whitespace-nowrap cursor-pointer transition-all duration-200 hover:scale-[1.03] hover:border-accent hover:bg-accent/25 focus-visible:outline-2 focus-visible:outline-accent-soft ${
                  polaroidActive
                    ? 'border-accent bg-accent/25 shadow-[0_0_20px_rgba(244,114,182,0.55)]'
                    : 'border-accent/80 bg-gradient-to-r from-black/55 via-white/[0.12] to-black/55 shadow-[0_0_14px_color-mix(in_srgb,var(--accent-primary)_35%,transparent)]'
                }`}
              >
                <Sparkles className="h-3 w-3 text-accent-soft shrink-0" aria-hidden="true" />
                <ShinyText text={BIRTHDAY_DATA.editionBadge} speedSec={3.2} />
              </motion.button>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.header>
    </div>
  );
}
