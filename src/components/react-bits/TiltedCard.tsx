import {
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import { useTheme } from '../../context/ThemeContext';

const HOVER_FINE_QUERY = '(hover: hover) and (pointer: fine)';

const SPRING_CONFIG = {
  stiffness: 260,
  damping: 24,
  mass: 0.6,
} as const;

function matchesHoverFine(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(HOVER_FINE_QUERY).matches;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export interface TiltedCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  'data-cursor'?: string;
  'data-cursor-variant'?: 'default' | 'lens';
}

export function TiltedCard({
  children,
  className = '',
  maxTilt = 8,
  'data-cursor': dataCursor,
  'data-cursor-variant': dataCursorVariant,
}: TiltedCardProps) {
  const { prefersReducedMotion } = useTheme();
  const [isHoverFine, setIsHoverFine] = useState<boolean>(matchesHoverFine);
  const cardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    const mql = window.matchMedia(HOVER_FINE_QUERY);
    setIsHoverFine(mql.matches);

    const handleChange = (event: MediaQueryListEvent) => {
      setIsHoverFine(event.matches);
    };

    mql.addEventListener?.('change', handleChange);
    return () => {
      mql.removeEventListener?.('change', handleChange);
    };
  }, []);

  const isEnabled = isHoverFine && !prefersReducedMotion;
  const rectRef = useRef<DOMRect | null>(null);

  useEffect(() => {
    if (!isEnabled || typeof window === 'undefined') {
      rectRef.current = null;
      return;
    }
    const invalidate = () => {
      rectRef.current = null;
    };
    window.addEventListener('resize', invalidate, { passive: true });
    window.addEventListener('scroll', invalidate, { passive: true });
    return () => {
      window.removeEventListener('resize', invalidate);
      window.removeEventListener('scroll', invalidate);
    };
  }, [isEnabled]);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawSheenX = useMotionValue(50);
  const rawSheenY = useMotionValue(50);
  const rawSheenOpacity = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, SPRING_CONFIG);
  const rotateY = useSpring(rawRotateY, SPRING_CONFIG);
  const sheenX = useSpring(rawSheenX, SPRING_CONFIG);
  const sheenY = useSpring(rawSheenY, SPRING_CONFIG);
  const sheenOpacity = useSpring(rawSheenOpacity, SPRING_CONFIG);

  const sheenBackground = useMotionTemplate`radial-gradient(circle at ${sheenX}% ${sheenY}%, color-mix(in srgb, var(--accent-secondary, #ffffff) 65%, #ffffff) 0%, transparent 62%)`;
  const sheenOpacityClamped = useTransform(sheenOpacity, (v) => clamp(v, 0, 0.12));

  useEffect(() => {
    if (!isEnabled) {
      rawRotateX.set(0);
      rawRotateY.set(0);
      rawSheenX.set(50);
      rawSheenY.set(50);
      rawSheenOpacity.set(0);
    }
  }, [isEnabled, rawRotateX, rawRotateY, rawSheenX, rawSheenY, rawSheenOpacity]);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!isEnabled || !cardRef.current) {
      return;
    }

    const rect = rectRef.current ?? cardRef.current.getBoundingClientRect();
    rectRef.current = rect;
    if (rect.width <= 0 || rect.height <= 0) {
      return;
    }

    const normX = clamp((event.clientX - rect.left) / rect.width, 0, 1);
    const normY = clamp((event.clientY - rect.top) / rect.height, 0, 1);

    // Tilt away/toward pointer naturally within ±maxTilt
    const nextRotateY = (normX - 0.5) * 2 * maxTilt;
    const nextRotateX = (0.5 - normY) * 2 * maxTilt;

    rawRotateX.set(clamp(nextRotateX, -maxTilt, maxTilt));
    rawRotateY.set(clamp(nextRotateY, -maxTilt, maxTilt));
    rawSheenX.set(normX * 100);
    rawSheenY.set(normY * 100);
    rawSheenOpacity.set(0.12);
  };

  const handlePointerLeave = () => {
    rectRef.current = null;
    if (!isEnabled) {
      return;
    }
    rawRotateX.set(0);
    rawRotateY.set(0);
    rawSheenX.set(50);
    rawSheenY.set(50);
    rawSheenOpacity.set(0);
  };

  if (!isEnabled) {
    return (
      <div
        ref={cardRef}
        data-tilt-active="false"
        data-cursor={dataCursor}
        data-cursor-variant={dataCursorVariant}
        className={`relative ${className}`.trim()}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      ref={cardRef}
      data-tilt-active="true"
      data-cursor={dataCursor}
      data-cursor-variant={dataCursorVariant}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ perspective: 1000 }}
      className={`relative ${className}`.trim()}
    >
      <motion.div
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className="relative h-full w-full will-change-transform"
      >
        {children}
        <motion.div
          aria-hidden="true"
          data-testid="tilted-card-sheen"
          style={{
            background: sheenBackground,
            opacity: sheenOpacityClamped,
          }}
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
        />
      </motion.div>
    </div>
  );
}
