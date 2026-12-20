import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'motion/react';
import { useTheme } from '../../context/ThemeContext';
import {
  fireEditorialConfetti,
  resetEditorialConfetti,
} from '../../services/editorialConfetti';
import { BirthdayTribute } from './BirthdayTribute';
import { CandleSurprise } from './CandleSurprise';
import { LookbookGallery } from './LookbookGallery';

gsap.registerPlugin(ScrollTrigger);

export interface BirthdayExperienceProps {
  introActive?: boolean;
  transitioning?: boolean;
}

export default function BirthdayExperience({
  introActive = false,
  transitioning = false,
}: BirthdayExperienceProps) {
  const { activeLook, prefersReducedMotion } = useTheme();
  const hasFiredEntryRef = useRef(false);
  const activeLookRef = useRef(activeLook);
  const reducedMotionRef = useRef(prefersReducedMotion);

  activeLookRef.current = activeLook;
  reducedMotionRef.current = prefersReducedMotion;

  useEffect(() => {
    if (introActive) {
      return;
    }

    const burstTimerId = window.setTimeout(() => {
      if (hasFiredEntryRef.current || !activeLookRef.current) return;
      hasFiredEntryRef.current = true;
      fireEditorialConfetti(
        activeLookRef.current.palette,
        reducedMotionRef.current,
        'entry',
      );
    }, 180);

    return () => {
      window.clearTimeout(burstTimerId);
    };
  }, [introActive]);

  useEffect(() => {
    const refreshTriggers = () => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    };

    const settleTimerId = window.setTimeout(
      refreshTriggers,
      transitioning ? 980 : 180,
    );

    return () => {
      window.clearTimeout(settleTimerId);
      hasFiredEntryRef.current = false;
      resetEditorialConfetti();
      requestAnimationFrame(() => {
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      });
    };
  }, []);

  return (
    <motion.div
      data-testid="birthday-experience"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.42, ease: [0.22, 1, 0.36, 1] }}
      className="relative"
    >
      <div className="relative overflow-x-clip">
        {/* Single continuous twilight-to-midnight backdrop spanning both sections (zero seam) */}
        <div
          aria-hidden="true"
          data-testid="twilight-unified-backdrop"
          className="pointer-events-none absolute inset-0"
          style={{
            maskImage:
              'linear-gradient(to bottom, transparent 0%, #000 110px, #000 calc(100% - 220px), transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent 0%, #000 110px, #000 calc(100% - 220px), transparent 100%)',
          }}
        >
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, #070B1A 0%, #121936 16%, #242146 34%, #3E2644 48%, #2B1A2E 62%, #19101C 78%, rgba(16, 11, 18, 0.55) 90%, transparent 100%)',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 90% 34% at 50% 48%, rgba(245, 166, 35, 0.22) 0%, rgba(243, 229, 171, 0.1) 36%, rgba(74, 44, 74, 0.12) 60%, transparent 82%)',
            }}
          />
        </div>
        <BirthdayTribute />
        <CandleSurprise />
      </div>
      <LookbookGallery suppressEffects={transitioning} />
    </motion.div>
  );
}
