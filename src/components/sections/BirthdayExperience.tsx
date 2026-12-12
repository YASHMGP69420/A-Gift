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

gsap.registerPlugin(ScrollTrigger);

export default function BirthdayExperience() {
  const { activeLook, prefersReducedMotion } = useTheme();
  const hasFiredEntryRef = useRef(false);

  useEffect(() => {
    const mountRafId = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    if (!hasFiredEntryRef.current && activeLook) {
      hasFiredEntryRef.current = true;
      fireEditorialConfetti(activeLook.palette, prefersReducedMotion, 'entry');
    }

    return () => {
      cancelAnimationFrame(mountRafId);
      resetEditorialConfetti();
      requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    };
  }, [activeLook, prefersReducedMotion]);

  return (
    <div data-testid="birthday-experience" className="relative">
      <BirthdayTribute />
      <CandleSurprise />
    </div>
  );
}
