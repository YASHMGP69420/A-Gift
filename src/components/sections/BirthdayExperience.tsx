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
import { Aurora } from '../birthday/Aurora';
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
      <div className="her-evening relative overflow-x-clip">
        {/* Single continuous twilight-to-translucent backdrop: flush under marquee, seamless across In Her Own Light & Make a Wish, lets SilkBackground photo belt shine through the cake */}
        <div
          aria-hidden="true"
          data-testid="twilight-unified-backdrop"
          className="pointer-events-none absolute inset-0"
          style={{
            maskImage:
              'linear-gradient(to bottom, #000 0%, #000 calc(100% - 260px), transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to bottom, #000 0%, #000 calc(100% - 260px), transparent 100%)',
          }}
        >
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, #100c17 0%, #1a1422 16%, rgba(36, 24, 38, 0.94) 32%, rgba(52, 32, 52, 0.64) 48%, rgba(43, 26, 46, 0.28) 62%, rgba(25, 16, 28, 0.12) 78%, transparent 100%)',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 88% 28% at 50% 47%, rgba(201, 162, 143, 0.16) 0%, rgba(232, 195, 196, 0.07) 38%, rgba(74, 44, 74, 0.08) 62%, transparent 82%)',
            }}
          />
        </div>
        <Aurora />
        <BirthdayTribute />
        <RiverDivider />
        <CandleSurprise />
        <WishDawn />
      </div>
      <LookbookGallery suppressEffects={transitioning} />
    </motion.div>
  );
}
