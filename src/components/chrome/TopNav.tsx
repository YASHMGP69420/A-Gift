import { useState } from 'react';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { Sparkles } from 'lucide-react';
import { useMode } from '../../context/ModeContext';
import { useOptionalMotion } from '../../context/MotionContext';
import { BIRTHDAY_DATA } from '../../data/birthday';
import { PROFILE } from '../../data/profile';

const NAV_LINKS = [
  { href: '#projects', label: 'Works' },
  { href: '#lookbook', label: 'Lookbook' },
  { href: '#contact', label: 'Connect' },
] as const;

interface TopNavProps {
  introActive?: boolean;
}

export function TopNav({ introActive = false }: TopNavProps) {
  const { isBirthdayMode } = useMode();
  const motionCtx = useOptionalMotion();
  const lenis = motionCtx?.lenis ?? null;
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [showSideChrome, setShowSideChrome] = useState(false);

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

  const marginTop = useTransform(smooth, [0, 1], [28, 0]);
  const marginRight = useTransform(smooth, [0, 1], [28, 0]);
  const width = useTransform(smooth, (v) => `calc(236px + (100% - 236px) * ${v.toFixed(4)})`);
  const height = useTransform(smooth, [0, 1], [38, 68]);
  const borderRadius = useTransform(smooth, [0, 1], [999, 0]);
  const paddingX = useTransform(smooth, [0, 1], [16, 40]);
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
  const sideSlotWidth = useTransform(smooth, [0, 1], [0, 120]);
  const sideSlotOpacity = useTransform(smooth, [0.25, 0.85], [0, 1]);

  return (
    <div
      className={`fixed top-0 inset-x-0 z-30 pointer-events-none flex justify-end transition-opacity duration-700 ease-out ${
        introActive ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <motion.header
        aria-label="Primary navigation"
        style={{
          marginTop,
          marginRight,
          width,
          minWidth: '236px',
          maxWidth: '100%',
          height,
          borderRadius,
          paddingLeft: paddingX,
          paddingRight: paddingX,
          backgroundColor,
          borderColor,
        }}
        className="pointer-events-auto relative flex items-center justify-between border backdrop-blur-md overflow-hidden"
      >
        <motion.div
          style={{ width: sideSlotWidth, opacity: sideSlotOpacity }}
          className="flex items-center overflow-hidden shrink-0"
        >
          {showSideChrome && (
            <a
              href="#"
              data-cursor="TOP"
              onClick={(event) => {
                if (lenis) {
                  event.preventDefault();
                  lenis.scrollTo(0);
                }
              }}
              className="font-label text-xs font-semibold uppercase tracking-[0.18em] text-[#ffffff] hover:text-accent-soft transition-colors whitespace-nowrap"
            >
              {PROFILE.brandMark}
            </a>
          )}
        </motion.div>

        <nav
          aria-label="Primary sections"
          className="flex items-center justify-center gap-3.5 md:gap-6 shrink-0"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(event) => {
                if (lenis) {
                  event.preventDefault();
                  lenis.scrollTo(item.href);
                }
              }}
              className="font-label text-[11px] md:text-xs font-normal md:font-medium uppercase tracking-[0.16em] text-[#c6c6c6] hover:text-[#ffffff] transition-colors whitespace-nowrap"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <motion.div
          style={{ width: sideSlotWidth, opacity: sideSlotOpacity }}
          className="flex items-center justify-end overflow-hidden shrink-0"
        >
          {showSideChrome && isBirthdayMode && (
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-[500px] border border-accent/60 bg-black/50 backdrop-blur-md px-3 py-1 font-label text-[11px] font-semibold uppercase tracking-[0.16em] text-ink/90 whitespace-nowrap">
              <Sparkles className="h-3.5 w-3.5 text-accent-soft" aria-hidden="true" />
              <span>{BIRTHDAY_DATA.editionBadge}</span>
            </span>
          )}
        </motion.div>
      </motion.header>
    </div>
  );
}
