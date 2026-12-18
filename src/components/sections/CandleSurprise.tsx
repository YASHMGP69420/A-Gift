import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { motion } from 'motion/react';
import {
  Heart,
  Mic,
  RotateCcw,
  Sparkles,
  Wind,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { BIRTHDAY_DATA } from '../../data/birthday';
import type { LookPalette } from '../../data/types';
import {
  playConfettiBurstSound,
  unlockBirthdayAudio,
} from '../../services/birthdayAudio';
import { fireEditorialConfetti } from '../../services/editorialConfetti';
import { BlurText } from '../react-bits/BlurText';
import { CircularText } from '../react-bits/CircularText';
import { DecryptedText } from '../react-bits/DecryptedText';
import GlassSurface from '../react-bits/GlassSurface';
import { Magnet } from '../react-bits/Magnet';
import { ScrollReveal } from '../react-bits/ScrollReveal';
import { ShinyText } from '../react-bits/ShinyText';
import { SpotlightCard } from '../react-bits/SpotlightCard';
import { TiltedCard } from '../react-bits/TiltedCard';

interface TaperConfig {
  id: string;
  height: number;
  threshold: number;
  label: string;
}

const TAPERS: readonly TaperConfig[] = [
  { id: 'taper-1', height: 120, threshold: 25, label: 'First architectural taper' },
  { id: 'taper-2', height: 148, threshold: 50, label: 'Second architectural taper' },
  { id: 'taper-3', height: 132, threshold: 75, label: 'Third architectural taper' },
  { id: 'taper-4', height: 112, threshold: 100, label: 'Fourth architectural taper' },
];

const DEFAULT_PALETTE: LookPalette = {
  surfaceTint: '#100C0D',
  surfaceGlass: 'rgba(27, 20, 22, 0.72)',
  accentPrimary: '#C9A96E',
  accentSecondary: '#8A5A44',
  accentFg: '#FAF8F5',
};

const TICK_MS = 50;
const HOLD_INCREMENT = 5; // +5 per 50ms => 1000ms full hold
const DECAY_DECREMENT = 4;
const SWEEP_INCREMENT = 10; // +10 per 50ms => 500ms accessible sweep
const SWIPE_COMPLETE_PX = 120;
const MIC_AVG_THRESHOLD = 36;
const MIC_LEVEL_THRESHOLD = 0.72;
const MIC_LOW_BAND_BINS = 16;
const MIC_BLOW_INCREMENT = 3.8;
const MIC_IDLE_DECAY = 0.75;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function CandleSurprise() {
  const { activeLook, prefersReducedMotion } = useTheme();

  const [breathProgress, setBreathProgress] = useState(0);
  const [isExtinguished, setIsExtinguished] = useState(false);
  const [isHolding, setIsHolding] = useState(false);
  const [pointerOffset, setPointerOffset] = useState(0);
  const [micActive, setMicActive] = useState(false);
  const [micCountdown, setMicCountdown] = useState<number | null>(null);
  const [micLevel, setMicLevel] = useState(0);
  const [micTargetPct, setMicTargetPct] = useState(72);
  const [micStatus, setMicStatus] = useState<string | null>(null);
  const [isInView, setIsInView] = useState(true);

  const sectionRef = useRef<HTMLElement | null>(null);
  const intervalRef = useRef<number | null>(null);
  const countdownTimerRef = useRef<number | null>(null);
  const micCleanupRef = useRef<(() => void) | null>(null);
  const isPointerActiveRef = useRef(false);
  const swipeStartXRef = useRef<number | null>(null);
  const lastMoveXRef = useRef<number | null>(null);
  const hasFiredWishRef = useRef(false);
  const emberCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageBoxRef = useRef<HTMLDivElement | null>(null);
  const startEmberLoopRef = useRef<(() => void) | null>(null);
  const prevLitRef = useRef<boolean[]>(TAPERS.map(() => true));
  const particlesRef = useRef<
    Array<{
      kind: 'ember' | 'smoke';
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      decay: number;
      size: number;
    }>
  >([]);

  const clearBreathTimer = useCallback(() => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const stopMic = useCallback(() => {
    if (countdownTimerRef.current !== null) {
      window.clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    setMicCountdown(null);
    micCleanupRef.current?.();
    micCleanupRef.current = null;
    setMicActive(false);
    setMicLevel(0);
    setMicTargetPct(72);
  }, []);

  useEffect(() => {
    return () => {
      clearBreathTimer();
      stopMic();
    };
  }, [clearBreathTimer, stopMic]);

  // Trigger wish reveal + celebration confetti once upon reaching 100%
  useEffect(() => {
    if (breathProgress >= 100 && !isExtinguished) {
      clearBreathTimer();
      stopMic();
      isPointerActiveRef.current = false;
      swipeStartXRef.current = null;
      setIsHolding(false);
      setIsExtinguished(true);

      if (!hasFiredWishRef.current) {
        hasFiredWishRef.current = true;
        if (!prefersReducedMotion) {
          void playConfettiBurstSound();
        }
        fireEditorialConfetti(
          activeLook?.palette ?? DEFAULT_PALETTE,
          prefersReducedMotion,
          'wish',
        );
      }
    }
  }, [
    breathProgress,
    isExtinguished,
    clearBreathTimer,
    stopMic,
    activeLook,
    prefersReducedMotion,
  ]);

  const startHoldTimer = useCallback(() => {
    clearBreathTimer();
    intervalRef.current = window.setInterval(() => {
      setBreathProgress((prev) => clamp(prev + HOLD_INCREMENT, 0, 100));
    }, TICK_MS);
  }, [clearBreathTimer]);

  const startDecayTimer = useCallback(() => {
    clearBreathTimer();
    intervalRef.current = window.setInterval(() => {
      setBreathProgress((prev) => {
        const next = clamp(prev - DECAY_DECREMENT, 0, 100);
        if (next <= 0) {
          clearBreathTimer();
        }
        return next;
      });
    }, TICK_MS);
  }, [clearBreathTimer]);

  const startAccessibleSweep = useCallback(() => {
    if (isExtinguished) {
      return;
    }
    unlockBirthdayAudio();
    unlockBirthdayAudio();
    clearBreathTimer();
    setIsHolding(true);
    intervalRef.current = window.setInterval(() => {
      setBreathProgress((prev) => clamp(prev + SWEEP_INCREMENT, 0, 100));
    }, TICK_MS);
  }, [isExtinguished, clearBreathTimer]);

  const handleStagePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const targetEl = event.target as HTMLElement | null;
    if (targetEl?.closest('button, a, input, [role="button"]')) {
      return;
    }
    if (isExtinguished) {
      return;
    }
    unlockBirthdayAudio();
    try {
      event.currentTarget.setPointerCapture?.(event.pointerId);
    } catch {
      // Ignore synthetic / jsdom pointerId capture errors
    }
    isPointerActiveRef.current = true;
    swipeStartXRef.current = event.clientX;
    setIsHolding(true);
    startHoldTimer();
  };

  const handleStagePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const vx = lastMoveXRef.current !== null ? event.clientX - lastMoveXRef.current : 0;
    lastMoveXRef.current = event.clientX;
    if (!prefersReducedMotion && rect.width > 0) {
      const normalized = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const velocityBias = clamp(vx * 0.04, -0.45, 0.45);
      setPointerOffset(clamp(normalized + velocityBias, -1, 1));
    }

    if (
      !isExtinguished &&
      isPointerActiveRef.current &&
      swipeStartXRef.current !== null
    ) {
      const deltaX = Math.abs(event.clientX - swipeStartXRef.current);
      if (deltaX > 6) {
        const swipeProgress = clamp((deltaX / SWIPE_COMPLETE_PX) * 100, 0, 100);
        setBreathProgress((prev) => clamp(Math.max(prev, swipeProgress), 0, 100));
      }
    }
  };

  const handleStagePointerRelease = () => {
    if (!isPointerActiveRef.current) {
      return;
    }
    isPointerActiveRef.current = false;
    swipeStartXRef.current = null;
    setIsHolding(false);

    if (!isExtinguished) {
      startDecayTimer();
    }
  };

  const handleStagePointerLeave = () => {
    lastMoveXRef.current = null;
    setPointerOffset(0);
    if (isPointerActiveRef.current) {
      handleStagePointerRelease();
    }
  };

  const handleBlowButtonKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      startAccessibleSweep();
    }
  };

  const handleRelight = () => {
    clearBreathTimer();
    stopMic();
    isPointerActiveRef.current = false;
    swipeStartXRef.current = null;
    lastMoveXRef.current = null;
    hasFiredWishRef.current = false;
    prevLitRef.current = TAPERS.map(() => true);
    particlesRef.current = [];
    setIsHolding(false);
    setPointerOffset(0);
    setBreathProgress(0);
    setIsExtinguished(false);
  };

  const handleToggleMic = async () => {
    if (micActive || micCountdown !== null) {
      stopMic();
      setMicStatus(null);
      return;
    }
    unlockBirthdayAudio();
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof AudioContext === 'undefined'
    ) {
      setMicStatus('Microphone unavailable here — hold or swipe the candles.');
      return;
    }
    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
          },
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }
      const audioCtx = new AudioContext();
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume().catch(() => {});
      }
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.65;
      source.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      const timeData = new Uint8Array(analyser.fftSize);
      let rafId = 0;
      let baseAvgSum = 0;
      let baseLowSum = 0;
      let basePeakSum = 0;
      let baseSamples = 0;
      let targetLevel = MIC_LEVEL_THRESHOLD;
      let minAvg = MIC_AVG_THRESHOLD;
      let lastMeterPct = -1;

      const readFrame = () => {
        analyser.getByteFrequencyData(data);
        analyser.getByteTimeDomainData(timeData);
        let sum = 0;
        let lowSum = 0;
        const lowCount = Math.min(MIC_LOW_BAND_BINS, data.length);
        for (let i = 0; i < data.length; i += 1) {
          const val = data[i] ?? 0;
          sum += val;
          if (i < lowCount) {
            lowSum += val;
          }
        }
        let timePeak = 0;
        for (let i = 0; i < timeData.length; i += 1) {
          const amp = Math.abs((timeData[i] ?? 128) - 128) / 128;
          if (amp > timePeak) timePeak = amp;
        }
        const avg = sum / Math.max(1, data.length);
        const lowAvg = lowSum / Math.max(1, lowCount);
        const level = Math.max(lowAvg / 255, timePeak);
        return { avg, lowAvg, timePeak, level };
      };

      const calibrate = () => {
        const { avg, lowAvg, timePeak } = readFrame();
        baseAvgSum += avg;
        baseLowSum += lowAvg;
        basePeakSum += timePeak;
        baseSamples += 1;
        rafId = window.requestAnimationFrame(calibrate);
      };

      const sample = () => {
        const { avg, level } = readFrame();
        const pct = Math.round(clamp(level * 100, 0, 100));
        if (Math.abs(pct - lastMeterPct) >= 2) {
          lastMeterPct = pct;
          setMicLevel(pct);
        }
        if (level >= targetLevel && avg >= minAvg) {
          const intensity = level > Math.min(0.95, targetLevel + 0.14) ? 1.35 : 1;
          setBreathProgress((prev) =>
            clamp(prev + MIC_BLOW_INCREMENT * intensity, 0, 100),
          );
        } else {
          setBreathProgress((prev) =>
            prev > 0 ? clamp(prev - MIC_IDLE_DECAY, 0, 100) : 0,
          );
        }
        rafId = window.requestAnimationFrame(sample);
      };

      micCleanupRef.current = () => {
        window.cancelAnimationFrame(rafId);
        stream.getTracks().forEach((t) => t.stop());
        void audioCtx.close().catch(() => {});
      };

      setMicStatus(null);
      let remaining = 3;
      setMicCountdown(remaining);
      rafId = window.requestAnimationFrame(calibrate);
      countdownTimerRef.current = window.setInterval(() => {
        remaining -= 1;
        if (remaining > 0) {
          setMicCountdown(remaining);
          return;
        }
        if (countdownTimerRef.current !== null) {
          window.clearInterval(countdownTimerRef.current);
          countdownTimerRef.current = null;
        }
        window.cancelAnimationFrame(rafId);
        if (baseSamples > 0) {
          const baseAvg = baseAvgSum / baseSamples;
          const baseLow = baseLowSum / baseSamples;
          const basePeak = basePeakSum / baseSamples;
          if (basePeak < 0.08 && baseLow < 20) {
            // Driver/OS noise cancellation (e.g. ASUS AI NC) squashes the floor near 0
            targetLevel = 0.28;
            minAvg = Math.max(8, baseAvg + 6);
          } else {
            targetLevel = clamp(Math.max(MIC_LEVEL_THRESHOLD, basePeak + 0.35), MIC_LEVEL_THRESHOLD, 0.88);
            minAvg = Math.max(MIC_AVG_THRESHOLD, baseAvg + 14);
          }
        }
        setMicTargetPct(Math.round(targetLevel * 100));
        setMicCountdown(null);
        setMicActive(true);
        rafId = window.requestAnimationFrame(sample);
      }, 800);
    } catch {
      stopMic();
      setMicStatus('Mic permission needed — hold or swipe the candles instead.');
    }
  };

  const litStates = TAPERS.map(
    (taper) => !isExtinguished && breathProgress < taper.threshold,
  );
  const litCount = litStates.filter(Boolean).length;

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') {
      prevLitRef.current = litStates;
      return;
    }

    const stage = stageBoxRef.current;
    const width = stage?.clientWidth || 560;
    const height = stage?.clientHeight || 320;

    let spawned = false;
    litStates.forEach((isLit, idx) => {
      if (prevLitRef.current[idx] && !isLit) {
        spawned = true;
        const x = width * (0.24 + idx * 0.173);
        const y = Math.max(48, height - 180);
        for (let i = 0; i < 16; i += 1) {
          particlesRef.current.push({
            kind: 'ember',
            x,
            y,
            vx: (Math.random() - 0.5) * 2.2,
            vy: -1.3 - Math.random() * 2.3,
            life: 1,
            decay: 0.02 + Math.random() * 0.015,
            size: 1.5 + Math.random() * 2,
          });
        }
        for (let i = 0; i < 8; i += 1) {
          particlesRef.current.push({
            kind: 'smoke',
            x: x + (Math.random() - 0.5) * 6,
            y: y - 4,
            vx: (Math.random() - 0.5) * 0.55,
            vy: -0.65 - Math.random() * 0.85,
            life: 1,
            decay: 0.01 + Math.random() * 0.006,
            size: 5 + Math.random() * 7,
          });
        }
      }
    });

    if (spawned) {
      startEmberLoopRef.current?.();
    }

    prevLitRef.current = litStates;
  }, [litStates, prefersReducedMotion]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === 'undefined') {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        setIsInView(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') {
      startEmberLoopRef.current = null;
      return;
    }
    const canvas = emberCanvasRef.current;
    if (!canvas) return;

    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext('2d');
    } catch {
      ctx = null;
    }
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, canvas.clientWidth);
      const h = Math.max(1, canvas.clientHeight);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    let rafId = 0;
    const renderParticles = (now: number) => {
      rafId = 0;
      if (!ctx) return;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      const list = particlesRef.current;
      for (let i = list.length - 1; i >= 0; i -= 1) {
        const p = list[i];
        p.x += p.vx + Math.sin(now * 0.005 + i) * 0.14;
        p.y += p.vy;
        p.life -= p.decay;
        if (p.life <= 0) {
          list.splice(i, 1);
          continue;
        }
        if (p.kind === 'ember') {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = `rgba(244, 185, 86, ${p.life.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.fillStyle = `rgba(220, 220, 226, ${(p.life * 0.22).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (1.7 - p.life), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (list.length > 0) {
        rafId = window.requestAnimationFrame(renderParticles);
      }
    };

    const startLoop = () => {
      if (!rafId && particlesRef.current.length > 0) {
        rafId = window.requestAnimationFrame(renderParticles);
      }
    };

    startEmberLoopRef.current = startLoop;
    startLoop();

    return () => {
      startEmberLoopRef.current = null;
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [prefersReducedMotion]);

  const flameTiltDeg = prefersReducedMotion ? 0 : pointerOffset * 14;
  const flameSkewDeg = prefersReducedMotion ? 0 : pointerOffset * -8;

  return (
    <section
      ref={sectionRef}
      id="candle-surprise"
      aria-label="Interactive Candle Surprise"
      style={{ contain: 'layout style' }}
      className="relative flex min-h-dvh w-full flex-col justify-center overflow-x-clip px-5 py-8 text-[#ffffff] md:px-10 md:py-10 lg:px-14"
    >
      {/* Full-bleed atmospheric vignette over SilkBackground (no boxed container) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        style={{
          background: isExtinguished
            ? 'radial-gradient(ellipse 75% 65% at 50% 48%, rgba(253,164,175,0.16) 0%, rgba(243,229,171,0.06) 42%, transparent 76%)'
            : 'radial-gradient(ellipse 70% 60% at 50% 50%, rgba(52,55,85,0.28) 0%, rgba(253,164,175,0.06) 45%, transparent 76%)',
        }}
      />

      {/* Centered Compact Editorial Header */}
      <ScrollReveal
        as="div"
        mode="enter"
        effect="fade"
        duration={0.75}
        baseOpacity={0.12}
        baseRotation={2.5}
        enableBlur
        blurStrength={4}
      >
        <div className="relative z-10 mx-auto max-w-3xl text-center">
          <ShinyText
            text={BIRTHDAY_DATA.wishEyebrow}
            className="font-label text-[11px] font-semibold uppercase tracking-[0.22em]"
          />
          <h2 className="mt-1.5 font-display text-[clamp(40px,5.5vw,76px)] leading-[0.92] font-bold uppercase">
            <ShinyText
              text="Make a Wish"
              color="#b5b5b5"
              shineColor="#ffffff"
              speed={2}
              shineWidth={54}
              softness={0.95}
              trigger="loop"
              glow={0.5}
              yoyo
              followPointer
            />
          </h2>
          <BlurText
            as="p"
            text="Press and hold on the cake, swipe across the flames, or blow into your mic to extinguish all four candles."
            className="mx-auto mt-2.5 max-w-2xl font-serif text-[14px] md:text-[16px] leading-[1.65] text-[#d4d4d4]"
          />
        </div>
      </ScrollReveal>

      {/* Open Full-Bleed Cake & Candles Stage (no outer border/box) */}
      <div className="relative z-10 mx-auto mt-4 w-full max-w-6xl">
        <div
          ref={stageBoxRef}
          data-testid="candle-stage"
          data-cursor="BLOW"
          onPointerDown={handleStagePointerDown}
          onPointerMove={handleStagePointerMove}
          onPointerUp={handleStagePointerRelease}
          onPointerCancel={handleStagePointerRelease}
          onPointerLeave={handleStagePointerLeave}
          className="relative touch-pan-y select-none px-2 pt-4 pb-2 md:px-6 md:pt-5 md:pb-3"
        >
          {/* Rotating CircularText Halo + Soft Ambient Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
          >
            <div className="scale-[0.82] sm:scale-100 origin-center">
              <CircularText
                text="MAKE A WISH · 01 / 07 · SIPRA MOHANTY · "
                size={340}
                className="text-white/[0.08]"
              />
            </div>
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform duration-700"
            style={{
              background: isExtinguished
                ? 'radial-gradient(circle, rgba(253,164,175,0.24) 0%, rgba(243,229,171,0.12) 45%, transparent 72%)'
                : 'radial-gradient(circle, rgba(243,229,171,0.16) 0%, rgba(52,55,85,0.22) 48%, transparent 74%)',
              transform: `translate(-50%, -50%) scale(${isExtinguished ? 1.24 : 1})`,
            }}
          />

          {/* 60fps Canvas Ember & Smoke Overlay */}
          {!prefersReducedMotion && (
            <canvas
              ref={emberCanvasRef}
              aria-hidden="true"
              data-testid="candle-ember-canvas"
              className="pointer-events-none absolute inset-0 z-20 h-full w-full"
            />
          )}

          {/* Warm Candlelight Halo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-12 top-0 h-32 rounded-full blur-2xl transition-opacity duration-500"
            style={{
              background:
                'radial-gradient(circle, rgba(243,229,171,0.55) 0%, rgba(253,164,175,0.16) 55%, transparent 75%)',
              opacity: isExtinguished ? 0 : 0.22 + (litCount / TAPERS.length) * 0.28,
            }}
          />

          {/* 3 -> 1 Mic Blow Countdown */}
          {micCountdown !== null && !isExtinguished && (
            <motion.div
              key={micCountdown}
              data-testid="mic-countdown"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.25 }}
              className="relative z-30 mx-auto mb-4 flex flex-col items-center justify-center text-center"
            >
              <span className="font-label text-[11px] font-semibold uppercase tracking-[0.22em] text-[#FDA4AF]">
                Get Ready to Blow
              </span>
              <span className="mt-1 font-display text-6xl md:text-7xl font-black leading-none text-[#F3E5AB] drop-shadow-[0_0_24px_rgba(243,229,171,0.45)]">
                {micCountdown}
              </span>
            </motion.div>
          )}

          {/* Grand Celebratory Pop-up Banner on Blowout */}
          {isExtinguished && (
            <motion.div
              data-testid="birthday-popup"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.82, y: -16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{
                type: 'spring',
                stiffness: 240,
                damping: 18,
                duration: prefersReducedMotion ? 0 : undefined,
              }}
              className="relative z-30 mx-auto mb-8 max-w-2xl overflow-hidden rounded-[20px] border border-[#F3E5AB]/70 bg-gradient-to-br from-[#343755]/90 via-black/85 to-[#FDA4AF]/30 px-6 py-6 md:px-10 md:py-8 text-center shadow-[0_20px_70px_rgba(253,164,175,0.35),inset_0_1px_0_rgba(243,229,171,0.45)] backdrop-blur-md"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-45"
                style={{
                  background:
                    'radial-gradient(ellipse 70% 60% at 50% 45%, rgba(243,229,171,0.32) 0%, rgba(253,164,175,0.16) 50%, transparent 78%)',
                }}
              />
              <div className="relative z-10">
                <div className="inline-flex items-center gap-2 rounded-[500px] border border-[#F3E5AB]/40 bg-black/50 px-3.5 py-1 font-label text-[10px] font-bold uppercase tracking-[0.24em] text-[#F3E5AB]">
                  <Sparkles className="h-3.5 w-3.5 text-[#FDA4AF]" aria-hidden="true" />
                  <span>01 / 07 · Celebration</span>
                  <Sparkles className="h-3.5 w-3.5 text-[#FDA4AF]" aria-hidden="true" />
                </div>
                <p className="mt-3 font-display text-[clamp(36px,6vw,72px)] font-black uppercase leading-[0.95] tracking-[0.02em] text-[#ffffff] drop-shadow-[0_4px_24px_rgba(253,164,175,0.45)]">
                  Happy Birthday, Sipra !!
                </p>
              </div>
            </motion.div>
          )}

          {/* 4 Candles Sitting Flush on Top of the Cake's Top Tier */}
          <div className="relative z-10 flex flex-col items-center">
            <div className="-mb-[3px] flex items-end justify-center gap-3 sm:gap-5">
              {TAPERS.map((taper, idx) => {
                const isLit = !isExtinguished && breathProgress < taper.threshold;
                const candleH = Math.round(taper.height * 0.58);
                const svgHeight = candleH + 62;

                return (
                  <div
                    key={taper.id}
                    data-testid={taper.id}
                    data-lit={isLit ? 'true' : 'false'}
                    aria-label={`${taper.label}: ${isLit ? 'lit' : 'extinguished'}`}
                    className="flex flex-col items-center"
                  >
                    <svg
                      width="44"
                      height={svgHeight}
                      viewBox={`0 0 48 ${svgHeight}`}
                      className="overflow-visible"
                      role="img"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient
                          id={`wax-${taper.id}`}
                          x1="0"
                          y1="0"
                          x2="1"
                          y2="0"
                        >
                          <stop offset="0%" stopColor="#E6DCCB" />
                          <stop offset="45%" stopColor="#FAF8F5" />
                          <stop offset="100%" stopColor="#C9B9A2" />
                        </linearGradient>
                        <radialGradient id={`flame-${taper.id}`} cx="50%" cy="62%" r="55%">
                          <stop offset="0%" stopColor="#FFFDF5" />
                          <stop offset="48%" stopColor="#F3E5AB" />
                          <stop offset="100%" stopColor="#C9A96E" stopOpacity="0" />
                        </radialGradient>
                      </defs>

                      {!isLit && (
                        <motion.g
                          data-testid={`${taper.id}-smoke`}
                          initial={
                            prefersReducedMotion
                              ? { opacity: 0.45, y: 0 }
                              : { opacity: 0, y: 6 }
                          }
                          animate={
                            prefersReducedMotion || !isInView
                              ? { opacity: 0.45, y: 0 }
                              : {
                                  opacity: [0.65, 0.35, 0],
                                  y: [0, -24, -46],
                                  x: [0, idx % 2 === 0 ? 4 : -4, idx % 2 === 0 ? -2 : 3],
                                }
                          }
                          transition={{
                            duration: prefersReducedMotion || !isInView ? 0 : 2.2,
                            repeat: prefersReducedMotion || !isInView ? 0 : Infinity,
                            ease: 'easeOut',
                          }}
                        >
                          <path
                            d="M24 56 C20 44, 29 34, 23 20 C20 13, 25 8, 24 4"
                            fill="none"
                            stroke="rgba(250,248,245,0.45)"
                            strokeWidth="1.4"
                            strokeLinecap="round"
                          />
                          <circle cx="24" cy="54" r="1.6" fill="#F3E5AB" opacity="0.85" />
                        </motion.g>
                      )}

                      {isLit && (
                        <g
                          style={{
                            transformOrigin: '24px 56px',
                            transform: `rotate(${flameTiltDeg}deg) skewX(${flameSkewDeg}deg)`,
                            transition: prefersReducedMotion
                              ? 'none'
                              : 'transform 140ms ease-out',
                          }}
                        >
                          <motion.ellipse
                            cx="24"
                            cy="39"
                            rx="11"
                            ry="17"
                            fill={`url(#flame-${taper.id})`}
                            animate={
                              prefersReducedMotion || !isInView
                                ? undefined
                                : {
                                    scaleY: [1, 1.06, 0.96, 1],
                                    scaleX: [1, 0.95, 1.04, 1],
                                  }
                            }
                            transition={{
                              duration: 1.4 + idx * 0.15,
                              repeat: prefersReducedMotion || !isInView ? 0 : Infinity,
                              ease: 'easeInOut',
                            }}
                            style={{ transformOrigin: '24px 54px' }}
                          />
                          <path
                            d="M24 22 C28.5 31, 30 41, 24 53 C18 41, 19.5 31, 24 22 Z"
                            fill="#F3E5AB"
                          />
                          <path
                            d="M24 31 C26.2 36.5, 26.8 43.5, 24 51 C21.2 43.5, 21.8 36.5, 24 31 Z"
                            fill="#FFFDF8"
                          />
                        </g>
                      )}

                      <line
                        x1="24"
                        y1="53"
                        x2="24"
                        y2="62"
                        stroke="#2B2224"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />

                      <rect
                        x="16"
                        y="62"
                        width="16"
                        height={candleH}
                        rx="2"
                        fill={`url(#wax-${taper.id})`}
                      />

                      <rect
                        x="14"
                        y={62 + candleH - 5}
                        width="20"
                        height="5"
                        rx="1"
                        fill="rgba(201, 169, 110, 0.55)"
                        stroke="rgba(250, 248, 245, 0.25)"
                        strokeWidth="0.75"
                      />
                    </svg>
                  </div>
                );
              })}
            </div>

            {/* 2-Tier Editorial Birthday Cake */}
            <svg
              viewBox="0 14 420 176"
              className="w-full max-w-[340px] md:max-w-[390px] h-auto drop-shadow-[0_18px_36px_rgba(0,0,0,0.65)]"
              role="img"
              aria-label="Two-tier birthday cake with frosting and candles"
            >
              <defs>
                <linearGradient id="cake-top-tier" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#3E2A35" />
                  <stop offset="50%" stopColor="#5B3D4B" />
                  <stop offset="100%" stopColor="#32202B" />
                </linearGradient>
                <linearGradient id="cake-bottom-tier" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#2A1E28" />
                  <stop offset="50%" stopColor="#463041" />
                  <stop offset="100%" stopColor="#211720" />
                </linearGradient>
                <linearGradient id="cake-frosting" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FFF6EE" />
                  <stop offset="100%" stopColor="#FDA4AF" />
                </linearGradient>
                <linearGradient id="cake-stand" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#8E744B" />
                  <stop offset="50%" stopColor="#F3E5AB" />
                  <stop offset="100%" stopColor="#8E744B" />
                </linearGradient>
              </defs>

              {/* Top Tier Body */}
              <rect x="105" y="16" width="210" height="62" rx="12" fill="url(#cake-top-tier)" stroke="rgba(253,164,175,0.28)" strokeWidth="1" />
              {/* Top Tier Frosting & Drips */}
              <path
                d="M105 26 C105 18, 113 14, 121 14 L299 14 C307 14, 315 18, 315 26 L315 36 C305 36, 303 48, 295 48 C287 48, 286 35, 276 35 C266 35, 265 54, 255 54 C245 54, 244 37, 232 37 C220 37, 218 50, 208 50 C198 50, 196 36, 184 36 C172 36, 170 53, 160 53 C150 53, 148 37, 136 37 C126 37, 122 46, 114 46 C108 46, 105 40, 105 36 Z"
                fill="url(#cake-frosting)"
              />

              {/* Bottom Tier Body */}
              <rect x="65" y="76" width="290" height="72" rx="14" fill="url(#cake-bottom-tier)" stroke="rgba(243,229,171,0.25)" strokeWidth="1" />
              {/* Bottom Tier Frosting & Drips */}
              <path
                d="M65 86 C65 78, 74 74, 83 74 L337 74 C346 74, 355 78, 355 86 L355 96 C344 96, 341 112, 331 112 C321 112, 319 95, 307 95 C295 95, 292 118, 280 118 C268 118, 266 96, 252 96 C238 96, 236 112, 224 112 C212 112, 208 95, 194 95 C180 95, 177 116, 165 116 C153 116, 149 96, 135 96 C121 96, 117 110, 105 110 C95 110, 91 96, 80 96 C72 96, 65 94, 65 86 Z"
                fill="url(#cake-frosting)"
                opacity="0.94"
              />

              {/* Subtle Champagne Pearl Dots */}
              {[100, 140, 180, 210, 240, 280, 320].map((cx) => (
                <circle key={cx} cx={cx} cy="136" r="3" fill="#F3E5AB" opacity="0.85" />
              ))}

              {/* Cake Stand Plate & Pedestal */}
              <rect x="42" y="148" width="336" height="8" rx="4" fill="url(#cake-stand)" />
              <path d="M178 156 L242 156 L254 176 L166 176 Z" fill="#2B2226" stroke="rgba(243,229,171,0.35)" strokeWidth="1" />
              <rect x="142" y="176" width="136" height="8" rx="4" fill="url(#cake-stand)" />
            </svg>
          </div>

          {/* Breath Progress Meter */}
          <div className="mx-auto mt-3 max-w-lg">
            <div className="flex items-center justify-between font-label text-[11px] uppercase tracking-[0.18em] text-ink/75">
              <span>
                {isExtinguished
                  ? 'All Candles Blown Out!'
                  : `Breath Meter · ${litCount} of ${TAPERS.length} Lit`}
              </span>
              <span>{Math.round(breathProgress)}%</span>
            </div>
            <div
              role="progressbar"
              aria-label="Breath progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(breathProgress)}
              className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[rgba(250,248,245,0.12)]"
            >
              <div
                className="h-full bg-accent-soft transition-[width] duration-75"
                style={{ width: `${clamp(breathProgress, 0, 100)}%` }}
              />
            </div>
          </div>

          {(micCountdown !== null || micActive) && !isExtinguished && (
            <div className="relative z-30 mt-3 flex flex-col items-center gap-1.5">
              <div
                aria-label="Microphone breath level"
                className="relative h-2 w-56 overflow-hidden rounded-full border border-white/15 bg-black/50"
              >
                <div
                  className={`h-full transition-[width] duration-75 ${
                    micLevel >= micTargetPct ? 'bg-accent' : 'bg-[#FDA4AF]/75'
                  }`}
                  style={{ width: `${micCountdown !== null ? 0 : micLevel}%` }}
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 w-0.5 bg-[#ffffff]/85"
                  style={{ left: `${micTargetPct}%` }}
                />
              </div>
              <span className="font-label text-[10px] uppercase tracking-[0.16em] text-[#c6c6c6]">
                {micCountdown !== null
                  ? 'Calibrating room noise…'
                  : `Mic ${micLevel}% · Target ${micTargetPct}%`}
              </span>
            </div>
          )}

          {/* Floating GlassSurface Interactive Controls */}
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="relative z-30 mt-5 flex justify-center"
          >
            <GlassSurface
              width="fit-content"
              height="auto"
              borderRadius={999}
              borderWidth={0.07}
              blur={12}
              opacity={0.92}
              displace={0.45}
              backgroundOpacity={0.38}
              saturation={1.25}
              distortionScale={-110}
              redOffset={0}
              greenOffset={8}
              blueOffset={16}
              className="rounded-3xl sm:rounded-full border border-white/20 px-3 py-2 sm:px-4 shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
            >
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {!isExtinguished ? (
                  <>
                    <Magnet>
                      <button
                        type="button"
                        onClick={handleToggleMic}
                        aria-pressed={micActive || micCountdown !== null}
                        className={`min-h-[48px] min-w-[48px] md:min-h-[44px] md:min-w-[44px] inline-flex items-center gap-2.5 rounded-[500px] px-[20px] py-[10px] font-label text-[12px] font-bold uppercase tracking-[0.1em] transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                          micActive || micCountdown !== null
                            ? 'bg-accent text-[#ffffff] shadow-[0_0_24px_rgba(253,164,175,0.45)]'
                            : 'bg-[#343755] hover:bg-accent text-[#ffffff]'
                        }`}
                      >
                        {micActive ? (
                          <Mic className="h-4 w-4 text-[#ffffff] animate-pulse" aria-hidden="true" />
                        ) : (
                          <Mic className="h-4 w-4 text-[#FDA4AF]" aria-hidden="true" />
                        )}
                        <span>
                          {micCountdown !== null
                            ? `Starting in ${micCountdown}…`
                            : micActive
                              ? 'Listening… Blow Now!'
                              : 'Blow via Mic'}
                        </span>
                      </button>
                    </Magnet>

                    <button
                      type="button"
                      onClick={startAccessibleSweep}
                      onKeyDown={handleBlowButtonKeyDown}
                      aria-pressed={isHolding}
                      className="min-h-[48px] min-w-[48px] md:min-h-[44px] md:min-w-[44px] inline-flex items-center gap-2 rounded-[500px] border border-white/15 bg-black/40 px-4 py-2 font-label text-[12px] md:text-[11px] font-normal uppercase tracking-[0.14em] text-[#d4d4d4] hover:border-accent hover:text-[#ffffff] transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      <Wind className="h-3.5 w-3.5 text-accent-soft" aria-hidden="true" />
                      <span>Hold or Press to Blow Out Candles</span>
                    </button>
                  </>
                ) : (
                  <Magnet>
                    <button
                      type="button"
                      onClick={handleRelight}
                      className="min-h-[48px] min-w-[48px] md:min-h-[44px] md:min-w-[44px] inline-flex items-center gap-2.5 rounded-[500px] bg-[#343755] hover:bg-accent px-[20px] py-[10px] font-label text-[13px] font-bold uppercase tracking-[0.1em] text-[#ffffff] transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      <RotateCcw className="h-4 w-4 text-[#ffffff]" aria-hidden="true" />
                      <span>{BIRTHDAY_DATA.relightLabel}</span>
                    </button>
                  </Magnet>
                )}
              </div>
            </GlassSurface>
          </div>

          {micStatus && (
            <p role="status" className="mt-3 text-center font-sans text-xs text-[#FDA4AF]">
              {micStatus}
            </p>
          )}
        </div>

        {/* Post-Blowout Wish Reveal + 4 Written Blessing Cards */}
        {isExtinguished && (
          <motion.div
            data-testid="wish-reveal"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 space-y-6"
          >
              <SpotlightCard
                spotlightColor="rgba(253, 164, 175, 0.22)"
                className="rounded-[14px] border border-[#F3E5AB]/45 bg-gradient-to-br from-[#F3E5AB]/10 via-black/80 to-[#FDA4AF]/10 px-6 py-7 md:px-10 md:py-8 text-center"
              >
                <div className="inline-flex items-center gap-2 font-label text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F3E5AB]">
                  <Sparkles className="h-3.5 w-3.5 text-[#FDA4AF]" aria-hidden="true" />
                  <DecryptedText text={BIRTHDAY_DATA.editionBadge} />
                </div>
                <h3 className="mt-3 font-display text-2xl md:text-4xl font-bold uppercase text-[#ffffff]">
                  {BIRTHDAY_DATA.wishTitle}
                </h3>
                <p className="mx-auto mt-3 max-w-2xl font-serif text-[16px] leading-[1.85] text-[#e5e5e5]">
                  {BIRTHDAY_DATA.wishMessage}
                </p>
              </SpotlightCard>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {BIRTHDAY_DATA.candleBlessings.map((blessing, idx) => (
                  <motion.div
                    key={blessing.index}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.4,
                      delay: prefersReducedMotion ? 0 : 0.08 * idx,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    <TiltedCard className="h-full rounded-[14px]">
                      <SpotlightCard
                        spotlightColor="rgba(253, 164, 175, 0.2)"
                        className="h-full rounded-[14px] border border-[#FDA4AF]/35 bg-gradient-to-br from-[#F3E5AB]/10 via-black/55 to-[#FDA4AF]/10 p-5 backdrop-blur-md"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-label text-[11px] md:text-[10px] font-bold uppercase tracking-[0.18em] text-[#F3E5AB]">
                            {blessing.index} · {blessing.label}
                          </span>
                          <Heart className="h-3.5 w-3.5 fill-[#FDA4AF] text-[#FDA4AF]" aria-hidden="true" />
                        </div>
                        <p className="mt-3 font-serif text-sm leading-relaxed text-[#f0f0f0]">
                          {blessing.message}
                        </p>
                      </SpotlightCard>
                    </TiltedCard>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
      </div>
    </section>
  );
}
