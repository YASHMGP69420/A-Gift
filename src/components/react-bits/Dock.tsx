import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import GlassSurface from './GlassSurface';
import GooeyNav, { type GooeyNavItem } from './GooeyNav';

export interface DockItem {
  id: string;
  label: string;
  icon: ReactNode;
  onClick: () => void;
  isActive?: boolean;
}

export interface DockProps {
  items: ReadonlyArray<DockItem>;
  className?: string;
}

export function Dock({ items, className = '' }: DockProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [visible, setVisible] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onScroll = () => {
      const next = window.scrollY > 140;
      setVisible((prev) => (prev === next ? prev : next));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const activeIndex = Math.min(selectedIndex, Math.max(0, items.length - 1));

  const gooeyItems: GooeyNavItem[] = useMemo(
    () =>
      items.map((item) => ({
        icon: item.icon,
        ariaLabel: item.label || 'Section',
        dataCursor: (item.label || 'Section').toUpperCase(),
        onClick: item.onClick,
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
              itemClassName="min-h-[48px] min-w-[48px] flex items-center justify-center !px-2 !py-2 md:min-h-[44px] md:min-w-[44px] md:!px-3 md:!py-2 lg:min-h-0 lg:min-w-0"
            />
          </GlassSurface>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
