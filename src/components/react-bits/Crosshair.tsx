import { useEffect, useState, type RefObject } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';

export interface CrosshairProps {
  containerRef: RefObject<HTMLElement | null>;
  color?: string;
}

export function Crosshair({
  containerRef,
  color = 'rgba(255, 255, 255, 0.16)',
}: CrosshairProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [visible, setVisible] = useState(false);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 320, damping: 32, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 320, damping: 32, mass: 0.4 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el || prefersReducedMotion || typeof window === 'undefined') {
      return;
    }

    const isFinePointer =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    if (!isFinePointer) {
      return;
    }

    let cachedRect = el.getBoundingClientRect();
    let hovered = false;

    const updateRect = () => {
      if (!hovered) return;
      cachedRect = el.getBoundingClientRect();
    };

    const onEnter = (event: PointerEvent) => {
      hovered = true;
      cachedRect = el.getBoundingClientRect();
      rawX.set(event.clientX - cachedRect.left);
      rawY.set(event.clientY - cachedRect.top);
      setVisible(true);
    };

    const onMove = (event: PointerEvent) => {
      rawX.set(event.clientX - cachedRect.left);
      rawY.set(event.clientY - cachedRect.top);
    };

    const onLeave = () => {
      hovered = false;
      setVisible(false);
    };

    el.addEventListener('pointerenter', onEnter, { passive: true });
    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave);
    window.addEventListener('resize', updateRect, { passive: true });
    window.addEventListener('scroll', updateRect, { passive: true });

    return () => {
      el.removeEventListener('pointerenter', onEnter);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', updateRect);
      window.removeEventListener('scroll', updateRect);
    };
  }, [containerRef, prefersReducedMotion, rawX, rawY]);

  if (prefersReducedMotion || !visible) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      data-testid="hero-crosshair"
      className="pointer-events-none absolute inset-0 z-15 overflow-hidden"
    >
      <motion.div
        style={{ y, backgroundColor: color }}
        className="absolute inset-x-0 top-0 h-px will-change-transform"
      />
      <motion.div
        style={{ x, backgroundColor: color }}
        className="absolute inset-y-0 left-0 w-px will-change-transform"
      />
    </div>
  );
}
