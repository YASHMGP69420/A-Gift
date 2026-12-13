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

  const controlledActive = items.findIndex((item) => item.isActive);
  const activeIndex =
    controlledActive >= 0
      ? controlledActive
      : Math.min(selectedIndex, Math.max(0, items.length - 1));

  const gooeyItems: GooeyNavItem[] = useMemo(
    () =>
      items.map((item) => ({
        icon: item.icon,
        ariaLabel: item.label,
        dataCursor: item.label.toUpperCase(),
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
          className={`fixed bottom-3 left-1/2 z-30 max-w-[calc(100vw-24px)] -translate-x-1/2 md:bottom-4 ${className}`}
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
            className="border border-white/25 px-1.5 py-0.5 shadow-[0_12px_40px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.22)] md:px-2 md:py-0.5"
          >
            <GooeyNav
              items={gooeyItems}
              activeIndex={activeIndex}
              onChange={(idx) => setSelectedIndex(idx)}
              ariaLabel="Quick navigation dock"
              theme="dark"
              size="sm"
              frame={false}
              color="#f4f4f5"
              activeTextColor="#141314"
              colors={['#f4f4f5', '#9396C9', '#E11D48']}
              particleCount={12}
              spread={42}
              animationTime={520}
              gooeyness={0.55}
              wobble={0.55}
              itemClassName="!px-2.5 !py-2 md:!px-3 md:!py-2"
            />
          </GlassSurface>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
