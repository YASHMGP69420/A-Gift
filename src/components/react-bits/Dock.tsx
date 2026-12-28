import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { subscribeScroll } from '../../services/frameHub';
import GlassSurface from './GlassSurface';
import GooeyNav, { type GooeyNavItem } from './GooeyNav';

export interface DockItem {
  id: string;
  label: string;
  icon: ReactNode;
  onClick: () => void;
  isActive?: boolean;
  sectionId?: string;
}

export interface DockProps {
  items: ReadonlyArray<DockItem>;
  className?: string;
}

export function Dock({ items, className = '' }: DockProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [visible, setVisible] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const scrollLockUntilRef = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onScroll = () => {
      const next = window.scrollY > 140;
      setVisible((prev) => (prev === next ? prev : next));
      if (window.scrollY < 260 && performance.now() > scrollLockUntilRef.current) {
        setSelectedIndex(0);
      }
    };
    onScroll();
    return subscribeScroll(onScroll);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const targets: Array<{ el: HTMLElement; idx: number }> = [];
    items.forEach((item, idx) => {
      if (!item.sectionId) return;
      const el = document.getElementById(item.sectionId);
      if (el) targets.push({ el, idx });
    });

    if (targets.length === 0) return;

    const indexByEl = new Map<Element, number>(targets.map((t) => [t.el, t.idx]));

    const observer = new IntersectionObserver(
      (entries) => {
        if (performance.now() < scrollLockUntilRef.current) return;
        const intersecting = entries.filter((entry) => entry.isIntersecting);
        if (intersecting.length === 0) return;
        const best = intersecting[intersecting.length - 1];
        const nextIdx = indexByEl.get(best.target);
        if (nextIdx !== undefined) {
          setSelectedIndex((prev) => (prev === nextIdx ? prev : nextIdx));
        }
      },
      { rootMargin: '-42% 0px -42% 0px', threshold: 0 },
    );

    targets.forEach(({ el }) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  const activeIndex = Math.min(selectedIndex, Math.max(0, items.length - 1));

  const gooeyItems: GooeyNavItem[] = useMemo(
    () =>
      items.map((item, idx) => ({
        icon: item.icon,
        ariaLabel: item.label || 'Section',
        dataCursor: (item.label || 'Section').toUpperCase(),
        onClick: () => {
          scrollLockUntilRef.current = performance.now() + 950;
          setSelectedIndex(idx);
          item.onClick();
        },
      })),
    [items],
  );

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          data-testid="floating-dock"
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: prefersReducedMotion ? 0 : 18 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.3,
            ease: [0.22, 1, 0.36, 1],
          }}
          className={`fixed bottom-[calc(env(safe-area-inset-bottom)+0.75rem)] left-1/2 z-30 max-w-[calc(100vw-16px)] -translate-x-1/2 md:bottom-[calc(env(safe-area-inset-bottom)+1rem)] ${className}`}
        >
          <GlassSurface
            width="fit-content"
            height="auto"
            borderRadius={38}
            borderWidth={0.07}
            blur={12}
            opacity={0.93}
            displace={0.65}
            backgroundOpacity={0.48}
            saturation={1.35}
            distortionScale={-180}
            redOffset={0}
            greenOffset={10}
            blueOffset={20}
            style={{ overflow: 'visible' }}
            className="border border-white/25 px-1 py-0.5 shadow-[0_12px_40px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.22)] md:px-2 md:py-0.5"
          >
            <GooeyNav
              items={gooeyItems}
              activeIndex={activeIndex}
              onChange={(idx) => setSelectedIndex(idx)}
              ariaLabel="Quick navigation dock"
              theme="dark"
              size="sm"
              frame={false}
              particleCount={14}
              spread={52}
              animationTime={520}
              gooeyness={0.55}
              wobble={0.55}
              className="max-w-full [&_.gooey-nav__list]:!flex-nowrap [&_.gooey-nav__list]:!gap-0.5 md:[&_.gooey-nav__list]:!gap-1"
              itemClassName="min-h-[38px] min-w-[34px] flex items-center justify-center !px-1.5 !py-1.5 sm:min-h-[42px] sm:min-w-[40px] sm:!px-2 md:min-h-[44px] md:min-w-[44px] md:!px-3 md:!py-2 lg:min-h-0 lg:min-w-0"
            />
          </GlassSurface>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
