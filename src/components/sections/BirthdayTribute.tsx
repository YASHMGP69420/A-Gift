import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Flame, Sparkles, X } from 'lucide-react';
import { AnimatePresence, LayoutGroup, motion, type Variants } from 'motion/react';
import { useTheme } from '../../context/ThemeContext';
import { BIRTHDAY_DATA } from '../../data/birthday';
import {
  CanopySprig,
  FairyLightSwag,
  HerDetails,
  JhumkaDivider,
  WhiteBlossom,
} from '../birthday/HerEvening';
import { ScrollReveal } from '../react-bits/ScrollReveal';
import { ShinyText } from '../react-bits/ShinyText';
import './BirthdayTribute.css';

interface StarSpec {
  id: number;
  leftPct: number;
  topPct: number;
  sizePx: number;
  delaySec: number;
  durationSec: number;
}

interface AmbientLanternSpec {
  id: number;
  leftPct: number;
  sizePx: number;
  driftX: string;
  durationSec: number;
  delaySec: number;
  peakOpacity: number;
}

interface ReleasedLantern {
  id: number;
  leftPct: number;
  driftX: number;
  durationSec: number;
  scale: number;
}

const MAX_RELEASED_LANTERNS = 12;

const CARD_EXIT_MS = 240;
const LANTERN_MORPH_DURATION = 0.62;

const SPOTLIGHT_EASE = [0.22, 1, 0.36, 1] as const;
const SPOTLIGHT_EXIT_EASE = [0.4, 0, 1, 1] as const;

const d = (reduced: boolean, sec: number) => (reduced ? 0 : sec);

const spotlightHaloVariants: Variants = {
  hidden: { opacity: 0, scale: 0.55 },
  visible: (reduced: boolean) => ({
    opacity: 1,
    scale: 1,
    transition: {
      duration: d(reduced, 0.85),
      delay: d(reduced, 0.08),
      ease: SPOTLIGHT_EASE,
    },
  }),
  exit: (reduced: boolean) => ({
    opacity: 0,
    scale: 0.85,
    transition: {
      duration: d(reduced, 0.24),
      delay: 0,
      ease: SPOTLIGHT_EXIT_EASE,
    },
  }),
};

const spotlightCardVariants: Variants = {
  hidden: { opacity: 0, x: -24, scale: 0.96 },
  visible: (reduced: boolean) => ({
    opacity: 1,
    x: 0,
    scale: 1,
    transition: {
      duration: d(reduced, 0.58),
      delay: d(reduced, 0.24),
      ease: SPOTLIGHT_EASE,
    },
  }),
  exit: (reduced: boolean) => ({
    opacity: 0,
    x: -16,
    scale: 0.97,
    transition: {
      duration: d(reduced, 0.22),
      delay: 0,
      ease: SPOTLIGHT_EXIT_EASE,
    },
  }),
};

const spotlightInnerVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: (reduced: boolean) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: d(reduced, 0.42),
      delay: d(reduced, 0.46),
      ease: SPOTLIGHT_EASE,
    },
  }),
  exit: (reduced: boolean) => ({
    opacity: 0,
    y: -4,
    transition: {
      duration: d(reduced, 0.14),
      delay: 0,
      ease: SPOTLIGHT_EXIT_EASE,
    },
  }),
};

const STARS: StarSpec[] = [
  { id: 1, leftPct: 4, topPct: 8, sizePx: 1.5, delaySec: 0.2, durationSec: 3.4 },
  { id: 2, leftPct: 11, topPct: 16, sizePx: 2, delaySec: 1.1, durationSec: 4.2 },
  { id: 3, leftPct: 17, topPct: 6, sizePx: 1, delaySec: 2.0, durationSec: 3.1 },
  { id: 4, leftPct: 23, topPct: 24, sizePx: 1.5, delaySec: 0.6, durationSec: 4.6 },
  { id: 5, leftPct: 28, topPct: 11, sizePx: 2.5, delaySec: 1.8, durationSec: 3.8 },
  { id: 6, leftPct: 34, topPct: 31, sizePx: 1, delaySec: 0.9, durationSec: 4.0 },
  { id: 7, leftPct: 39, topPct: 5, sizePx: 1.5, delaySec: 2.4, durationSec: 3.5 },
  { id: 8, leftPct: 45, topPct: 19, sizePx: 2, delaySec: 0.4, durationSec: 4.9 },
  { id: 9, leftPct: 51, topPct: 9, sizePx: 1.5, delaySec: 1.5, durationSec: 3.3 },
  { id: 10, leftPct: 57, topPct: 27, sizePx: 1, delaySec: 2.7, durationSec: 4.1 },
  { id: 11, leftPct: 62, topPct: 13, sizePx: 2.5, delaySec: 0.7, durationSec: 4.4 },
  { id: 12, leftPct: 68, topPct: 6, sizePx: 1.5, delaySec: 1.9, durationSec: 3.2 },
  { id: 13, leftPct: 73, topPct: 22, sizePx: 2, delaySec: 0.3, durationSec: 4.7 },
  { id: 14, leftPct: 79, topPct: 10, sizePx: 1.5, delaySec: 2.2, durationSec: 3.9 },
  { id: 15, leftPct: 84, topPct: 29, sizePx: 1, delaySec: 1.2, durationSec: 4.3 },
  { id: 16, leftPct: 90, topPct: 7, sizePx: 2, delaySec: 0.5, durationSec: 3.6 },
  { id: 17, leftPct: 95, topPct: 18, sizePx: 1.5, delaySec: 1.7, durationSec: 4.5 },
  { id: 18, leftPct: 8, topPct: 36, sizePx: 1.5, delaySec: 2.1, durationSec: 3.7 },
  { id: 19, leftPct: 21, topPct: 41, sizePx: 2, delaySec: 0.8, durationSec: 4.8 },
  { id: 20, leftPct: 32, topPct: 14, sizePx: 1, delaySec: 2.9, durationSec: 3.4 },
  { id: 21, leftPct: 47, topPct: 38, sizePx: 1.5, delaySec: 1.4, durationSec: 4.0 },
  { id: 22, leftPct: 59, topPct: 42, sizePx: 1, delaySec: 0.1, durationSec: 3.5 },
  { id: 23, leftPct: 66, topPct: 34, sizePx: 2, delaySec: 2.3, durationSec: 4.2 },
  { id: 24, leftPct: 77, topPct: 39, sizePx: 1.5, delaySec: 1.0, durationSec: 3.8 },
  { id: 25, leftPct: 87, topPct: 44, sizePx: 1, delaySec: 2.6, durationSec: 4.6 },
  { id: 26, leftPct: 93, topPct: 33, sizePx: 2, delaySec: 0.4, durationSec: 3.3 },
];

const AMBIENT_LANTERNS: AmbientLanternSpec[] = [
  { id: 1, leftPct: 9, sizePx: 16, driftX: '18px', durationSec: 24, delaySec: -4, peakOpacity: 0.52 },
  { id: 2, leftPct: 22, sizePx: 12, driftX: '-14px', durationSec: 29, delaySec: -14, peakOpacity: 0.4 },
  { id: 3, leftPct: 35, sizePx: 18, driftX: '12px', durationSec: 21, delaySec: -8, peakOpacity: 0.55 },
  { id: 4, leftPct: 48, sizePx: 11, driftX: '-16px', durationSec: 27, delaySec: -19, peakOpacity: 0.36 },
  { id: 5, leftPct: 64, sizePx: 15, driftX: '16px', durationSec: 23, delaySec: -2, peakOpacity: 0.48 },
  { id: 6, leftPct: 78, sizePx: 13, driftX: '-12px', durationSec: 30, delaySec: -11, peakOpacity: 0.42 },
  { id: 7, leftPct: 91, sizePx: 17, driftX: '-18px', durationSec: 19, delaySec: -7, peakOpacity: 0.5 },
];

const HERO_LANTERN_LAYOUT = [
  { offsetClass: 'md:mt-14', floatDurationSec: 6.2, floatDelaySec: 0 },
  { offsetClass: 'md:mt-2', floatDurationSec: 5.6, floatDelaySec: -1.6 },
  { offsetClass: 'md:mt-4', floatDurationSec: 6.8, floatDelaySec: -3.1 },
  { offsetClass: 'md:mt-16', floatDurationSec: 5.9, floatDelaySec: -0.9 },
] as const;

function PaperLanternSvg({
  idPrefix,
  className,
}: {
  idPrefix: string;
  className: string;
}) {
  const gradientId = `${idPrefix}-body`;
  const glowId = `${idPrefix}-halo`;

  return (
    <svg viewBox="0 0 100 120" className={className} aria-hidden="true">
      <defs>
        <radialGradient
          id={gradientId}
          cx="50%"
          cy="58%"
          r="62%"
          fx="50%"
          fy="62%"
        >
          <stop offset="0%" stopColor="#FFF7E0" />
          <stop offset="46%" stopColor="#FDBA74" />
          <stop offset="86%" stopColor="#EA580C" />
          <stop offset="100%" stopColor="#9A3412" />
        </radialGradient>
        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFDF5" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#FCD34D" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Tapered rounded-trapezoid paper lantern body */}
      <path
        d="M28 18 Q50 10 72 18 L82 68 Q83 84 68 92 L32 92 Q17 84 18 68 Z"
        fill={`url(#${gradientId})`}
        stroke="#F3E5AB"
        strokeOpacity="0.35"
        strokeWidth="1"
      />

      {/* Subtle vertical bamboo rib lines */}
      <path
        d="M39 15 Q32 54 38 92 M50 13 L50 92 M61 15 Q68 54 62 92"
        fill="none"
        stroke="#7C2D12"
        strokeOpacity="0.28"
        strokeWidth="1"
      />
      <path
        d="M23 44 Q50 49 77 44 M20 70 Q50 75 80 70"
        fill="none"
        stroke="#7C2D12"
        strokeOpacity="0.16"
        strokeWidth="0.9"
      />

      {/* Inner warm halo & teardrop flame */}
      <circle cx="50" cy="70" r="18" fill={`url(#${glowId})`} />
      <path
        className="twilight-flame"
        d="M50 56 Q56 66 53 75 Q50 80 47 75 Q44 66 50 56 Z"
        fill="#FFFDF2"
      />

      {/* Dark bronze top rim & base opening */}
      <ellipse
        cx="50"
        cy="92"
        rx="20"
        ry="4.5"
        fill="#3B1D0E"
        stroke="#B45309"
        strokeOpacity="0.65"
        strokeWidth="1"
      />
      <path
        d="M34 92 L38 101 M66 92 L62 101 M50 96 L50 101"
        stroke="#92400E"
        strokeOpacity="0.7"
        strokeWidth="1.2"
      />
      <ellipse
        cx="50"
        cy="101"
        rx="12"
        ry="2"
        fill="#2A1409"
        stroke="#D4AF37"
        strokeOpacity="0.4"
        strokeWidth="0.8"
      />
    </svg>
  );
}

export function BirthdayTribute() {
  const { prefersReducedMotion } = useTheme();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [spotlightId, setSpotlightId] = useState<string | null>(null);
  const [cardVisible, setCardVisible] = useState(false);
  const [releasedLanterns, setReleasedLanterns] = useState<ReleasedLantern[]>([]);
  const [releasedCount, setReleasedCount] = useState(0);
  const [calmPulse, setCalmPulse] = useState(false);

  const nextLanternIdRef = useRef(1);
  const timersRef = useRef<Map<number, number>>(new Map());
  const calmPulseTimerRef = useRef<number | null>(null);
  const exitTimerRef = useRef<number | null>(null);

  const spotlightNote =
    BIRTHDAY_DATA.memoryNotes.find((item) => item.id === spotlightId) ?? null;

  const lanternMorphTransition = {
    layout: {
      duration: d(prefersReducedMotion, LANTERN_MORPH_DURATION),
      ease: SPOTLIGHT_EASE,
    },
  };

  const clearExitTimer = useCallback(() => {
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
  }, []);

  const removeReleasedLantern = useCallback((id: number) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setReleasedLanterns((prev) => prev.filter((lantern) => lantern.id !== id));
  }, []);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
      timers.clear();
      if (calmPulseTimerRef.current !== null) {
        window.clearTimeout(calmPulseTimerRef.current);
      }
      clearExitTimer();
    };
  }, [clearExitTimer]);

  const handleCloseLantern = useCallback(() => {
    clearExitTimer();
    setActiveId(null);
    setCardVisible(false);

    if (prefersReducedMotion) {
      setSpotlightId(null);
      return;
    }

    exitTimerRef.current = window.setTimeout(() => {
      setSpotlightId(null);
      exitTimerRef.current = null;
    }, CARD_EXIT_MS);
  }, [clearExitTimer, prefersReducedMotion]);

  const handleToggleLantern = useCallback(
    (id: string) => {
      clearExitTimer();

      if (prefersReducedMotion) {
        const next = activeId === id ? null : id;
        setActiveId(next);
        setSpotlightId(next);
        setCardVisible(next !== null);
        return;
      }

      // Open
      if (spotlightId === null) {
        setActiveId(id);
        setSpotlightId(id);
        setCardVisible(true);
        return;
      }

      // Close
      if (activeId === id || spotlightId === id) {
        setActiveId(null);
        setCardVisible(false);
        exitTimerRef.current = window.setTimeout(() => {
          setSpotlightId(null);
          exitTimerRef.current = null;
        }, CARD_EXIT_MS);
        return;
      }

      // Switch
      setActiveId(id);
      setCardVisible(false);
      exitTimerRef.current = window.setTimeout(() => {
        setSpotlightId(id);
        setCardVisible(true);
        exitTimerRef.current = null;
      }, CARD_EXIT_MS);
    },
    [activeId, clearExitTimer, prefersReducedMotion, spotlightId],
  );

  const handleStepLantern = useCallback(
    (delta: -1 | 1) => {
      const notes = BIRTHDAY_DATA.memoryNotes;
      if (notes.length <= 1) return;
      const currentIdx = notes.findIndex(
        (item) => item.id === (activeId ?? spotlightId),
      );
      const safeIdx = currentIdx === -1 ? 0 : currentIdx;
      const nextNote = notes[(safeIdx + delta + notes.length) % notes.length];
      if (!nextNote) return;
      handleToggleLantern(nextNote.id);
    },
    [activeId, handleToggleLantern, spotlightId],
  );

  useEffect(() => {
    if (activeId === null) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        handleCloseLantern();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleStepLantern(1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handleStepLantern(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeId, handleCloseLantern, handleStepLantern]);

  const handleReleaseLantern = useCallback(() => {
    const id = nextLanternIdRef.current++;
    const leftPct = 22 + Math.random() * 56;
    const driftX = Math.round((Math.random() - 0.5) * 90);
    const durationSec = 9 + Math.random() * 5;
    const scale = 0.85 + Math.random() * 0.45;

    setReleasedCount((count) => count + 1);
    setReleasedLanterns((prev) => {
      const next = [...prev, { id, leftPct, driftX, durationSec, scale }];
      if (next.length > MAX_RELEASED_LANTERNS) {
        const dropped = next.slice(0, next.length - MAX_RELEASED_LANTERNS);
        for (const item of dropped) {
          const oldTimer = timersRef.current.get(item.id);
          if (oldTimer !== undefined) {
            window.clearTimeout(oldTimer);
            timersRef.current.delete(item.id);
          }
        }
        return next.slice(-MAX_RELEASED_LANTERNS);
      }
      return next;
    });

    if (prefersReducedMotion) {
      setCalmPulse(true);
      if (calmPulseTimerRef.current !== null) {
        window.clearTimeout(calmPulseTimerRef.current);
      }
      calmPulseTimerRef.current = window.setTimeout(() => {
        setCalmPulse(false);
        calmPulseTimerRef.current = null;
      }, 900);
      return;
    }

    // Fallback cleanup in case onAnimationEnd is skipped (e.g. backgrounded tab)
    const fallbackTimer = window.setTimeout(() => {
      removeReleasedLantern(id);
    }, (durationSec + 1.2) * 1000);
    timersRef.current.set(id, fallbackTimer);
  }, [prefersReducedMotion, removeReleasedLantern]);

  const wishCountLabel =
    releasedCount === 1 ? '1 wish released' : `${releasedCount} wishes released`;

  return (
    <section
      id="birthday-tribute"
      aria-label="Birthday Tribute"
      className={`relative overflow-x-clip text-[#FAF8F5] [content-visibility:auto] [contain-intrinsic-size:auto_860px] ${
        prefersReducedMotion ? 'twilight-reduced-motion' : ''
      }`}
    >
      {/* Layer 2: Deterministic twinkling starfield */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {STARS.map((star) => (
          <span
            key={star.id}
            className="twilight-star absolute rounded-full bg-[#FFF8E7]"
            style={{
              left: `${star.leftPct}%`,
              top: `${star.topPct}%`,
              width: `${star.sizePx}px`,
              height: `${star.sizePx}px`,
              animationDelay: `${star.delaySec}s`,
              animationDuration: `${star.durationSec}s`,
            }}
          />
        ))}
      </div>

      {/* Layer 3: Distant ambient drifting glow lanterns (multi-stop radial gradient, no blur filter) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{
          maskImage:
            'linear-gradient(to bottom, #000 0%, #000 calc(100% - 160px), transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, #000 0%, #000 calc(100% - 160px), transparent 100%)',
        }}
      >
        {AMBIENT_LANTERNS.map((orb) => {
          const style = {
            left: `${orb.leftPct}%`,
            '--drift-x': orb.driftX,
            '--lantern-peak-opacity': orb.peakOpacity,
            animationDuration: `${orb.durationSec}s`,
            animationDelay: `${orb.delaySec}s`,
          } as CSSProperties;

          return (
            <div
              key={orb.id}
              className="twilight-lantern-ambient absolute inset-y-0"
              style={style}
            >
              <span
                className="absolute bottom-[10%] -translate-x-1/2 rounded-full"
                style={{
                  width: `${orb.sizePx}px`,
                  height: `${orb.sizePx * 1.25}px`,
                  background:
                    'radial-gradient(ellipse at 50% 58%, rgba(255, 247, 224, 0.95) 0%, rgba(253, 186, 116, 0.65) 38%, rgba(234, 88, 12, 0.22) 68%, transparent 100%)',
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Layer 4: User-released wish lanterns */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{
          maskImage:
            'linear-gradient(to bottom, #000 0%, #000 calc(100% - 160px), transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, #000 0%, #000 calc(100% - 160px), transparent 100%)',
        }}
      >
        {releasedLanterns.map((lantern, idx) => {
          const style = {
            left: `${lantern.leftPct}%`,
            '--drift-x': `${lantern.driftX}px`,
            '--lantern-scale': lantern.scale,
            '--lantern-peak-opacity': 0.9,
            animationDuration: `${lantern.durationSec}s`,
          } as CSSProperties;

          return (
            <div
              key={lantern.id}
              data-testid="released-lantern"
              className="twilight-lantern-released absolute inset-y-0"
              style={style}
              onAnimationEnd={() => removeReleasedLantern(lantern.id)}
            >
              <span
                className="absolute -translate-x-1/2 rounded-full"
                style={{
                  bottom: prefersReducedMotion
                    ? `${16 + (idx % 4) * 14}%`
                    : '8%',
                  width: '26px',
                  height: '32px',
                  background:
                    'radial-gradient(ellipse at 50% 58%, rgba(255, 247, 224, 0.98) 0%, rgba(253, 186, 116, 0.8) 36%, rgba(234, 88, 12, 0.34) 68%, transparent 100%)',
                }}
              />
            </div>
          );
        })}
      </div>

      <HerDetails />
      <FairyLightSwag />
      <CanopySprig side="left" />
      <CanopySprig side="right" />

      {/* Foreground Content */}
      <div className="relative z-10 mx-auto max-w-[1440px] px-5 pt-10 pb-12 md:px-10 md:pt-14 md:pb-16 lg:px-14">
        {/* Layer 5: Header & concise editorial dedication */}
        <ScrollReveal
          as="div"
          highlightColor={null}
          mode="scrub"
          splitBy="words"
          effect="fade"
          stagger={0.05}
          duration={0.8}
          smoothing={0}
          baseOpacity={0.1}
          baseRotation={3}
          baseOffset={0}
          enableBlur={false}
          blurStrength={4}
        >
          <header className="mx-auto max-w-3xl text-center">
            <p className="inline-flex items-center gap-2 font-label text-xs font-normal uppercase tracking-[0.18em] text-[#F3E5AB]/90">
              <Sparkles className="h-3.5 w-3.5 text-[#FDBA74]" aria-hidden="true" />
              <ShinyText text={BIRTHDAY_DATA.tributeEyebrow} />
            </p>
            <h2 className="mt-3 font-display text-[clamp(44px,7vw,108px)] font-bold uppercase leading-[0.9] tracking-[-0.03em]">
              <ShinyText
                text={BIRTHDAY_DATA.tributeTitle}
                color="#D8C79B"
                shineColor="#FFF8E7"
                speed={2.4}
                shineWidth={54}
                softness={0.95}
                trigger="loop"
                glow={0.45}
                yoyo
                followPointer
              />
            </h2>
            <JhumkaDivider />
            <p className="mx-auto mt-5 max-w-2xl font-serif text-[16px] leading-[1.8] text-[#FAF8F5]/85 md:text-[17px]">
              {BIRTHDAY_DATA.essayParagraphs[0]}
            </p>
          </header>
        </ScrollReveal>

        {/* Layers 6 & 7: Persistent 4-lantern strip & single-lantern spotlight stage */}
        <LayoutGroup id="birthday-lanterns">
          <div className="flex flex-col">
            {/* Layer 6: 4 interactive hero paper lanterns (permanently mounted; staggered fly-up on scroll into view) */}
            <div className="order-2">
              <div
                aria-label="Birthday Wish Lanterns"
                className={`mx-auto grid max-w-4xl grid-cols-2 place-items-center gap-x-4 md:grid-cols-4 md:items-start md:gap-y-0 ${
                  spotlightNote
                    ? 'mt-8 gap-y-4 md:mt-10 md:gap-x-6'
                    : 'mt-7 gap-y-8 md:mt-9 md:gap-x-8'
                }`}
              >
                {BIRTHDAY_DATA.memoryNotes.map((note, idx) => {
                  const isSelected = activeId === note.id;
                  const isSpotlighted = spotlightId === note.id;
                  const isDimmed = activeId !== null && !isSelected;
                  const layout = HERO_LANTERN_LAYOUT[idx] ?? HERO_LANTERN_LAYOUT[0];

                  return (
                    <motion.div
                      key={note.id}
                      initial={
                        prefersReducedMotion
                          ? false
                          : {
                              opacity: 0,
                              y: 140,
                              scale: 0.88,
                              rotate: idx % 2 === 0 ? -5 : 5,
                            }
                      }
                      whileInView={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                      viewport={{ once: true, amount: 0.12 }}
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.95,
                        delay: prefersReducedMotion ? 0 : idx * 0.14,
                        ease: SPOTLIGHT_EASE,
                      }}
                      className={`flex flex-col items-center ${
                        spotlightNote ? 'mt-0' : layout.offsetClass
                      }`}
                    >
                      <div
                        className="twilight-lantern-hero"
                        style={{
                          animationDuration: `${layout.floatDurationSec}s`,
                          animationDelay: `${layout.floatDelaySec}s`,
                          animationPlayState:
                            isSelected || isSpotlighted || prefersReducedMotion
                              ? 'paused'
                              : 'running',
                        }}
                      >
                        <button
                          type="button"
                          aria-pressed={isSelected}
                          aria-label={`${note.author} — ${note.role}. ${
                            isSelected ? 'Close' : 'Open'
                          } birthday wish.`}
                          onClick={() => handleToggleLantern(note.id)}
                          className={`group relative flex min-h-[48px] min-w-[48px] cursor-pointer flex-col items-center rounded-2xl px-4 py-3 transition-[transform,opacity,background-color,box-shadow] ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3E5AB] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1B1A38] ${
                            prefersReducedMotion ? 'duration-0' : 'duration-300'
                          } ${
                            isSelected
                              ? 'scale-[0.9] bg-[#F3E5AB]/[0.08] opacity-100 ring-1 ring-[#F3E5AB]/70'
                              : isDimmed
                                ? 'scale-[0.78] opacity-50 hover:scale-[0.86] hover:bg-[#F3E5AB]/[0.05] hover:opacity-85 hover:ring-1 hover:ring-[#F3E5AB]/30'
                                : 'hover:scale-105 hover:bg-[#F3E5AB]/[0.06] hover:ring-1 hover:ring-[#F3E5AB]/40'
                          }`}
                        >
                          {/* Static radial-gradient halo behind SVG lantern */}
                          <span
                            aria-hidden="true"
                            className={`pointer-events-none absolute -top-2 left-1/2 h-32 w-32 -translate-x-1/2 rounded-full transition-opacity ease-out ${
                              prefersReducedMotion ? 'duration-0' : 'duration-300'
                            } ${
                              isSelected
                                ? 'opacity-100'
                                : 'opacity-70 group-hover:opacity-100'
                            }`}
                            style={{
                              background:
                                'radial-gradient(circle, rgba(253, 186, 116, 0.38) 0%, rgba(243, 229, 171, 0.16) 44%, transparent 72%)',
                            }}
                          />

                          {/* Mutually exclusive shared-element lantern or ghost anchor */}
                          {isSpotlighted ? (
                            <span
                              aria-hidden="true"
                              data-testid={`lantern-anchor-${note.id}`}
                              className="relative z-10 aspect-[5/6] h-28 w-24 rounded-xl border border-dashed border-[#F3E5AB]/45 bg-[#F3E5AB]/[0.04] md:h-32 md:w-28"
                            />
                          ) : (
                            <motion.div
                              layout
                              layoutId={`lantern-morph-${note.id}`}
                              transition={lanternMorphTransition}
                              className="relative z-10 aspect-[5/6] h-28 w-24 md:h-32 md:w-28"
                            >
                              <PaperLanternSvg
                                idPrefix={`twilight-lantern-${note.id}`}
                                className="h-full w-full"
                              />
                            </motion.div>
                          )}

                          <span className="relative z-10 mt-1 font-display text-lg font-semibold tracking-[0.04em] text-[#FFF8E7]">
                            {note.author}
                          </span>
                          <span className="relative z-10 mt-0.5 font-label text-[10px] uppercase tracking-[0.16em] text-[#F3E5AB]/75 transition-colors group-hover:text-[#FFF8E7]">
                            {isSelected ? 'Reading' : `${note.index} · Open`}
                          </span>
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Layer 7: Spotlight focus stage OR crisp discoverability cue (both sit above the 4-lantern strip) */}
            <div
              className={
                spotlightNote
                  ? 'order-1 w-full'
                  : 'order-1 mx-auto mt-8 flex justify-center md:mt-10'
              }
            >
              {spotlightNote ? (
                <div className="mx-auto mt-8 grid max-w-5xl grid-cols-1 items-center gap-6 md:mt-10 md:grid-cols-12 md:gap-10">
                  {/* Left: Hoisted shared-element paper lantern (outside card AnimatePresence) */}
                  <div
                    data-testid="spotlight-lantern"
                    aria-hidden="true"
                    className="relative flex flex-col items-center justify-center md:col-span-5"
                  >
                    <AnimatePresence>
                      {cardVisible ? (
                        <motion.span
                          key={`halo-${spotlightNote.id}`}
                          variants={spotlightHaloVariants}
                          custom={prefersReducedMotion}
                          initial="hidden"
                          animate="visible"
                          exit="exit"
                          className="pointer-events-none absolute h-64 w-64 rounded-full md:h-80 md:w-80"
                          style={{
                            background:
                              'radial-gradient(circle, rgba(253, 186, 116, 0.38) 0%, rgba(243, 229, 171, 0.16) 40%, transparent 72%)',
                          }}
                        />
                      ) : null}
                    </AnimatePresence>
                    <motion.div
                      layout
                      layoutId={`lantern-morph-${spotlightNote.id}`}
                      transition={lanternMorphTransition}
                      className="relative z-10 aspect-[5/6] h-56 w-48 md:h-72 md:w-60"
                    >
                      <PaperLanternSvg
                        idPrefix={`spotlight-lantern-${spotlightNote.id}`}
                        className="h-full w-full"
                      />
                    </motion.div>
                  </div>

                  {/* Right: Enlarged ivory & champagne-gold keepsake note card */}
                  <AnimatePresence>
                    {cardVisible ? (
                      <motion.article
                        key={spotlightNote.id}
                        role="region"
                        aria-label={`${spotlightNote.author} birthday wish`}
                        style={{ transformOrigin: 'left center' }}
                        variants={spotlightCardVariants}
                        custom={prefersReducedMotion}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        className="relative rounded-2xl border border-[#D4AF37]/60 bg-[#FAF6EC] p-6 text-[#1C1917] shadow-[0_24px_60px_rgba(7,11,26,0.52)] md:col-span-7 md:p-9"
                      >
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-[6px] rounded-[12px] border border-[#D4AF37]/25"
                        />
                        <WhiteBlossom className="pointer-events-none absolute -right-4 -top-4 h-11 w-14 opacity-95" />

                        <motion.div
                          variants={spotlightInnerVariants}
                          custom={prefersReducedMotion}
                          className="relative flex items-start justify-between gap-4"
                        >
                          <div className="flex items-center gap-4 md:gap-5">
                            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-[#D4AF37]/70 bg-[#EDE3CC] md:h-24 md:w-24">
                              {spotlightNote.portraitUrl ? (
                                <img
                                  src={spotlightNote.portraitUrl}
                                  alt={
                                    spotlightNote.portraitAlt ??
                                    spotlightNote.author
                                  }
                                  loading="lazy"
                                  decoding="async"
                                  style={
                                    spotlightNote.portraitObjectPosition
                                      ? {
                                          objectPosition:
                                            spotlightNote.portraitObjectPosition,
                                        }
                                      : undefined
                                  }
                                  className="h-full w-full object-cover object-top"
                                />
                              ) : null}
                            </div>
                            <div>
                              <span className="inline-block font-label text-[10px] uppercase tracking-[0.18em] text-[#9A7422]">
                                Lantern {spotlightNote.index}
                              </span>
                              <h3 className="font-display text-3xl font-bold leading-tight text-[#1C1917] md:text-4xl">
                                {spotlightNote.author}
                              </h3>
                              <p className="font-label text-[11px] uppercase tracking-[0.14em] text-[#57534E]">
                                {spotlightNote.role}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            aria-label="Close wish card"
                            onClick={handleCloseLantern}
                            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#D4AF37]/40 text-[#44403C] transition-colors hover:bg-[#EDE3CC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8860B]"
                          >
                            <X className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </motion.div>

                        <motion.p
                          variants={spotlightInnerVariants}
                          custom={prefersReducedMotion}
                          className="relative mt-6 font-serif text-[17px] leading-[1.85] text-[#292524] md:text-[19px]"
                        >
                          {spotlightNote.note}
                        </motion.p>

                        <motion.footer
                          variants={spotlightInnerVariants}
                          custom={prefersReducedMotion}
                          className="relative mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#D4AF37]/25 pt-3 font-label text-[10px] uppercase tracking-[0.18em] text-[#78716C]"
                        >
                          <span>{spotlightNote.dateLabel}</span>

                          <div className="flex items-center gap-2">
                            <span className="mr-1 hidden text-[#9A7422]/80 sm:inline">
                              ← → · Esc
                            </span>
                            <button
                              type="button"
                              aria-label="Previous wish note"
                              onClick={() => handleStepLantern(-1)}
                              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#D4AF37]/45 text-[#44403C] transition-colors hover:bg-[#EDE3CC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8860B]"
                            >
                              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <span className="min-w-[3rem] text-center tabular-nums text-[#57534E]">
                              {spotlightNote.index} /{' '}
                              {String(BIRTHDAY_DATA.memoryNotes.length).padStart(2, '0')}
                            </span>
                            <button
                              type="button"
                              aria-label="Next wish note"
                              onClick={() => handleStepLantern(1)}
                              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#D4AF37]/45 text-[#44403C] transition-colors hover:bg-[#EDE3CC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8860B]"
                            >
                              <ChevronRight className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </motion.footer>
                      </motion.article>
                    ) : null}
                  </AnimatePresence>
                </div>
              ) : (
                <AnimatePresence>
                  <motion.p
                    key="lantern-hint"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      transition: { duration: prefersReducedMotion ? 0 : 0.25 },
                    }}
                    exit={{
                      opacity: 0,
                      y: -6,
                      transition: { duration: prefersReducedMotion ? 0 : 0.2 },
                    }}
                    className="inline-flex items-center gap-2 rounded-full border border-[#F3E5AB]/35 bg-[#F3E5AB]/[0.08] px-4 py-1.5 text-center font-label text-[11px] uppercase tracking-[0.18em] text-[#FFF8E7]/95"
                  >
                    <Sparkles className="h-3 w-3 shrink-0 text-[#FDBA74]" aria-hidden="true" />
                    <span className="hidden md:inline">
                      Click a lantern to open its birthday note
                    </span>
                    <span className="md:hidden">
                      Tap a lantern to open its birthday note
                    </span>
                  </motion.p>
                </AnimatePresence>
              )}
            </div>
          </div>
        </LayoutGroup>

        {/* Layer 8: Centered Release a Lantern CTA & polite wish counter */}
        <div className="mt-10 flex flex-col items-center justify-center gap-3 md:mt-12">
          <button
            type="button"
            onClick={handleReleaseLantern}
            className={`inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full border border-[#F3E5AB]/60 bg-gradient-to-b from-[#FDBA74]/25 to-[#EA580C]/20 px-7 font-label text-xs font-medium uppercase tracking-[0.18em] text-[#FFF8E7] transition-transform duration-200 hover:scale-[1.03] hover:border-[#F3E5AB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3E5AB] focus-visible:ring-offset-2 focus-visible:ring-offset-[#2B1A2E] ${
              calmPulse ? 'ring-2 ring-[#F3E5AB]/80' : ''
            }`}
          >
            <Flame className="h-4 w-4 text-[#FDBA74]" aria-hidden="true" />
            <span>Release a Lantern</span>
          </button>

          <p
            aria-live="polite"
            className="min-h-[1.25rem] font-label text-[11px] uppercase tracking-[0.16em] text-[#F3E5AB]/85"
          >
            {releasedCount > 0 ? wishCountLabel : ''}
          </p>
        </div>
      </div>
    </section>
  );
}
