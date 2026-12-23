import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { Menu, Sparkles, X } from 'lucide-react';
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

interface NavLinkItem {
  readonly href: string;
  readonly label: string;
}

interface SubNavProps {
  introActive: boolean;
  onPolaroidRain?: () => void;
  polaroidActive: boolean;
  isBirthdayMode: boolean;
  navLinks: readonly NavLinkItem[];
  lenis: NonNullable<ReturnType<typeof useOptionalMotion>>['lenis'];
  prefersReducedMotion: boolean;
}

function scrollToTop(
  lenis: SubNavProps['lenis'],
  prefersReducedMotion: boolean,
) {
  if (lenis) {
    lenis.scrollTo(0, { duration: 1.15 });
  } else {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }
}

function scrollToSection(
  href: string,
  lenis: SubNavProps['lenis'],
  prefersReducedMotion: boolean,
) {
  if (lenis) {
    lenis.scrollTo(href, { duration: 1.15 });
  } else {
    document.querySelector(href)?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }
}

function MobileTopNav({
  introActive,
  onPolaroidRain,
  polaroidActive,
  isBirthdayMode,
  navLinks,
  lenis,
  prefersReducedMotion,
}: SubNavProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (containerRef.current && target && !containerRef.current.contains(target)) {
        setMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('pointerdown', handlePointerDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [menuOpen]);

  return (
    <div
      ref={containerRef}
      className={`fixed top-0 inset-x-0 z-30 pt-[env(safe-area-inset-top)] transition-opacity duration-700 ease-out ${
        introActive ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <header
        aria-label="Primary navigation"
        className="flex h-14 w-full items-center justify-between border-b border-white/10 bg-[#0a0a0e]/90 px-3"
      >
        <a
          href="#"
          data-cursor="TOP"
          onClick={(event) => {
            event.preventDefault();
            setMenuOpen(false);
            scrollToTop(lenis, prefersReducedMotion);
          }}
          className="inline-flex min-h-[48px] min-w-[48px] items-center font-label text-xs font-semibold uppercase tracking-[0.18em] text-[#ffffff] transition-colors hover:text-accent-soft whitespace-nowrap"
        >
          {PROFILE.brandMark}
        </a>

        <div className="flex items-center gap-2">
          {isBirthdayMode && (
            <button
              type="button"
              data-cursor="POLAROID"
              aria-label="Trigger Polaroid Rain"
              aria-pressed={polaroidActive}
              onClick={onPolaroidRain}
              className={`relative inline-flex min-h-[48px] items-center gap-1.5 overflow-hidden rounded-[500px] border px-3 py-1 font-label text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/95 whitespace-nowrap cursor-pointer transition-all duration-200 focus-visible:outline-2 focus-visible:outline-accent-soft ${
                polaroidActive
                  ? 'border-accent bg-accent/25 shadow-[0_0_20px_rgba(244,114,182,0.55)]'
                  : 'border-accent/80 bg-gradient-to-r from-black/55 via-white/[0.12] to-black/55 shadow-[0_0_14px_color-mix(in_srgb,var(--accent-primary)_35%,transparent)]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-accent-soft" aria-hidden="true" />
              <ShinyText text={BIRTHDAY_DATA.editionBadge} speedSec={3.2} />
            </button>
          )}

          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-menu"
            aria-label="Toggle navigation menu"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white transition-colors hover:border-white/30 hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-accent-soft cursor-pointer"
          >
            {menuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-nav-menu"
            aria-label="Mobile sections"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.18,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="border-b border-white/12 bg-[#0a0a0e]/95 px-3 py-2 backdrop-blur-md"
          >
            <ul className="flex flex-col gap-1">
              {navLinks.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={(event) => {
                      event.preventDefault();
                      setMenuOpen(false);
                      scrollToSection(item.href, lenis, prefersReducedMotion);
                    }}
                    className="flex min-h-[48px] w-full items-center rounded-lg px-3 font-label text-[13px] font-medium uppercase tracking-[0.14em] text-white/90 transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:outline-2 focus-visible:outline-accent-soft"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  );
}

function DesktopTopNav({
  introActive,
  onPolaroidRain,
  polaroidActive,
  isBirthdayMode,
  navLinks,
  lenis,
  prefersReducedMotion,
}: SubNavProps) {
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
      : { stiffness: 320, damping: 34, mass: 0.45 },
  );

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
  const pillBackdropOpacity = useTransform(smooth, [0, 1], [1, 0]);
  const leftSlotPointerEvents = useTransform(smooth, (v) => (v > 0.28 ? 'auto' : 'none'));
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
            top: pillVInset,
            bottom: pillVInset,
            right: pillInset,
            width: baseWidth,
            borderRadius: 999,
            opacity: pillBackdropOpacity,
            backgroundColor: 'rgba(10, 10, 14, 0.58)',
            backgroundImage:
              'linear-gradient(180deg, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0.03) 48%, rgba(0, 0, 0, 0.10) 100%)',
            boxShadow:
              'inset 0 1px 0 0 rgba(255, 255, 255, 0.22), inset 0 -1px 0 0 rgba(255, 255, 255, 0.08)',
          }}
          className="pointer-events-none absolute -z-10 backdrop-blur-xl backdrop-saturate-150 [transform:translateZ(0)] will-change-[opacity]"
        />
        <motion.span
          aria-hidden="true"
          style={{
            opacity: smooth,
            backgroundColor: 'rgba(8, 8, 12, 0.74)',
            backgroundImage:
              'linear-gradient(180deg, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0.03) 48%, rgba(0, 0, 0, 0.10) 100%)',
            boxShadow:
              'inset 0 1px 0 0 rgba(255, 255, 255, 0.22), inset 0 -1px 0 0 rgba(255, 255, 255, 0.08)',
          }}
          className="pointer-events-none absolute inset-0 -z-10 backdrop-blur-xl backdrop-saturate-150 [transform:translateZ(0)] will-change-[opacity]"
        />
        <motion.div
          style={{
            width: leftSlotWidth,
            opacity: leftSlotOpacity,
            x: leftSlotX,
            pointerEvents: leftSlotPointerEvents,
          }}
          className="flex items-center overflow-hidden shrink-0 will-change-[transform,opacity]"
        >
          <a
            href="#"
            data-cursor="TOP"
            onClick={(event) => {
              event.preventDefault();
              scrollToTop(lenis, prefersReducedMotion);
            }}
            className="font-label text-xs font-semibold uppercase tracking-[0.18em] text-[#ffffff] hover:text-accent-soft transition-colors whitespace-nowrap"
          >
            {PROFILE.brandMark}
          </a>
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
              onClick: () => scrollToSection(item.href, lenis, prefersReducedMotion),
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

function getIsMobileViewport(): boolean {
  if (typeof window === 'undefined') return false;
  if (typeof window.matchMedia === 'function') {
    const mq = window.matchMedia('(max-width: 767px)');
    if (mq.matches) return true;
  }
  return window.innerWidth < 768;
}

export function TopNav({
  introActive = false,
  onPolaroidRain,
  polaroidActive = false,
}: TopNavProps) {
  const { isBirthdayMode } = useMode();
  const navLinks: readonly NavLinkItem[] = [
    { href: '#projects', label: 'Works' },
    isBirthdayMode
      ? { href: '#lookbook', label: 'Lookbook' }
      : { href: '#practice', label: 'Practice' },
    { href: '#contact', label: 'Connect' },
  ];
  const motionCtx = useOptionalMotion();
  const lenis = motionCtx?.lenis ?? null;
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(getIsMobileViewport);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }

    const mq = window.matchMedia('(max-width: 767px)');
    const syncViewport = () => setIsMobileViewport(mq.matches || window.innerWidth < 768);
    syncViewport();

    mq.addEventListener?.('change', syncViewport);
    return () => {
      mq.removeEventListener?.('change', syncViewport);
    };
  }, []);

  if (isMobileViewport) {
    return (
      <MobileTopNav
        introActive={introActive}
        onPolaroidRain={onPolaroidRain}
        polaroidActive={polaroidActive}
        isBirthdayMode={isBirthdayMode}
        navLinks={navLinks}
        lenis={lenis}
        prefersReducedMotion={prefersReducedMotion}
      />
    );
  }

  return (
    <DesktopTopNav
      introActive={introActive}
      onPolaroidRain={onPolaroidRain}
      polaroidActive={polaroidActive}
      isBirthdayMode={isBirthdayMode}
      navLinks={navLinks}
      lenis={lenis}
      prefersReducedMotion={prefersReducedMotion}
    />
  );
}
