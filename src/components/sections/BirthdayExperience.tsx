import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useTheme } from '../../context/ThemeContext';
import {
  fireEditorialConfetti,
  resetEditorialConfetti,
} from '../../services/editorialConfetti';
import { BirthdayTribute } from './BirthdayTribute';
import { CandleSurprise } from './CandleSurprise';
import { LookbookGallery } from './LookbookGallery';

gsap.registerPlugin(ScrollTrigger);

export default function BirthdayExperience() {
  const { activeLook, prefersReducedMotion } = useTheme();
  const hasFiredEntryRef = useRef(false);
  const activeLookRef = useRef(activeLook);
  const reducedMotionRef = useRef(prefersReducedMotion);

  activeLookRef.current = activeLook;
  reducedMotionRef.current = prefersReducedMotion;

  useEffect(() => {
    const refreshTriggers = () => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    };

    const mountRafId = requestAnimationFrame(refreshTriggers);
    const settleTimerId = window.setTimeout(refreshTriggers, 120);

    if (!hasFiredEntryRef.current && activeLookRef.current) {
      hasFiredEntryRef.current = true;
      fireEditorialConfetti(
        activeLookRef.current.palette,
        reducedMotionRef.current,
        'entry',
      );
    }

    return () => {
      cancelAnimationFrame(mountRafId);
      window.clearTimeout(settleTimerId);
      resetEditorialConfetti();
      requestAnimationFrame(() => {
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      });
    };
  }, []);

  return (
    <div data-testid="birthday-experience" className="relative">
      <BirthdayTribute />
      <CandleSurprise />
      <LookbookGallery />
    </div>
  );
}
