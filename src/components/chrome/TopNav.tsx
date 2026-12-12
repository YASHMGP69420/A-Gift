import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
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

export function TopNav() {
  const { isBirthdayMode } = useMode();
  const motionCtx = useOptionalMotion();
  const lenis = motionCtx?.lenis ?? null;
  const prefersReducedMotion = useReducedMotion();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const onScroll = () => {
      setIsScrolled(window.scrollY > 80);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <AnimatePresence>
      {isScrolled && (
        <motion.header
          key="sticky-top-nav"
          aria-label="Sticky navigation"
          initial={{
            opacity: 0,
            scaleX: prefersReducedMotion ? 1 : 0.72,
            y: prefersReducedMotion ? 0 : -6,
          }}
          animate={{ opacity: 1, scaleX: 1, y: 0 }}
          exit={{
            opacity: 0,
            scaleX: prefersReducedMotion ? 1 : 0.72,
            y: prefersReducedMotion ? 0 : -6,
          }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.42,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{ transformOrigin: 'right top' }}
          className="fixed top-0 inset-x-0 z-30 h-[68px] px-5 md:px-12 flex items-center justify-between bg-black/60 backdrop-blur-md shadow-[inset_0_-1px_0_0_rgba(255,255,255,0.08)]"
        >
          <a
            href="#"
            data-cursor="TOP"
            onClick={(event) => {
              if (lenis) {
                event.preventDefault();
                lenis.scrollTo(0);
              }
            }}
            className="font-label text-xs font-semibold uppercase tracking-[0.18em] text-[#ffffff] hover:text-accent-soft transition-colors"
          >
            {PROFILE.brandMark}
          </a>

          <nav
            aria-label="Sticky sections"
            className="hidden md:flex items-center gap-6 absolute left-1/2 -translate-x-1/2"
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
                className="font-label text-xs font-semibold uppercase tracking-[0.18em] text-ink/80 hover:text-accent-soft transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {isBirthdayMode ? (
            <span className="inline-flex items-center gap-2 rounded-[500px] font-label text-xs font-semibold uppercase tracking-[0.18em] text-ink/90 border border-accent/60 bg-black/50 backdrop-blur-md px-3 py-1.5">
              <Sparkles className="h-3.5 w-3.5 text-accent-soft" aria-hidden="true" />
              <span>{BIRTHDAY_DATA.editionBadge}</span>
            </span>
          ) : (
            <span className="hidden md:inline-block w-8" aria-hidden="true" />
          )}
        </motion.header>
      )}
    </AnimatePresence>
  );
}
