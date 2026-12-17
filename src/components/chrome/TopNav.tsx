import { useEffect, useRef, useState } from 'react';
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
  const navWrapRef = useRef<HTMLDivElement | null>(null);
  const [measuredNavWidth, setMeasuredNavWidth] = useState<number>(336);

  useEffect(() => {
    const syncViewportWidth = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', syncViewportWidth, { passive: true });
    return () => window.removeEventListener('resize', syncViewportWidth);
  }, []);

  useEffect(() => {
    const el = navWrapRef.current;
    if (!el) return undefined;
    const measure = () => {
      const w = el.offsetWidth;
      if (w > 0) setMeasuredNavWidth(w);
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isBirthdayMode, viewportWidth]);

  const { scrollY } = useScroll();
  const rawProgress = useTransform(scrollY, [0, 140], [0, 1], { clamp: true });
  const smooth = useSpring(
    rawProgress,
    prefersReducedMotion
      ? { stiffness: 1000, damping: 100 }
      : { stiffness: 160, damping: 26, mass: 0.6 },
  );

  useMotionValueEvent(smooth, 'change', (latest) => {
    const shouldShow = latest > 0.28;
    setShowSideChrome((prev) => (prev === shouldShow ? prev : shouldShow));
  });

  const isMobileViewport = viewportWidth < 768;
  const isNarrowViewport = viewportWidth < 380;
  const headerPaddingX = isNarrowViewport ? 4 : isMobileViewport ? 8 : 24;
  const pillInset = isMobileViewport ? 10 : 28;
  const pillPadX = isNarrowViewport ? 10 : isMobileViewport ? 14 : 22;
  const badgeWidth = isBirthdayMode ? (isNarrowViewport ? 76 : isMobileViewport ? 88 : 114) : 0;
  const badgeGap = isBirthdayMode ? (isNarrowViewport ? 6 : 10) : 0;
  const rawPillWidth = measuredNavWidth + badgeWidth + badgeGap + pillPadX * 2;
  const baseWidth = Math.min(Math.max(viewportWidth - pillInset * 2, 240), rawPillWidth);
  const leftSlotWidth = isNarrowViewport ? 0 : isMobileViewport ? 44 : 120;
  const rightSlotWidth = isBirthdayMode
    ? isNarrowViewport
      ? 80
      : isMobileViewport
        ? 94
        : 140
    : isNarrowViewport
      ? 0
      : isMobileViewport
        ? 44
        : 140;
  const barHeight = 64;
  const pillVInset = isMobileViewport ? 11 : 13;
  const headerY = useTransform(smooth, [0, 1], [isMobileViewport ? 0 : 15, 0]);
  const backdropClip = useTransform(smooth, (v) => {
    const inv = 1 - v;
    const tb = (inv * pillVInset).toFixed(2);
    const r = (inv * pillInset).toFixed(2);
    const l = `calc((100% - ${baseWidth}px - ${pillInset}px) * ${inv.toFixed(4)})`;
    const rad = (inv * 999).toFixed(1);
    return `inset(${tb}px ${r}px ${tb}px ${l} round ${rad}px)`;
  });
  const backgroundColor = useTransform(
    smooth,
    [0, 1],
    ['rgba(0, 0, 0, 0.45)', 'rgba(0, 0, 0, 0.68)'],
  );
  const borderOpacity = useTransform(smooth, [0, 1], [0.16, 0.08]);
  const leftSlotOpacity = useTransform(smooth, [0.25, 0.85], [0, 1]);
  const leftSlotX = useTransform(smooth, [0.25, 0.85], [-10, 0]);
  const naturalNavCenter =
    headerPaddingX +
    leftSlotWidth +
    Math.max(0, viewportWidth - headerPaddingX * 2 - leftSlotWidth - rightSlotWidth) / 2;
  const pillNavCenter = isBirthdayMode
    ? viewportWidth - pillInset - pillPadX - badgeWidth - badgeGap - measuredNavWidth / 2
    : viewportWidth - pillInset - baseWidth / 2;
  const navShiftMax = Math.max(0, pillNavCenter - naturalNavCenter);
  const navShiftX = useTransform(smooth, [0, 1], [navShiftMax, 0]);
  const rightSlotShift = -(pillInset + pillPadX - headerPaddingX);
  const rightSlotX = useTransform(smooth, [0, 1], [rightSlotShift, 0]);

  return (
    <div
      className={`fixed top-0 inset-x-0 z-30 pointer-events-none flex justify-end pt-[env(safe-area-inset-top)] transition-opacity duration-700 ease-out ${
        introActive ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <motion.header
        aria-label="Primary navigation"
        style={{
          y: headerY,
          height: barHeight,
          contain: 'layout style',
        }}
        className="pointer-events-none relative flex w-full items-center justify-between px-2 overflow-visible max-[380px]:px-1 md:px-6 will-change-transform"
      >
        <motion.span
          aria-hidden="true"
          style={{
            clipPath: backdropClip,
            backgroundColor,
          }}
          className="pointer-events-none absolute inset-0 -z-10 backdrop-blur-md [transform:translateZ(0)] will-change-[clip-path,background-color]"
        />
        <motion.span
          aria-hidden="true"
          style={{
            opacity: borderOpacity,
          }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-white -z-10"
        />
        <motion.div
          style={{
            width: leftSlotWidth,
            opacity: leftSlotOpacity,
            x: leftSlotX,
          }}
          className={`flex items-center overflow-hidden shrink-0 ${
            showSideChrome ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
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

        <motion.div
          ref={navWrapRef}
          style={{ x: navShiftX }}
          className="pointer-events-auto flex items-center shrink-0 will-change-transform"
        >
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
        </motion.div>

        <motion.div
          style={{ width: `${rightSlotWidth}px`, x: rightSlotX }}
          className="pointer-events-auto flex items-center justify-end overflow-hidden shrink-0 will-change-transform"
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
