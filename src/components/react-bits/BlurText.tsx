import { motion } from 'motion/react';
import { useTheme } from '../../context/ThemeContext';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export interface BlurTextProps {
  text: string;
  as?: 'p' | 'span' | 'h2' | 'h3';
  className?: string;
  delay?: number;
  immediate?: boolean;
}

const MOTION_TAGS = {
  p: motion.p,
  span: motion.span,
  h2: motion.h2,
  h3: motion.h3,
} as const;

export function BlurText({
  text,
  as = 'p',
  className,
  delay = 0.1,
  immediate = false,
}: BlurTextProps) {
  const { prefersReducedMotion } = useTheme();

  if (prefersReducedMotion) {
    const StaticTag = as;
    return <StaticTag className={className}>{text}</StaticTag>;
  }

  const MotionTag = MOTION_TAGS[as];

  return (
    <MotionTag
      initial={{ opacity: 0, filter: 'blur(8px)', y: 6 }}
      {...(immediate
        ? { animate: { opacity: 1, filter: 'blur(0px)', y: 0 } }
        : {
            whileInView: { opacity: 1, filter: 'blur(0px)', y: 0 },
            viewport: { once: true, amount: 0.2 },
          })}
      transition={{ duration: 0.7, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {text}
    </MotionTag>
  );
}
