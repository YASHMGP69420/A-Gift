import { useEffect, useRef } from 'react';
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react';
import { useTheme } from '../../context/ThemeContext';

export interface ScrollVelocityItem {
  text: string;
  variant: 'serif-outline' | 'grotesk-solid';
}

export interface ScrollVelocityProps {
  items: ReadonlyArray<ScrollVelocityItem>;
  baseVelocity?: number;
  className?: string;
  ariaLabel?: string;
}

function wrap(min: number, max: number, value: number): number {
  const range = max - min;
  if (range === 0) return min;
  return ((((value - min) % range) + range) % range) + min;
}

function getItemClassName(variant: ScrollVelocityItem['variant']): string {
  if (variant === 'serif-outline') {
    return 'font-serif italic font-normal uppercase text-[clamp(44px,6.5vw,96px)] leading-[0.9] tracking-[-0.02em] text-transparent [-webkit-text-stroke:1px_#ffffff]';
  }
  return 'font-display font-bold uppercase text-[clamp(44px,6.5vw,96px)] leading-[0.9] tracking-[-0.02em] text-accent';
}

function MarqueeCopy({
  items,
  hidden = false,
}: {
  items: ReadonlyArray<ScrollVelocityItem>;
  hidden?: boolean;
}) {
  return (
    <span
      aria-hidden={hidden || undefined}
      className="inline-flex shrink-0 items-center gap-6 md:gap-10 pr-6 md:pr-10"
    >
      {items.map((item, idx) => (
        <span
          key={`${item.text}-${idx}`}
          className={getItemClassName(item.variant)}
        >
          {item.text}
        </span>
      ))}
    </span>
  );
}

function AnimatedVelocityTrack({
  items,
  baseVelocity,
}: {
  items: ReadonlyArray<ScrollVelocityItem>;
  baseVelocity: number;
}) {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 400,
  });
  const velocityFactor = useTransform(smoothVelocity, [0, 1000], [0, 5], {
    clamp: false,
  });

  const x = useTransform(baseX, (v) => `${wrap(-25, 0, v)}%`);
  const directionFactor = useRef<number>(1);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const isInViewRef = useRef(true);
  const isDocVisibleRef = useRef(
    typeof document === 'undefined' ? true : !document.hidden,
  );

  useEffect(() => {
    const onVisibility = () => {
      isDocVisibleRef.current = !document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibility, { passive: true });
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        isInViewRef.current = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useAnimationFrame((_t, delta) => {
    if (!isInViewRef.current || !isDocVisibleRef.current) return;
    const vf = velocityFactor.get();
    if (vf < 0) {
      directionFactor.current = -1;
    } else if (vf > 0) {
      directionFactor.current = 1;
    }

    let moveBy = directionFactor.current * baseVelocity * (delta / 1000);
    moveBy += directionFactor.current * moveBy * vf;
    baseX.set(baseX.get() + moveBy);
  });

  return (
    <motion.div
      ref={trackRef}
      style={{ x }}
      data-testid="scroll-velocity-track"
      className="flex w-max whitespace-nowrap will-change-transform"
    >
      <MarqueeCopy items={items} />
      <MarqueeCopy items={items} hidden />
      <MarqueeCopy items={items} hidden />
      <MarqueeCopy items={items} hidden />
    </motion.div>
  );
}

export function ScrollVelocity({
  items,
  baseVelocity = -24,
  className = '',
  ariaLabel,
}: ScrollVelocityProps) {
  const { prefersReducedMotion } = useTheme();

  if (prefersReducedMotion) {
    return (
      <div
        role={ariaLabel ? 'region' : undefined}
        aria-label={ariaLabel}
        data-testid="scroll-velocity-static"
        className={`w-full overflow-hidden flex flex-wrap items-center justify-center gap-6 md:gap-10 ${className}`.trim()}
      >
        <MarqueeCopy items={items} />
      </div>
    );
  }

  return (
    <div
      role={ariaLabel ? 'region' : undefined}
      aria-label={ariaLabel}
      className={`w-full overflow-hidden select-none ${className}`.trim()}
    >
      <AnimatedVelocityTrack items={items} baseVelocity={baseVelocity} />
    </div>
  );
}
