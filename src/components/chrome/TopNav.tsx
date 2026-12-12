import { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';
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
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const onScroll = () => {
      const next = Math.max(0, Math.min(1, window.scrollY / 140));
      setProgress(next);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Ease progress slightly for tactile glass expansion
  const eased = prefersReducedMotion
    ? progress > 0.4
      ? 1
      : 0
    : 1 - Math.pow(1 - progress, 2);

  const isExpanded = eased > 0.35;
  const topPx = (1 - eased) * 28;
  const rightPx = (1 - eased) * 28;
  const radiusPx = (1 - eased) * 999;
  const heightPx = 36 + eased * 32; // 36px pill -> 68px full header
  const bgAlpha = 0.45 + eased * 0.2;

  return (
    <div
      className={`fixed top-0 inset-x-0 z-30 pointer-events-none flex justify-end transition-opacity duration-700 ease-out ${
        introActive ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <header
        aria-label="Primary navigation"
        style={{
          marginTop: `${topPx}px`,
          marginRight: `${rightPx}px`,
          width:
            eased < 0.02
              ? 'fit-content'
              : `calc(240px + (100% - 240px) * ${eased.toFixed(4)})`,
          minWidth: '230px',
          maxWidth: '100%',
          height: `${heightPx}px`,
          borderRadius: `${radiusPx}px`,
          backgroundColor: `rgba(0, 0, 0, ${bgAlpha.toFixed(3)})`,
          borderColor: `rgba(255, 255, 255, ${(0.15 - eased * 0.07).toFixed(3)})`,
          paddingLeft: `${14 + eased * 34}px`,
          paddingRight: `${14 + eased * 34}px`,
        }}
        className="pointer-events-auto relative flex items-center justify-between border backdrop-blur-md"
      >
        {isExpanded ? (
          <a
            href="#"
            data-cursor="TOP"
            onClick={(event) => {
              if (lenis) {
                event.preventDefault();
                lenis.scrollTo(0);
              }
            }}
            style={{ opacity: Math.min(1, (eased - 0.35) / 0.4) }}
            className="font-label text-xs font-semibold uppercase tracking-[0.18em] text-[#ffffff] hover:text-accent-soft transition-colors"
          >
            {PROFILE.brandMark}
          </a>
        ) : (
          <span className="w-0 overflow-hidden" aria-hidden="true" />
        )}

        <nav
          aria-label="Primary sections"
          style={{
            left: isExpanded ? '50%' : undefined,
            transform: isExpanded ? 'translateX(-50%)' : undefined,
          }}
          className={`flex items-center gap-3.5 md:gap-6 ${
            isExpanded ? 'absolute' : 'mx-auto'
          }`}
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

        {isExpanded && isBirthdayMode ? (
          <span
            style={{ opacity: Math.min(1, (eased - 0.35) / 0.4) }}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-[500px] border border-accent/60 bg-black/50 backdrop-blur-md px-3 py-1 font-label text-[11px] font-semibold uppercase tracking-[0.16em] text-ink/90"
          >
            <Sparkles className="h-3.5 w-3.5 text-accent-soft" aria-hidden="true" />
            <span>{BIRTHDAY_DATA.editionBadge}</span>
          </span>
        ) : (
          <span className="w-0 overflow-hidden" aria-hidden="true" />
        )}
      </header>
    </div>
  );
}
