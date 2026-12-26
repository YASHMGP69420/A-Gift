import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { subscribeResize, subscribeScroll } from '../../services/frameHub';
import { CursorFlower } from '../chrome/CursorFlower';

// A gentle S-curve repeated down a 24 x 1000 box
const STEM =
  'M12 0 ' +
  Array.from({ length: 10 }, (_, i) => `Q${i % 2 ? 2 : 22} ${i * 100 + 50} 12 ${(i + 1) * 100}`).join(' ');

// Small natural leaves tucked along the original S-curve bends
const LEAVES: ReadonlyArray<{ d: string; fill: string }> = [
  { d: 'M17 48 C23 41, 24 34, 19 36 C16 40, 15 44, 17 48Z', fill: '#4d7c4d' },
  { d: 'M7 148 C1 141, 0 134, 5 136 C8 140, 9 144, 7 148Z', fill: '#3f683f' },
  { d: 'M17 248 C23 241, 24 234, 19 236 C16 240, 15 244, 17 248Z', fill: '#4d7c4d' },
  { d: 'M7 348 C1 341, 0 334, 5 336 C8 340, 9 344, 7 348Z', fill: '#3f683f' },
  { d: 'M17 448 C23 441, 24 434, 19 436 C16 440, 15 444, 17 448Z', fill: '#4d7c4d' },
  { d: 'M7 548 C1 541, 0 534, 5 536 C8 540, 9 544, 7 548Z', fill: '#3f683f' },
  { d: 'M17 648 C23 641, 24 634, 19 636 C16 640, 15 644, 17 648Z', fill: '#4d7c4d' },
  { d: 'M7 748 C1 741, 0 734, 5 736 C8 740, 9 744, 7 748Z', fill: '#3f683f' },
  { d: 'M17 848 C23 841, 24 834, 19 836 C16 840, 15 844, 17 848Z', fill: '#4d7c4d' },
  { d: 'M7 948 C1 941, 0 934, 5 936 C8 940, 9 944, 7 948Z', fill: '#3f683f' },
];

// Extra flowers placed along the original stem between sections
const EXTRA_BLOOMS = [0.06, 0.22, 0.36, 0.52, 0.68, 0.84, 0.96] as const;

/** A vine that grows down the left edge and blooms as each section is reached. */
export function ScrollVine() {
  const { activeLook, activeLookIndex } = useTheme();
  const [stops, setStops] = useState<number[]>([]);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const flowerRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const maxScrollRef = useRef(0);
  const stopsRef = useRef<number[]>([]);
  const lastClipRef = useRef(-1);
  const color = activeLook?.palette.accentPrimary ?? '#E11D48';
  const secondary = activeLook?.palette.accentSecondary ?? '#FDA4AF';

  const allStops = [...stops, ...EXTRA_BLOOMS].sort((a, b) => a - b);
  stopsRef.current = allStops;

  useEffect(() => {
    const paint = () => {
      const max = maxScrollRef.current;
      if (max <= 0) return;
      const progress = Math.min(1, Math.max(0, window.scrollY / max));
      const pct = Math.round((1 - progress) * 200) / 2;
      if (pct !== lastClipRef.current) {
        lastClipRef.current = pct;
        if (svgRef.current) {
          svgRef.current.style.clipPath = `inset(0 0 ${pct}% 0)`;
        }
      }
      const list = stopsRef.current;
      for (let i = 0; i < list.length; i += 1) {
        const el = flowerRefs.current[i];
        if (!el) continue;
        const shouldBloom = progress >= list[i]! - 0.01;
        const nextScale = shouldBloom ? '1' : '0';
        if (el.dataset.bloomed !== nextScale) {
          el.dataset.bloomed = nextScale;
          el.style.transform = `translateY(-50%) scale(${nextScale})`;
        }
      }
    };

    const measure = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      maxScrollRef.current = Math.max(0, max);
      if (max > 0) {
        const next = Array.from(document.querySelectorAll('main section'))
          .slice(1)
          .map((s) => Math.min(0.97, (s.getBoundingClientRect().top + window.scrollY) / max))
          .map((p) => Math.round(p * 100) / 100);
        setStops((prev) => (prev.join() === next.join() ? prev : next));
      }
      paint();
    };

    let measureTimer = 0;
    const scheduleMeasure = () => {
      if (measureTimer) return;
      measureTimer = window.setTimeout(() => {
        measureTimer = 0;
        measure();
      }, 120);
    };

    measure();
    const unsubScroll = subscribeScroll(paint);
    const unsubResize = subscribeResize(scheduleMeasure);
    const mainEl = document.querySelector('main');
    const ro =
      mainEl && typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(scheduleMeasure)
        : null;
    if (mainEl) ro?.observe(mainEl);

    return () => {
      if (measureTimer) window.clearTimeout(measureTimer);
      unsubScroll();
      unsubResize();
      ro?.disconnect();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      data-testid="scroll-vine"
      className="pointer-events-none fixed inset-y-0 left-0 z-20 hidden w-6 md:block"
    >
      <svg
        ref={svgRef}
        viewBox="0 0 24 1000"
        preserveAspectRatio="none"
        className="h-full w-full"
        style={{ clipPath: 'inset(0 0 100% 0)' }}
      >
        <path d={STEM} fill="none" stroke="#4d7c4d" strokeWidth={2} vectorEffect="non-scaling-stroke" />
        {LEAVES.map((leaf, i) => (
          <path key={i} d={leaf.d} fill={leaf.fill} fillOpacity={0.9} />
        ))}
      </svg>
      {allStops.map((stop, i) => (
        <span
          key={i}
          ref={(el) => {
            flowerRefs.current[i] = el;
          }}
          data-bloomed="0"
          className="absolute left-0.5 h-5 w-5 transition-transform duration-500"
          style={{
            top: `${stop * 100}%`,
            transform: 'translateY(-50%) scale(0)',
          }}
        >
          <CursorFlower
            lookIndex={activeLookIndex}
            color={i % 2 === 0 ? color : secondary}
            className="h-full w-full"
          />
        </span>
      ))}
    </div>
  );
}
