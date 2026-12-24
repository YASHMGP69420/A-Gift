import { useEffect, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { subscribeScroll } from '../../services/frameHub';
import { CursorFlower } from '../chrome/CursorFlower';

// A gentle S-curve repeated down a 24 x 1000 box
const STEM =
  'M12 0 ' +
  Array.from({ length: 10 }, (_, i) => `Q${i % 2 ? 2 : 22} ${i * 100 + 50} 12 ${(i + 1) * 100}`).join(' ');

/** A vine that grows down the left edge and blooms as each section is reached. */
export function ScrollVine() {
  const { activeLook, activeLookIndex } = useTheme();
  const [progress, setProgress] = useState(0);
  const [stops, setStops] = useState<number[]>([]);
  const color = activeLook?.palette.accentPrimary ?? '#E11D48';

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max <= 0) return;
      // Rounded so React only re-renders on visible steps
      setProgress(Math.round(Math.min(1, window.scrollY / max) * 200) / 200);
      const next = Array.from(document.querySelectorAll('main section'))
        .slice(1)
        .map((s) => Math.min(0.97, (s.getBoundingClientRect().top + window.scrollY) / max))
        .map((p) => Math.round(p * 100) / 100);
      setStops((prev) => (prev.join() === next.join() ? prev : next));
    };
    update();
    const unsubscribe = subscribeScroll(update);
    window.addEventListener('resize', update);
    return () => {
      unsubscribe();
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      data-testid="scroll-vine"
      className="pointer-events-none fixed inset-y-0 left-0 z-20 hidden w-6 md:block"
    >
      <svg
        viewBox="0 0 24 1000"
        preserveAspectRatio="none"
        className="h-full w-full"
        style={{ clipPath: `inset(0 0 ${(1 - progress) * 100}% 0)` }}
      >
        <path d={STEM} fill="none" stroke="#4d7c4d" strokeWidth={2} vectorEffect="non-scaling-stroke" />
      </svg>
      {stops.map((stop, i) => (
        <span
          key={i}
          className={`absolute left-0.5 h-5 w-5 -translate-y-1/2 transition-transform duration-500 ${
            progress >= stop - 0.01 ? 'scale-100' : 'scale-0'
          }`}
          style={{ top: `${stop * 100}%` }}
        >
          <CursorFlower lookIndex={activeLookIndex} color={color} className="h-full w-full" />
        </span>
      ))}
    </div>
  );
}
