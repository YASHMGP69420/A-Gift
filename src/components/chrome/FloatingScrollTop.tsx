import { ArrowUp } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { Magnet } from '../react-bits/Magnet';

export interface FloatingScrollTopProps {
  onScrollTop: () => void;
}

/**
 * Always-floating editorial Scroll-to-Top button anchored on the bottom-left,
 * featuring a subtle hairline scroll-progress ring matching the site's glass HUD.
 */
export function FloatingScrollTop({ onScrollTop }: FloatingScrollTopProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  });

  const ringRadius = 18;
  const circumference = 2 * Math.PI * ringRadius;

  return (
    <div className="fixed bottom-5 left-4 md:bottom-6 md:left-6 z-40">
      <Magnet maxPull={8}>
        <button
          type="button"
          onClick={onScrollTop}
          data-cursor="TOP"
          aria-label="Scroll to top"
          className="group relative inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-black/55 backdrop-blur-xl text-[#c6c6c6] shadow-[0_12px_32px_rgba(0,0,0,0.5)] transition-all duration-300 hover:border-accent/70 hover:text-[#ffffff] hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 44 44"
            className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
          >
            <circle
              cx="22"
              cy="22"
              r={ringRadius}
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="1.5"
            />
            <motion.circle
              cx="22"
              cy="22"
              r={ringRadius}
              fill="none"
              stroke="var(--accent-primary)"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeDasharray={circumference}
              style={{
                pathLength: prefersReducedMotion ? scrollYProgress : smoothProgress,
              }}
            />
          </svg>
          <ArrowUp
            className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </button>
      </Magnet>
    </div>
  );
}
