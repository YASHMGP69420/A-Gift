import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useTheme } from '../../context/ThemeContext';

export interface FlowingMenuItem {
  id: string;
  index: string;
  title: string;
  category: string;
  year: string;
  image: string;
  imageAlt: string;
}

export interface FlowingMenuProps {
  items: ReadonlyArray<FlowingMenuItem>;
  onSelect: (item: FlowingMenuItem, triggerElement: HTMLElement) => void;
  className?: string;
}

const MARQUEE_REPEATS = [0, 1, 2, 3] as const;

export function FlowingMenu({
  items,
  onSelect,
  className = '',
}: FlowingMenuProps) {
  const { prefersReducedMotion } = useTheme();
  const [activeId, setActiveId] = useState<string | null>(null);

  return (
    <div
      role="list"
      data-testid="flowing-menu"
      className={`flex flex-col gap-3 ${className}`.trim()}
    >
      {items.map((item) => {
        const isRevealed = activeId === item.id;

        return (
          <div key={item.id} role="listitem" className="relative">
            <button
              type="button"
              data-cursor="VIEW"
              onMouseEnter={() => setActiveId(item.id)}
              onMouseLeave={() =>
                setActiveId((prev) => (prev === item.id ? null : prev))
              }
              onFocus={() => setActiveId(item.id)}
              onBlur={() =>
                setActiveId((prev) => (prev === item.id ? null : prev))
              }
              onClick={(event) => onSelect(item, event.currentTarget)}
              className="group relative flex min-h-[64px] w-full items-center justify-between gap-4 overflow-hidden rounded-[12px] border border-[#4d4d4d] bg-black/50 px-5 py-4 text-left backdrop-blur-[4px] transition-colors duration-300 hover:border-white/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:px-7 md:py-5"
            >
              <div className="relative z-10 flex min-w-0 items-baseline gap-4 md:gap-6">
                <span className="shrink-0 font-label text-[11px] font-medium uppercase tracking-[0.16em] text-accent">
                  {item.index}
                </span>
                <span className="truncate font-display text-2xl font-bold uppercase leading-[0.95] tracking-[-0.02em] text-[#ffffff] md:text-4xl">
                  {item.title}
                </span>
              </div>

              <div className="relative z-10 flex shrink-0 items-center gap-4 md:gap-6">
                <span className="hidden font-label text-[11px] font-normal uppercase tracking-[0.14em] text-[#c6c6c6] sm:inline">
                  {item.category}
                </span>
                <span className="font-label text-[11px] font-normal uppercase tracking-[0.14em] text-[#c6c6c6]">
                  {item.year}
                </span>
                <span className="inline-flex items-center justify-center rounded-[500px] bg-[#343755] px-3 py-1.5 text-[#ffffff] transition-colors duration-300 group-hover:bg-accent">
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>

              {isRevealed ? (
                <div
                  aria-hidden="true"
                  data-testid={`flowing-menu-marquee-${item.id}`}
                  className="pointer-events-none absolute inset-0 z-20 flex items-center overflow-hidden bg-[#343755]/90 backdrop-blur-[4px]"
                >
                  {prefersReducedMotion ? (
                    <div className="flex w-full items-center justify-center gap-5 px-6">
                      <img
                        src={item.image}
                        alt=""
                        className="h-12 w-12 shrink-0 rounded-[8px] border border-[#4d4d4d] object-cover"
                      />
                      <span className="truncate font-display text-2xl font-bold uppercase tracking-[-0.02em] text-[#ffffff] md:text-3xl">
                        {item.title}
                      </span>
                      <span className="hidden font-label text-[11px] uppercase tracking-[0.18em] text-[#c6c6c6] sm:inline">
                        {item.category}
                      </span>
                    </div>
                  ) : (
                    <motion.div
                      initial={{ x: '0%' }}
                      animate={{ x: '-50%' }}
                      transition={{
                        duration: 14,
                        ease: 'linear',
                        repeat: Infinity,
                      }}
                      className="flex w-max shrink-0 items-center gap-8 px-4 will-change-transform"
                    >
                      {MARQUEE_REPEATS.map((copy) => (
                        <div
                          key={copy}
                          className="flex shrink-0 items-center gap-6"
                        >
                          <img
                            src={item.image}
                            alt=""
                            className="h-12 w-12 shrink-0 rounded-[8px] border border-[#4d4d4d] object-cover md:h-14 md:w-14"
                          />
                          <span className="font-display text-2xl font-bold uppercase tracking-[-0.02em] text-[#ffffff] md:text-3xl">
                            {item.title}
                          </span>
                          <span className="font-label text-[11px] uppercase tracking-[0.18em] text-[#c6c6c6]">
                            {item.category}
                          </span>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </div>
              ) : null}
            </button>
          </div>
        );
      })}
    </div>
  );
}
