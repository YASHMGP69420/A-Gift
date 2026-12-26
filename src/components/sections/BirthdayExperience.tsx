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
      <div className="her-evening relative overflow-x-clip">
        {/* Continuous twilight backdrop: crisp start under marquee, extends behind Make a Wish & fades smoothly into Lookbook */}
        <div
          aria-hidden="true"
          data-testid="twilight-unified-backdrop"
          className="pointer-events-none absolute inset-x-0 top-0 -bottom-56"
          style={{
            maskImage:
              'linear-gradient(to bottom, #000 0%, #000 calc(100% - 580px), rgba(0, 0, 0, 0.56) calc(100% - 260px), transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to bottom, #000 0%, #000 calc(100% - 580px), rgba(0, 0, 0, 0.56) calc(100% - 260px), transparent 100%)',
          }}
        >
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, #070B1A 0%, #121936 16%, rgba(24, 28, 58, 0.92) 34%, rgba(16, 22, 48, 0.8) 58%, rgba(12, 16, 36, 0.58) 78%, rgba(7, 10, 22, 0.2) 92%, transparent 100%)',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 92% 30% at 50% 47%, rgba(245, 166, 35, 0.17) 0%, rgba(243, 229, 171, 0.07) 34%, rgba(74, 44, 74, 0.04) 56%, transparent 78%)',
            }}
          />
        </div>
        <BirthdayTribute />
        <RiverDivider />
        <CandleSurprise />
        <WishDawn />
      </div>
      <LookbookGallery suppressEffects={transitioning} />
    </motion.div>
  );
}
