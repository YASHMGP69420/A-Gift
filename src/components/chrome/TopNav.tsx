import { useEffect, useState } from 'react';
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

  if (!isScrolled) {
    return null;
  }

  return (
    <header
      aria-label="Sticky navigation"
      className="fixed top-0 inset-x-0 z-30 h-[68px] px-5 md:px-12 flex items-center justify-between bg-black/75 backdrop-blur-[4px] border-b border-[#4d4d4d] transition-opacity duration-300"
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
        className="font-label text-[11px] font-normal uppercase tracking-[0.18em] text-[#ffffff] hover:text-accent transition-colors duration-200 ease-out"
      >
        {PROFILE.brandMark}
      </a>

      <div className="flex items-center gap-3 md:gap-4">
        <nav
          aria-label="Sticky sections"
          className="hidden md:flex items-center gap-2"
        >
          {NAV_LINKS.map((item, idx) => (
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

        <span className="inline-flex items-center gap-2 rounded-[500px] border border-[#4d4d4d] bg-[#343755]/80 px-[14px] py-[3px] font-label text-[11px] font-normal uppercase tracking-[0.16em] text-[#ffffff]">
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
  );
}
