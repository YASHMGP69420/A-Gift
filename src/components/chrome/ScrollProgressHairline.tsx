import { motion, useScroll } from 'motion/react';
import { useTheme } from '../../context/ThemeContext';

export function ScrollProgressHairline() {
  const { prefersReducedMotion } = useTheme();
  const { scrollYProgress } = useScroll();
  const scaleX = scrollYProgress;

  return (
    <div
      aria-hidden="true"
      data-testid="scroll-progress-hairline"
      className="pointer-events-none fixed top-0 inset-x-0 z-40 h-[2px] bg-transparent"
    >
      <motion.div
        style={{ scaleX, transformOrigin: 'left' }}
        className="h-full w-full bg-accent will-change-transform"
      />
    </div>
  );
}
