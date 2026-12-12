import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'motion/react';
import { useTheme } from '../../context/ThemeContext';
import {
  fireEditorialConfetti,
  resetEditorialConfetti,
} from '../../services/editorialConfetti';
import { BirthdayParticles } from '../react-bits/BirthdayParticles';
import { BirthdayTribute } from './BirthdayTribute';
import { CandleSurprise } from './CandleSurprise';
import { LookbookGallery } from './LookbookGallery';

gsap.registerPlugin(ScrollTrigger);

export interface BirthdayExperienceProps {
  introActive?: boolean;
}

export default function BirthdayExperience({
  introActive = false,
}: BirthdayExperienceProps) {
  const { activeLook, prefersReducedMotion } = useTheme();
  const hasFiredEntryRef = useRef(false);
  const activeLookRef = useRef(activeLook);
  const reducedMotionRef = useRef(prefersReducedMotion);

  activeLookRef.current = activeLook;
  reducedMotionRef.current = prefersReducedMotion;

  useEffect(() => {
    if (introActive || hasFiredEntryRef.current || !activeLookRef.current) {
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
    }, 16);

    return () => {
      window.clearTimeout(burstTimerId);
    };
  }, [introActive]);

  useEffect(() => {
    const refreshTriggers = () => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    };

    const mountRafId = requestAnimationFrame(refreshTriggers);
    const settleTimerId = window.setTimeout(refreshTriggers, 120);

    return () => {
      cancelAnimationFrame(mountRafId);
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
      <BirthdayParticles />
      <BirthdayTribute />
      <CandleSurprise />
      <LookbookGallery />
    </motion.div>
  );
}
