import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
import GlassSurface from './GlassSurface';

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

function DockIconButton({
  item,
  mouseX,
  reducedMotion,
}: {
  item: DockItem;
  mouseX: MotionValue<number>;
  reducedMotion: boolean;
}) {
  const ref = useRef<HTMLButtonElement | null>(null);
  const [hovered, setHovered] = useState(false);

  const distance = useTransform(mouseX, (val) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect || val === Infinity) return 200;
    return val - rect.left - rect.width / 2;
  });

  const targetSize = useTransform(distance, [-130, 0, 130], [40, 56, 40]);
  const size = useSpring(
    targetSize,
    reducedMotion
      ? { stiffness: 1000, damping: 100 }
      : { mass: 0.25, stiffness: 260, damping: 22 },
  );

  return (
    <div className="relative flex flex-col items-center">
      {hovered && (
        <span
          role="tooltip"
          className="pointer-events-none absolute -top-9 whitespace-nowrap rounded-[500px] border border-[#4d4d4d] bg-black/85 px-2.5 py-0.5 font-label text-[10px] font-semibold uppercase tracking-[0.14em] text-[#ffffff]"
        >
          {item.label}
        </span>
      )}
      <motion.button
        ref={ref}
        type="button"
        aria-label={item.label}
        onClick={item.onClick}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        style={{ width: size, height: size }}
        className={`flex items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-accent-soft ${
          item.isActive
            ? 'border-white/40 bg-white/25 text-[#ffffff] shadow-[0_0_16px_rgba(255,255,255,0.18)]'
            : 'border-white/10 bg-white/8 text-white/90 hover:border-white/25 hover:bg-white/18 hover:text-[#ffffff]'
        }`}
      >
        {item.icon}
      </motion.button>
    </div>
  );
}

export function Dock({ items, className = '' }: DockProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const mouseX = useMotionValue(Infinity);
  const [visible, setVisible] = useState(false);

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

  return (
    <AnimatePresence>
      {visible && (
        <motion.nav
          aria-label="Quick navigation dock"
          data-testid="floating-dock"
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: prefersReducedMotion ? 0 : 18 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
          onMouseMove={(e) => mouseX.set(e.clientX)}
          onMouseLeave={() => mouseX.set(Infinity)}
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
            className="border border-white/25 px-1.5 py-0.5 shadow-[0_12px_40px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.22)] md:px-2.5 md:py-1"
          >
            <div className="flex items-end gap-1.5 md:gap-2.5">
              {items.map((item) => (
                <DockIconButton
                  key={item.id}
                  item={item}
                  mouseX={mouseX}
                  reducedMotion={prefersReducedMotion}
                />
              ))}
            </div>
          </GlassSurface>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}
