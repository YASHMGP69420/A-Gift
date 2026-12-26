import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'motion/react';
import { useTheme } from '../../context/ThemeContext';
import {
  fireEditorialConfetti,
  resetEditorialConfetti,
} from '../../services/editorialConfetti';
import { RiverDivider, WishDawn } from '../birthday/HerEvening';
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
      {/* Single unbroken twilight backdrop behind BirthdayTribute, RiverDivider, CandleSurprise, and top of Lookbook */}
      <div
        aria-hidden="true"
        data-testid="twilight-unified-backdrop"
        className="pointer-events-none absolute inset-0"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, #070B1A 0%, #101733 22%, #121936 42%, #0E142B 58%, rgba(11, 16, 36, 0.62) 72%, rgba(7, 9, 20, 0.24) 86%, rgba(5, 4, 8, 0) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 92% 28% at 50% 42%, rgba(245, 166, 35, 0.16) 0%, rgba(243, 229, 171, 0.065) 34%, rgba(74, 44, 74, 0.03) 56%, transparent 76%)',
          }}
        />
      </div>
      <div className="her-evening relative z-10 overflow-x-clip">
        <BirthdayTribute />
        <RiverDivider />
        <CandleSurprise />
        <WishDawn />
      </div>
      <LookbookGallery suppressEffects={transitioning} />
    </motion.div>
  );
}
