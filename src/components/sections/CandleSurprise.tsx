import { scheduleFrame, subscribePointerMove } from '../../services/frameHub';
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { motion } from 'motion/react';
import {
  Mic,
  RotateCcw,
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
import { JhumkaDivider, ShootingStars } from '../birthday/HerEvening';
import { JhumkaStrings } from '../birthday/JhumkaStrings';
import GlassSurface from '../react-bits/GlassSurface';
import { ShinyText } from '../react-bits/ShinyText';
import '../birthday/WishSection.css';

const WISH_MOTES: ReadonlyArray<{
  left: string;
  top: string;
  size: number;
  dx: string;
  dur: string;
  delay: string;
}> = [
  { left: '18%', top: '62%', size: 6, dx: '12px', dur: '8.4s', delay: '-0.8s' },
  { left: '26%', top: '48%', size: 5, dx: '-10px', dur: '9.6s', delay: '-3.1s' },
  { left: '34%', top: '70%', size: 7, dx: '16px', dur: '7.8s', delay: '-1.5s' },
  { left: '42%', top: '54%', size: 5, dx: '-8px', dur: '10.2s', delay: '-4.2s' },
  { left: '48%', top: '38%', size: 6, dx: '10px', dur: '8.9s', delay: '-2.0s' },
  { left: '54%', top: '46%', size: 5, dx: '-14px', dur: '9.1s', delay: '-5.4s' },
  { left: '61%', top: '66%', size: 7, dx: '14px', dur: '8.2s', delay: '-0.4s' },
  { left: '69%', top: '52%', size: 5, dx: '-12px', dur: '9.8s', delay: '-3.8s' },
  { left: '76%', top: '68%', size: 6, dx: '10px', dur: '8.6s', delay: '-1.9s' },
  { left: '84%', top: '56%', size: 5, dx: '-10px', dur: '10.4s', delay: '-4.7s' },
  { left: '22%', top: '34%', size: 5, dx: '12px', dur: '10.8s', delay: '-6.1s' },
  { left: '78%', top: '32%', size: 6, dx: '-10px', dur: '9.4s', delay: '-2.6s' },
];

const WISH_BOKEH: ReadonlyArray<{
  left: string;
  top: string;
  size: string;
  bg: string;
  delay: string;
}> = [
  { left: '-4%', top: '8%', size: 'clamp(170px, 24vw, 330px)', bg: 'radial-gradient(circle, rgba(129, 140, 248, 0.14) 0%, transparent 70%)', delay: '0s' },
  { left: '80%', top: '10%', size: 'clamp(180px, 26vw, 340px)', bg: 'radial-gradient(circle, rgba(243, 229, 171, 0.13) 0%, transparent 70%)', delay: '-3s' },
  { left: '4%', top: '62%', size: 'clamp(160px, 22vw, 310px)', bg: 'radial-gradient(circle, rgba(253, 186, 116, 0.1) 0%, transparent 70%)', delay: '-5s' },
  { left: '76%', top: '58%', size: 'clamp(170px, 24vw, 320px)', bg: 'radial-gradient(circle, rgba(147, 197, 253, 0.11) 0%, transparent 70%)', delay: '-2s' },
];

function WishCornerBotanical({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 220 190" className={className} aria-hidden="true">
      <path
        d="M-6 196 Q38 134, 72 104 T152 46"
        fill="none"
        stroke="#D8C79B"
        strokeOpacity="0.62"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M28 158 Q68 152, 102 162"
        fill="none"
        stroke="#F3E5AB"
        strokeOpacity="0.48"
        strokeWidth="0.95"
        strokeLinecap="round"
      />
      <path
        d="M66 112 Q58 76, 76 52"
        fill="none"
        stroke="#D8C79B"
        strokeOpacity="0.44"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
      <ellipse cx="104" cy="162" rx="7" ry="3.2" fill="#F3E5AB" fillOpacity="0.44" transform="rotate(14 104 162)" />
      <ellipse cx="77" cy="50" rx="6.5" ry="3" fill="#D8C79B" fillOpacity="0.48" transform="rotate(-54 77 50)" />
      <ellipse cx="122" cy="76" rx="7" ry="3.1" fill="#E6ECFF" fillOpacity="0.34" transform="rotate(-24 122 76)" />
      <circle cx="154" cy="45" r="3.4" fill="#FDBA74" fillOpacity="0.72" />
      <circle cx="96" cy="92" r="2.2" fill="#F3E5AB" fillOpacity="0.65" />
    </svg>
  );
}

function WishCelestialArch() {
  return (
    <svg viewBox="0 0 560 440" className="wish-arch" aria-hidden="true">
      <path
        d="M72 426 V222 A208 208 0 0 1 488 222 V426"
        fill="none"
        stroke="rgba(216, 199, 155, 0.34)"
        strokeWidth="1"
      />
      <path
        d="M90 426 V222 A190 190 0 0 1 470 222 V426"
        fill="none"
        stroke="rgba(243, 229, 171, 0.16)"
        strokeWidth="0.8"
        strokeDasharray="4 6"
      />
      <path
        d="M280 6 L283 14 L291 17 L283 20 L280 28 L277 20 L269 17 L277 14 Z"
        fill="#F3E5AB"
        fillOpacity="0.68"
      />
      <circle cx="132" cy="94" r="1.8" fill="#FDBA74" fillOpacity="0.72" />
      <circle cx="428" cy="94" r="1.8" fill="#FDBA74" fillOpacity="0.72" />
    </svg>
  );
}

function WishCrestStar({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 1 L14.4 9.6 L23 12 L14.4 14.4 L12 23 L9.6 14.4 L1 12 L9.6 9.6 Z" />
    </svg>
  );
}

const S_CANDLE_PATH =
  'M 48 53 C 56 53, 62 55.5, 65.5 58.5 L 67.5 54.5 L 69.5 55.2 L 68.5 72.5 L 66 72.5 C 64.5 64, 57.5 58, 48.5 58 C 39 58, 35 63.5, 35 69.5 C 35 76.5, 42 81, 51.5 86 C 63 92.5, 70 99, 70 112 C 70 127.5, 58.5 138.5, 46.5 138.5 C 37 138.5, 30.5 135.5, 26.5 132 L 24.5 136.5 L 22.5 135.8 L 23.8 117.5 L 26.5 117.5 C 28 127, 36.5 133, 46.5 133 C 56 133, 60.5 126.5, 60.5 118.5 C 60.5 110, 53 105, 43.5 99.5 C 32.5 93, 26.5 86, 26.5 74 C 26.5 60.5, 36.5 53, 48 53 Z';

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

interface PearlPoint {
  x: number;
  y: number;
  r: number;
}

function getPearlPoints(
  cx: number,
  botY: number,
  rx: number,
  ry: number,
  count: number,
  baseR: number,
): PearlPoint[] {
  const startT = 0.07 * Math.PI;
  const endT = 0.93 * Math.PI;
  return Array.from({ length: count }, (_, i) => {
    const t = startT + ((endT - startT) * i) / (count - 1);
    return {
      x: cx + rx * Math.cos(t),
      y: botY + ry * Math.sin(t),
      r: baseR * (0.78 + 0.22 * Math.sin(t)),
    };
  });
}

export function CandleSurprise() {
  const { activeLook, prefersReducedMotion } = useTheme();
  const svgUid = useId().replace(/:/g, '');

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
  const prevLitRef = useRef<boolean>(true);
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
      document.documentElement.removeAttribute('data-wish-hover');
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
          { ...DEFAULT_PALETTE, accentPrimary: '#D8C79B', accentSecondary: '#FDBA74', accentFg: '#FFF8E7' },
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
    prevLitRef.current = true;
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
      setMicStatus('Microphone unavailable here — hold or swipe the candle.');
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
      sectionRef.current?.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'center',
      });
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
      setMicStatus('Mic permission needed — hold or swipe the candle instead.');
    }
  };

  const isLit = !isExtinguished;

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') {
      prevLitRef.current = isLit;
      return;
    }

    const stage = stageBoxRef.current;
    const width = stage?.clientWidth || 560;
    const height = stage?.clientHeight || 320;

    if (prevLitRef.current && !isLit) {
      const x = width * 0.5;
      const y = Math.max(48, height - 220);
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
      startEmberLoopRef.current?.();
    }

    prevLitRef.current = isLit;
  }, [isLit, prefersReducedMotion]);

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

  const wispRef = useRef<SVGGElement | null>(null);
  const isInViewRef = useRef(isInView);
  isInViewRef.current = isInView;

  useEffect(() => {
    if (prefersReducedMotion) return undefined;
    let pendingEvent: PointerEvent | null = null;
    let cancelFrame: (() => void) | null = null;
    const flush = () => {
      cancelFrame = null;
      const event = pendingEvent;
      pendingEvent = null;
      if (!event || !isInViewRef.current) return;
      const wisp = wispRef.current;
      const svg = wisp?.ownerSVGElement;
      if (!wisp || !svg) return;
      const box = svg.getBoundingClientRect();
      // Flame sits about a third of the way down the candle artwork
      const dx = box.left + box.width / 2 - event.clientX;
      const dy = box.top + box.height * 0.2 - event.clientY;
      const near = Math.max(0, 1 - Math.hypot(dx, dy) / 160);
      const side = Math.max(-1, Math.min(1, dx / 50));
      const nextTransform = near
        ? `rotate(${side * near * 38}deg) skewX(${-side * near * 14}deg) scaleY(${1 - near * 0.28})`
        : '';
      if (wisp.style.transform !== nextTransform) {
        wisp.style.transform = nextTransform;
      }
    };
    const unsub = subscribePointerMove((event) => {
      if (!isInViewRef.current) return;
      pendingEvent = event as unknown as PointerEvent;
      if (!cancelFrame) {
        cancelFrame = scheduleFrame(flush);
      }
    });
    return () => {
      cancelFrame?.();
      cancelFrame = null;
      unsub();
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
      onPointerEnter={() => document.documentElement.setAttribute('data-wish-hover', 'true')}
      onPointerLeave={() => document.documentElement.removeAttribute('data-wish-hover')}
      className={`relative flex min-h-dvh w-full flex-col justify-center overflow-x-clip px-5 text-[#ffffff] md:px-10 lg:px-14 [content-visibility:auto] [contain-intrinsic-size:auto_860px] ${
        isExtinguished ? 'pt-4 pb-16 md:pt-5 md:pb-12' : 'pt-6 pb-20 md:pt-6 md:pb-12'
      }`}
    >
      <div aria-hidden="true" className="wish-sky">
        <svg className="wish-water" viewBox="0 0 1200 900" preserveAspectRatio="none">
          {Array.from({ length: 12 }, (_, k) => (
            <path key={k} d={`M${(k * 457) % 1100} ${50 + k * 68}h${40 + ((k * 53) % 110)}`} />
          ))}
        </svg>
        {Array.from({ length: 34 }, (_, k) => (
          <i
            key={k}
            className={`wish-star${k % 7 === 0 ? ' wish-star--lg' : k % 5 === 0 ? ' wish-star--ice' : ''}`}
            style={{ left: `${(k * 61.8) % 100}%`, top: `${((k * k * 7.3) % 90)}%`, animationDelay: `${(k % 9) * 0.4}s` }}
          />
        ))}
        {Array.from({ length: 6 }, (_, k) => (
          <b key={k} className="wish-far" style={{ left: `${[7, 19, 28, 70, 81, 92][k]}%`, top: `${[22, 48, 12, 16, 52, 30][k]}%`, animationDelay: `${-k * 1.3}s` }} />
        ))}
        {/* Soft corner bokeh depth (pure radial gradients — zero blur filter cost) */}
        {WISH_BOKEH.map((orb, k) => (
          <span
            key={`bokeh-${k}`}
            className="wish-bokeh"
            style={{
              left: orb.left,
              top: orb.top,
              width: orb.size,
              height: orb.size,
              background: orb.bg,
              animationDelay: orb.delay,
            }}
          />
        ))}
        {/* Rising golden firefly motes while candle is lit */}
        {!isExtinguished &&
          WISH_MOTES.map((mote, k) => (
            <span
              key={`mote-${k}`}
              className="wish-mote"
              style={
                {
                  left: mote.left,
                  top: mote.top,
                  width: mote.size,
                  height: mote.size,
                  '--mote-dx': mote.dx,
                  '--mote-dur': mote.dur,
                  '--mote-delay': mote.delay,
                } as CSSProperties
              }
            />
          ))}
        <ShootingStars />
        <WishCelestialArch />
        {/* Delicate corner botanical linework framing */}
        <WishCornerBotanical className="wish-botanical wish-botanical--left" />
        <WishCornerBotanical className="wish-botanical wish-botanical--right" />
      </div>
      <div
        aria-hidden="true"
        className="wish-shade"
        style={{ opacity: isExtinguished ? 0 : (breathProgress / 100) * 0.55 }}
      />
      <JhumkaStrings stirred={!isExtinguished && breathProgress > 0} />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 text-center sm:px-8">
        <p className="flex items-center justify-center gap-3 font-label text-[11px] uppercase tracking-[0.28em] wish-eyebrow">
          <span aria-hidden="true" className="wish-eyebrow-rule" />
          <span aria-hidden="true" className="wish-eyebrow-diamond" />
          <span>{isExtinguished ? '01 · 07 · Wish Made' : '01 · 07 · Make a Wish'}</span>
          <span aria-hidden="true" className="wish-eyebrow-diamond" />
          <span aria-hidden="true" className="wish-eyebrow-rule" />
        </p>
        {isExtinguished ? (
          <div data-testid="birthday-popup" className="wish-hero">
            <p className="sr-only">Happy Birthday, Sipra !!</p>
            <svg viewBox="0 0 600 220" className="wish-hero-rays" aria-hidden="true">
              {Array.from({ length: 16 }, (_, i) => {
                const angle = ((i / 16) * Math.PI * 2);
                const x1 = 300 + Math.cos(angle) * 64;
                const y1 = 110 + Math.sin(angle) * 34;
                const x2 = 300 + Math.cos(angle) * (i % 2 === 0 ? 290 : 210);
                const y2 = 110 + Math.sin(angle) * (i % 2 === 0 ? 108 : 84);
                return (
                  <line
                    key={i}
                    x1={x1.toFixed(1)}
                    y1={y1.toFixed(1)}
                    x2={x2.toFixed(1)}
                    y2={y2.toFixed(1)}
                    stroke="#F3E5AB"
                    strokeOpacity={i % 2 === 0 ? 0.34 : 0.18}
                    strokeWidth={i % 2 === 0 ? 0.9 : 0.6}
                  />
                );
              })}
            </svg>
            <div aria-hidden="true" className="wish-hero-lockup">
              <div className="wish-hero-small-row">
                <span className="wish-hero-rule" />
                <span className="wish-hero-small">
                  <ShinyText
                    text="Happy Birthday"
                    color="#D8C79B"
                    shineColor="#FFF8E7"
                    speed={2.4}
                    shineWidth={52}
                    softness={0.95}
                    trigger="loop"
                    yoyo
                    glow={0}
                  />
                </span>
                <span className="wish-hero-rule wish-hero-rule--right" />
              </div>
              <div className="wish-hero-name-wrap">
                <WishCrestStar className="wish-crest-star wish-crest-star--left" />
                <WishCrestStar className="wish-crest-star wish-crest-star--sub-left" />
                <span className="wish-hero-name-echo">Sipra</span>
                <span className="wish-hero-name">Sipra</span>
                <WishCrestStar className="wish-crest-star wish-crest-star--sub-right" />
                <WishCrestStar className="wish-crest-star wish-crest-star--right" />
              </div>
              <JhumkaDivider />
              {Array.from({ length: 18 }, (_, k) => (
                <i
                  key={k}
                  className="wish-spark"
                  style={
                    {
                      '--x': `${Math.round(Math.cos((k / 18) * Math.PI * 2) * (135 + (k % 3) * 58))}px`,
                      '--y': `${Math.round(Math.sin((k / 18) * Math.PI * 2) * (62 + (k % 3) * 26))}px`,
                    } as CSSProperties
                  }
                />
              ))}
            </div>
          </div>
        ) : (
          <>
            <div className="wish-title-wrap mt-2">
              <h2 className="wish-title">
                <ShinyText
                  text="Make a Wish"
                  color="#D8C79B"
                  shineColor="#FFF8E7"
                  speed={2.8}
                  shineWidth={54}
                  softness={0.95}
                  trigger="loop"
                  yoyo
                  glow={0}
                />
              </h2>
            </div>
            <p className="wish-line">Close your eyes, Sipra — and let the light carry it.</p>
            <div className="wish-hints" aria-hidden="true">
              <span className="wish-hint-chip">Swipe</span>
              <span className="wish-hint-sep" />
              <span className="wish-hint-chip">Hold</span>
              <span className="wish-hint-sep" />
              <span className="wish-hint-chip">Blow via Mic</span>
            </div>
          </>
        )}
      </div>

      {/* Open Full-Bleed Cake & Candles Stage (no outer border/box) */}
      <div className={`relative z-10 mx-auto w-full max-w-6xl ${isExtinguished ? 'mt-0.5' : 'mt-4'}`}>
        <div
          ref={stageBoxRef}
          data-testid="candle-stage"
          data-cursor={isExtinguished ? undefined : 'BLOW'}
          onPointerDown={handleStagePointerDown}
          onPointerMove={handleStagePointerMove}
          onPointerUp={handleStagePointerRelease}
          onPointerCancel={handleStagePointerRelease}
          onPointerLeave={handleStagePointerLeave}
          className={`relative touch-pan-y select-none px-2 md:px-6 ${
            isExtinguished ? 'pt-1 pb-1 md:pt-1.5 md:pb-1' : 'pt-4 pb-2 md:pt-5 md:pb-3'
          }`}
        >
          <div aria-hidden="true" className="wish-moon" />
          <div
            aria-hidden="true"
            className="wish-candle-aura"
            style={{
              opacity: isExtinguished
                ? 0
                : Math.max(0.25, 1 - (breathProgress / 100) * 0.72),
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

          {/* Zero-layout-shift 3 -> 1 Mic Blow Countdown Overlay Ring */}
          {micCountdown !== null && !isExtinguished && (
            <motion.div
              key={micCountdown}
              data-testid="mic-countdown"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.78 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="wish-countdown-overlay"
            >
              <svg viewBox="0 0 100 100" className="wish-countdown-ring" aria-hidden="true">
                <circle cx="50" cy="50" r="46" stroke="rgba(216,199,155,0.18)" strokeWidth="2.5" />
                <circle
                  cx="50"
                  cy="50"
                  r="46"
                  stroke="#F3E5AB"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  pathLength="3"
                  strokeDasharray={`${micCountdown} 3`}
                />
              </svg>
              <span className="wish-countdown-num">{micCountdown}</span>
              <span className="wish-countdown-label">Get Ready</span>
            </motion.div>
          )}

          {/* Sculpted 3D Editorial Serif "S" Candle Sitting Flush on Top of the Cake's Top Tier */}
          <div className="relative z-10 flex flex-col items-center">
            <div className="relative -mb-[16px] sm:-mb-[18px] flex items-end justify-center">
              {!isExtinguished && breathProgress > 0 && (
                <svg className="wish-ring" viewBox="0 0 74 74" aria-hidden="true">
                  <circle cx="37" cy="37" r="35" pathLength="100" strokeDasharray={`${clamp(breathProgress, 0, 100)} 100`} />
                </svg>
              )}
              <div
                data-testid="s-candle"
                data-lit={isLit ? 'true' : 'false'}
                aria-label={`Sculpted S candle: ${isLit ? 'lit' : 'extinguished'}`}
                className="flex flex-col items-center"
              >
                <svg
                  viewBox="0 0 96 164"
                  className="w-[76px] sm:w-[88px] h-auto overflow-visible"
                  role="img"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id={`${svgUid}-s-wax`} x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#FFFDF8" />
                      <stop offset="48%" stopColor="#FAF8F5" />
                      <stop offset="100%" stopColor="#E6DCCB" />
                    </linearGradient>
                    <linearGradient id={`${svgUid}-s-bevel`} x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#F3E5AB" />
                      <stop offset="55%" stopColor="#C9A96E" />
                      <stop offset="100%" stopColor="#7C6038" />
                    </linearGradient>
                    <linearGradient id={`${svgUid}-s-brass`} x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#6F5530" />
                      <stop offset="35%" stopColor="#F3E5AB" />
                      <stop offset="68%" stopColor="#C9A96E" />
                      <stop offset="100%" stopColor="#5A4223" />
                    </linearGradient>
                    <linearGradient id={`${svgUid}-s-fleck`} x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#FFF5CC" />
                      <stop offset="50%" stopColor="#F3E5AB" />
                      <stop offset="100%" stopColor="#B8914B" />
                    </linearGradient>
                    <radialGradient id={`${svgUid}-s-flame`} cx="50%" cy="62%" r="55%">
                      <stop offset="0%" stopColor="#FFFDF5" />
                      <stop offset="48%" stopColor="#F3E5AB" />
                      <stop offset="100%" stopColor="#C9A96E" stopOpacity="0" />
                    </radialGradient>
                    <linearGradient id={`${svgUid}-s-wax-glow`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#F3E5AB" stopOpacity="0.65" />
                      <stop offset="36%" stopColor="#FDA4AF" stopOpacity="0.18" />
                      <stop offset="72%" stopColor="#F3E5AB" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  {/* Brass Cake Pick & Bobèche Base */}
                  <path
                    d="M46.5 148 L49.5 148 L48.6 158 L47.4 158 Z"
                    fill={`url(#${svgUid}-s-brass)`}
                  />
                  <path
                    d="M41.5 144.5 L54.5 144.5 L52.5 148.5 L43.5 148.5 Z"
                    fill={`url(#${svgUid}-s-brass)`}
                  />
                  <path
                    d="M29 141 L29 143 Q48 148 67 143 L67 141 Z"
                    fill={`url(#${svgUid}-s-brass)`}
                  />
                  <ellipse
                    cx="48"
                    cy="141"
                    rx="19"
                    ry="4"
                    fill={`url(#${svgUid}-s-brass)`}
                    stroke="rgba(255,248,225,0.42)"
                    strokeWidth="0.65"
                  />
                  <rect
                    x="43"
                    y="137"
                    width="10"
                    height="4.5"
                    rx="1.5"
                    fill={`url(#${svgUid}-s-brass)`}
                  />

                  {/* 3D Champagne-Gold Bevel Extrusion */}
                  <g transform="translate(3.5, 3)">
                    <path
                      d={S_CANDLE_PATH}
                      fill={`url(#${svgUid}-s-bevel)`}
                      stroke="#9E7D47"
                      strokeWidth="0.9"
                    />
                  </g>
                  <g transform="translate(1.8, 1.5)">
                    <path
                      d={S_CANDLE_PATH}
                      fill={`url(#${svgUid}-s-bevel)`}
                      stroke="#B8914B"
                      strokeWidth="0.6"
                    />
                  </g>

                  {/* Ivory Wax Front Face */}
                  <path
                    d={S_CANDLE_PATH}
                    fill={`url(#${svgUid}-s-wax)`}
                    stroke="#C9A96E"
                    strokeWidth="1.1"
                  />
                  {isLit && (
                    <path
                      d={S_CANDLE_PATH}
                      fill={`url(#${svgUid}-s-wax-glow)`}
                      opacity="0.58"
                    />
                  )}
                  <path
                    d="M 48 55.5 C 38.5 55.5, 30 62, 30 73.5 C 30 84, 35.5 90.5, 45.5 96.5"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="1"
                    strokeLinecap="round"
                    opacity="0.55"
                  />

                  {/* Subtle Gold-Leaf Flecks */}
                  <polygon
                    points="29,73 33,71 32,76 28.5,75.5"
                    fill={`url(#${svgUid}-s-fleck)`}
                    opacity="0.88"
                  />
                  <polygon
                    points="45,90 49.5,88.5 48.5,93 44.5,92.5"
                    fill={`url(#${svgUid}-s-fleck)`}
                    opacity="0.82"
                  />
                  <polygon
                    points="62.5,110 66.5,108.5 65.5,113.5 62,112.5"
                    fill={`url(#${svgUid}-s-fleck)`}
                    opacity="0.9"
                  />
                  <polygon
                    points="36.5,134 40.5,132.8 39.5,136.5 36,136"
                    fill={`url(#${svgUid}-s-fleck)`}
                    opacity="0.85"
                  />

                  {/* Wick */}
                  <line
                    x1="48"
                    y1="45"
                    x2="48"
                    y2="55"
                    stroke="#2B2224"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />

                  {/* Extinguished Smoke Curl */}
                  {!isLit && (
                    <motion.g
                      data-testid="s-candle-smoke"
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
                              x: [0, 4, -2],
                            }
                      }
                      transition={{
                        duration: prefersReducedMotion || !isInView ? 0 : 2.2,
                        repeat: prefersReducedMotion || !isInView ? 0 : Infinity,
                        ease: 'easeOut',
                      }}
                    >
                      <path
                        d="M48 47 C44 35, 53 25, 47 11 C44 4, 49 -1, 48 -5"
                        fill="none"
                        stroke="rgba(250,248,245,0.45)"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                      <circle cx="48" cy="46" r="1.7" fill="#F3E5AB" opacity="0.85" />
                    </motion.g>
                  )}

                  {/* Single Dynamic Top-Tip Flame */}
                  {isLit && (
                    <g
                      ref={wispRef}
                      data-testid="flame-wisp"
                      style={{ transformOrigin: '48px 48px', transition: 'transform 220ms ease-out' }}
                    >
                    <g
                      style={{
                        transformOrigin: '48px 48px',
                        transform: `rotate(${flameTiltDeg}deg) skewX(${flameSkewDeg}deg)`,
                        transition: prefersReducedMotion
                          ? 'none'
                          : 'transform 140ms ease-out',
                      }}
                    >
                      <motion.ellipse
                        cx="48"
                        cy="30"
                        rx="12"
                        ry="18"
                        fill={`url(#${svgUid}-s-flame)`}
                        animate={
                          prefersReducedMotion || !isInView
                            ? undefined
                            : breathProgress > 0
                              ? {
                                  scaleY: [1, 0.88, 1.08, 0.92, 1],
                                  scaleX: [1, 1.12, 0.9, 1.08, 1],
                                  x: [0, -1.6, 1.8, -1.1, 0],
                                }
                              : {
                                  scaleY: [1, 1.06, 0.96, 1],
                                  scaleX: [1, 0.95, 1.04, 1],
                                }
                        }
                        transition={{
                          duration:
                            breathProgress > 0
                              ? Math.max(0.45, 1.25 - (breathProgress / 100) * 0.7)
                              : 1.45,
                          repeat: prefersReducedMotion || !isInView ? 0 : Infinity,
                          ease: 'easeInOut',
                        }}
                        style={{ transformOrigin: '48px 46px' }}
                      />
                      <path
                        d="M48 12 C53 22, 54.5 32.5, 48 45.5 C41.5 32.5, 43 22, 48 12 Z"
                        fill="#F3E5AB"
                      />
                      <path
                        d="M48 21.5 C50.5 27.5, 51 35, 48 43.5 C45 35, 45.5 27.5, 48 21.5 Z"
                        fill="#FFFDF8"
                      />
                    </g>
                    </g>
                  )}
                </svg>
              </div>
            </div>

            {/* 3-Tier 3D Patisserie Birthday Cake */}
            <svg
              viewBox="0 0 420 246"
              className="w-full max-w-[330px] md:max-w-[400px] h-auto drop-shadow-[0_18px_36px_rgba(0,0,0,0.65)]"
              role="img"
              aria-label="Three-tier birthday cake with frosting and S candle"
            >
              <defs>
                <linearGradient id={`${svgUid}-tier-1`} x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#2A1B24" />
                  <stop offset="22%" stopColor="#462E3C" />
                  <stop offset="38%" stopColor="#5B3D4B" />
                  <stop offset="72%" stopColor="#38232F" />
                  <stop offset="100%" stopColor="#21141C" />
                </linearGradient>
                <linearGradient id={`${svgUid}-tier-2`} x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#31202B" />
                  <stop offset="24%" stopColor="#4F3443" />
                  <stop offset="38%" stopColor="#654454" />
                  <stop offset="74%" stopColor="#3E2A35" />
                  <stop offset="100%" stopColor="#241720" />
                </linearGradient>
                <linearGradient id={`${svgUid}-tier-3`} x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#3A2632" />
                  <stop offset="25%" stopColor="#5B3D4B" />
                  <stop offset="38%" stopColor="#6E4B5C" />
                  <stop offset="75%" stopColor="#462F3C" />
                  <stop offset="100%" stopColor="#291B23" />
                </linearGradient>
                <radialGradient id={`${svgUid}-frosting-top`} cx="40%" cy="38%" r="65%">
                  <stop offset="0%" stopColor="#FFFDF9" />
                  <stop offset="65%" stopColor="#FFF6EE" />
                  <stop offset="100%" stopColor="#FBC4CE" />
                </radialGradient>
                <linearGradient id={`${svgUid}-ganache`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FFF6EE" />
                  <stop offset="55%" stopColor="#FDE2E7" />
                  <stop offset="100%" stopColor="#FDA4AF" />
                </linearGradient>
                <radialGradient id={`${svgUid}-pearl`} cx="35%" cy="32%" r="65%">
                  <stop offset="0%" stopColor="#FFFDF8" />
                  <stop offset="60%" stopColor="#FDE2E7" />
                  <stop offset="100%" stopColor="#E8A5B4" />
                </radialGradient>
                <linearGradient id={`${svgUid}-brass-stand`} x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#6F5530" />
                  <stop offset="36%" stopColor="#F3E5AB" />
                  <stop offset="68%" stopColor="#C9A96E" />
                  <stop offset="100%" stopColor="#5A4223" />
                </linearGradient>
                <radialGradient id={`${svgUid}-plate-top`} cx="42%" cy="42%" r="62%">
                  <stop offset="0%" stopColor="#F8ECC2" />
                  <stop offset="62%" stopColor="#C9A96E" />
                  <stop offset="100%" stopColor="#7C6038" />
                </radialGradient>
                <linearGradient id={`${svgUid}-gold-leaf`} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#FFF5CC" />
                  <stop offset="50%" stopColor="#F3E5AB" />
                  <stop offset="100%" stopColor="#B8914B" />
                </linearGradient>
                <radialGradient id={`${svgUid}-candle-glow`} cx="50%" cy="50%" r="55%">
                  <stop offset="0%" stopColor="#FFE8A8" stopOpacity="0.7" />
                  <stop offset="55%" stopColor="#FDA4AF" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#FFE8A8" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Pedestal Stand: Foot, Tapered Stem & Elliptical Plate */}
              <ellipse
                cx="210"
                cy="232"
                rx="74"
                ry="11"
                fill={`url(#${svgUid}-brass-stand)`}
                stroke="rgba(243,229,171,0.35)"
                strokeWidth="0.8"
              />
              <ellipse
                cx="210"
                cy="229.5"
                rx="72"
                ry="9.5"
                fill={`url(#${svgUid}-plate-top)`}
              />
              <path
                d="M188 182 Q199 207 174 228 L246 228 Q221 207 232 182 Z"
                fill={`url(#${svgUid}-brass-stand)`}
              />
              <path
                d="M46 180 L46 186 A164 21 0 0 0 374 186 L374 180 Z"
                fill={`url(#${svgUid}-brass-stand)`}
              />
              <ellipse
                cx="210"
                cy="180"
                rx="164"
                ry="21"
                fill={`url(#${svgUid}-plate-top)`}
                stroke="rgba(255,248,225,0.45)"
                strokeWidth="0.8"
              />

              {/* Tier 1 (Bottom): rx=138, ry=19, topY=120, botY=176 */}
              <path
                d="M72 120 L72 176 A138 19 0 0 0 348 176 L348 120 Z"
                fill={`url(#${svgUid}-tier-1)`}
              />
              <ellipse
                cx="210"
                cy="120"
                rx="138"
                ry="19"
                fill={`url(#${svgUid}-frosting-top)`}
                stroke="rgba(255,250,244,0.55)"
                strokeWidth="0.8"
              />
              {/* Tier 1 Ganache Drips + Specular Sheen */}
              <path
                d="M72 120 A138 19 0 0 0 348 120 L348 130 C342 130, 340 144, 333 144 C326 144, 323 132, 314 132 C305 132, 303 153, 294 153 C285 153, 282 137, 270 137 C258 137, 256 158, 246 158 C236 158, 232 140, 220 140 C208 140, 206 161, 196 161 C186 161, 183 141, 170 141 C157 141, 155 157, 145 157 C135 157, 132 138, 120 138 C108 138, 106 150, 97 150 C88 150, 86 134, 78 134 C74 134, 72 132, 72 130 Z"
                fill={`url(#${svgUid}-ganache)`}
              />
              <path
                d="M144 142 C144 149, 145 154, 146 154 M195 144 C195 151, 196 157, 197 157 M245 142 C245 149, 246 154, 247 154 M293 137 C293 144, 294 149, 295 149"
                fill="none"
                stroke="#FFFDF9"
                strokeWidth="1.4"
                strokeLinecap="round"
                opacity="0.68"
              />
              {/* Tier 1 Piped Pearl Border */}
              {getPearlPoints(210, 176, 138, 19, 21, 3.5).map((p, idx) => (
                <g key={`t1-p-${idx}`}>
                  <circle
                    cx={p.x}
                    cy={p.y + 1.1}
                    r={p.r * 1.05}
                    fill="rgba(20,10,16,0.45)"
                  />
                  <circle cx={p.x} cy={p.y} r={p.r} fill={`url(#${svgUid}-pearl)`} />
                </g>
              ))}

              {/* Tier 2 (Middle): rx=104, ry=16, topY=68, botY=118 */}
              <path
                d="M106 68 L106 118 A104 16 0 0 0 314 118 L314 68 Z"
                fill={`url(#${svgUid}-tier-2)`}
              />
              <ellipse
                cx="210"
                cy="68"
                rx="104"
                ry="16"
                fill={`url(#${svgUid}-frosting-top)`}
                stroke="rgba(255,250,244,0.55)"
                strokeWidth="0.8"
              />
              {/* Tier 2 Ganache Drips + Specular Sheen */}
              <path
                d="M106 68 A104 16 0 0 0 314 68 L314 77 C308 77, 306 90, 299 90 C292 90, 290 79, 281 79 C272 79, 270 98, 261 98 C252 98, 249 83, 237 83 C225 83, 223 102, 213 102 C203 102, 200 84, 188 84 C176 84, 174 99, 164 99 C154 99, 151 82, 140 82 C129 82, 127 93, 119 93 C112 93, 110 80, 106 77 Z"
                fill={`url(#${svgUid}-ganache)`}
              />
              <path
                d="M163 86 C163 92, 164 96, 165 96 M212 87 C212 93, 213 98, 214 98 M260 84 C260 90, 261 94, 262 94"
                fill="none"
                stroke="#FFFDF9"
                strokeWidth="1.3"
                strokeLinecap="round"
                opacity="0.65"
              />
              {/* Tier 2 Piped Pearl Border */}
              {getPearlPoints(210, 118, 104, 16, 17, 3.1).map((p, idx) => (
                <g key={`t2-p-${idx}`}>
                  <circle
                    cx={p.x}
                    cy={p.y + 1}
                    r={p.r * 1.05}
                    fill="rgba(20,10,16,0.45)"
                  />
                  <circle cx={p.x} cy={p.y} r={p.r} fill={`url(#${svgUid}-pearl)`} />
                </g>
              ))}

              {/* Tier 3 (Top): rx=72, ry=13, topY=24, botY=66 */}
              <path
                d="M138 24 L138 66 A72 13 0 0 0 282 66 L282 24 Z"
                fill={`url(#${svgUid}-tier-3)`}
              />
              <ellipse
                cx="210"
                cy="24"
                rx="72"
                ry="13"
                fill={`url(#${svgUid}-frosting-top)`}
                stroke="rgba(255,250,244,0.55)"
                strokeWidth="0.8"
              />
              {/* Warm Candlelight Reflection on Top Frosting */}
              <ellipse
                cx="210"
                cy="24"
                rx="64"
                ry="11"
                fill={`url(#${svgUid}-candle-glow)`}
                opacity={isExtinguished ? 0 : 1 - (breathProgress / 100) * 0.3}
                className={`pointer-events-none transition-opacity ${
                  prefersReducedMotion ? 'duration-0' : 'duration-300'
                }`}
              />
              {/* Tier 3 Ganache Drips + Specular Sheen */}
              <path
                d="M138 24 A72 13 0 0 0 282 24 L282 32 C277 32, 275 43, 269 43 C263 43, 261 34, 253 34 C245 34, 243 49, 235 49 C227 49, 224 37, 214 37 C204 37, 202 51, 193 51 C184 51, 181 36, 171 36 C161 36, 159 46, 152 46 C145 46, 143 34, 138 32 Z"
                fill={`url(#${svgUid}-ganache)`}
              />
              <path
                d="M192 39 C192 44, 193 48, 194 48 M234 38 C234 43, 235 46, 236 46"
                fill="none"
                stroke="#FFFDF9"
                strokeWidth="1.2"
                strokeLinecap="round"
                opacity="0.65"
              />
              {/* Tier 3 Piped Pearl Border */}
              {getPearlPoints(210, 66, 72, 13, 13, 2.7).map((p, idx) => (
                <g key={`t3-p-${idx}`}>
                  <circle
                    cx={p.x}
                    cy={p.y + 0.9}
                    r={p.r * 1.05}
                    fill="rgba(20,10,16,0.45)"
                  />
                  <circle cx={p.x} cy={p.y} r={p.r} fill={`url(#${svgUid}-pearl)`} />
                </g>
              ))}

              {/* Artisan Toppings: Asymmetric Berries, 5-Petal Florals, Leaves & Gold-Leaf Flecks */}
              {/* Tier 2 Left Ledge Cluster */}
              <g>
                <path d="M114 114 Q106 105 113 100 Q120 106 118 114 Z" fill="#5A6E5C" />
                <path d="M138 117 Q148 111 151 117 Q144 122 136 120 Z" fill="#4C3240" />
                {/* Blackberry cluster */}
                <circle cx="121" cy="112" r="4.8" fill="#23121E" />
                <circle cx="119.5" cy="110.2" r="1.2" fill="rgba(255,250,244,0.38)" />
                <circle cx="128" cy="115" r="4.4" fill="#2B1624" />
                <circle cx="126.6" cy="113.4" r="1.1" fill="rgba(255,250,244,0.35)" />
                {/* 5-petal blush-ivory floral */}
                <g transform="translate(133, 108)">
                  <ellipse cx="0" cy="-4.2" rx="2.4" ry="3.6" fill="#FFF4EC" />
                  <ellipse cx="4" cy="-1.3" rx="2.4" ry="3.6" transform="rotate(72)" fill="#FDE2E7" />
                  <ellipse cx="2.5" cy="3.4" rx="2.4" ry="3.6" transform="rotate(144)" fill="#FFF4EC" />
                  <ellipse cx="-2.5" cy="3.4" rx="2.4" ry="3.6" transform="rotate(216)" fill="#FDE2E7" />
                  <ellipse cx="-4" cy="-1.3" rx="2.4" ry="3.6" transform="rotate(288)" fill="#FFF4EC" />
                  <circle cx="0" cy="0" r="2.1" fill="#F3E5AB" />
                </g>
              </g>

              {/* Tier 1 Right Ledge Cluster */}
              <g>
                <path d="M306 168 Q316 159 322 165 Q315 172 305 172 Z" fill="#5A6E5C" />
                <path d="M282 171 Q274 164 271 170 Q278 176 285 174 Z" fill="#4C3240" />
                <circle cx="298" cy="171" r="5" fill="#23121E" />
                <circle cx="296.4" cy="169.2" r="1.2" fill="rgba(255,250,244,0.4)" />
                <circle cx="290" cy="174" r="4.3" fill="#7D263E" />
                <circle cx="288.7" cy="172.5" r="1.1" fill="rgba(255,250,244,0.42)" />
                <g transform="translate(309, 174)">
                  <ellipse cx="0" cy="-4.4" rx="2.5" ry="3.8" fill="#FFF4EC" />
                  <ellipse cx="4.2" cy="-1.4" rx="2.5" ry="3.8" transform="rotate(72)" fill="#FDE2E7" />
                  <ellipse cx="2.6" cy="3.6" rx="2.5" ry="3.8" transform="rotate(144)" fill="#FFF4EC" />
                  <ellipse cx="-2.6" cy="3.6" rx="2.5" ry="3.8" transform="rotate(216)" fill="#FDE2E7" />
                  <ellipse cx="-4.2" cy="-1.4" rx="2.5" ry="3.8" transform="rotate(288)" fill="#FFF4EC" />
                  <circle cx="0" cy="0" r="2.2" fill="#F3E5AB" />
                </g>
              </g>

              {/* Tier 3 Back-Rim Accents (clear of candle bases) */}
              <g>
                <path d="M161 17 Q154 11 160 8 Q166 11 165 17 Z" fill="#5A6E5C" />
                <circle cx="168" cy="16" r="3.4" fill="#2B1624" />
                <circle cx="167" cy="14.8" r="0.9" fill="rgba(255,250,244,0.38)" />
                <circle cx="253" cy="16" r="3.5" fill="#7D263E" />
                <circle cx="252" cy="14.8" r="0.9" fill="rgba(255,250,244,0.42)" />
                <g transform="translate(245, 14) scale(0.75)">
                  <ellipse cx="0" cy="-4" rx="2.2" ry="3.3" fill="#FFF4EC" />
                  <ellipse cx="3.8" cy="-1.2" rx="2.2" ry="3.3" transform="rotate(72)" fill="#FDE2E7" />
                  <ellipse cx="2.3" cy="3.2" rx="2.2" ry="3.3" transform="rotate(144)" fill="#FFF4EC" />
                  <ellipse cx="-2.3" cy="3.2" rx="2.2" ry="3.3" transform="rotate(216)" fill="#FDE2E7" />
                  <ellipse cx="-3.8" cy="-1.2" rx="2.2" ry="3.3" transform="rotate(288)" fill="#FFF4EC" />
                  <circle cx="0" cy="0" r="2" fill="#F3E5AB" />
                </g>
              </g>

              {/* Champagne Gold-Leaf Flecks */}
              <polygon points="156,52 162,50 160,56 155,55" fill={`url(#${svgUid}-gold-leaf)`} opacity="0.9" />
              <polygon points="258,48 263,46 265,51 260,52" fill={`url(#${svgUid}-gold-leaf)`} opacity="0.85" />
              <polygon points="132,102 138,100 137,106 131,105" fill={`url(#${svgUid}-gold-leaf)`} opacity="0.9" />
              <polygon points="274,98 280,96 282,101 275,103" fill={`url(#${svgUid}-gold-leaf)`} opacity="0.88" />
              <polygon points="104,158 110,155 112,161 106,162" fill={`url(#${svgUid}-gold-leaf)`} opacity="0.86" />
              <polygon points="218,162 224,160 223,166 217,165" fill={`url(#${svgUid}-gold-leaf)`} opacity="0.92" />
              <polygon points="315,156 320,154 322,159 316,160" fill={`url(#${svgUid}-gold-leaf)`} opacity="0.88" />
            </svg>
          </div>

          <div aria-hidden="true" className="wish-reflection" />
          <div className="sr-only">
            <span role="status">{isExtinguished ? 'Candle Blown Out!' : 'S Candle Lit'}</span>
            <div
              role="progressbar"
              aria-label="Breath progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(breathProgress)}
            />
          </div>

          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="relative z-30 mt-4 flex flex-col items-center"
          >
            {!isExtinguished && (
              <div
                className={`wish-meter-panel${micCountdown !== null || micActive ? ' wish-meter-panel--dual' : ''}`}
              >
                <div>
                  <div className="wish-meter-head">
                    <span>{breathProgress > 0 ? 'Blowing out flame…' : 'Breath charge'}</span>
                    <strong>{Math.round(breathProgress)}%</strong>
                  </div>
                  <div aria-hidden="true" className="wish-charge-track">
                    <div
                      className="wish-charge-fill"
                      style={{ transform: `scaleX(${clamp(breathProgress, 0, 100) / 100})` }}
                    />
                    <span className="wish-charge-ticks" />
                  </div>
                </div>

                {(micCountdown !== null || micActive) && (
                  <div className="wish-vu-wrap">
                    <div className="wish-meter-head">
                      <span>
                        {micCountdown !== null ? 'Calibrating room noise…' : 'Mic input level'}
                      </span>
                      <strong>
                        {micCountdown !== null
                          ? `${micCountdown}s`
                          : `${micLevel}% · Target ${micTargetPct}%`}
                      </strong>
                    </div>
                    <div
                      aria-label="Microphone breath level"
                      className="wish-vu-bars"
                    >
                      {Array.from({ length: 20 }, (_, i) => {
                        const segPct = (i + 1) * 5;
                        const activeLvl = micCountdown !== null ? 0 : micLevel;
                        const isLitSeg = activeLvl >= segPct - 2;
                        const isHot = isLitSeg && segPct >= micTargetPct;
                        const isPeak = isLitSeg && segPct >= 90;
                        return (
                          <span
                            key={i}
                            className={`wish-vu-seg${isPeak ? ' is-peak' : isHot ? ' is-hot' : isLitSeg ? ' is-lit' : ''}`}
                          />
                        );
                      })}
                      <span
                        aria-hidden="true"
                        className="wish-vu-pin"
                        style={{ left: `calc(${clamp(micTargetPct, 4, 98)}% - 1px)` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            <GlassSurface
              width="fit-content"
              height="auto"
              borderRadius={29}
              borderWidth={0.06}
              blur={8}
              opacity={0.92}
              backgroundOpacity={0.34}
              saturation={1.15}
              refraction={false}
              className="wish-dock-shell max-w-full"
            >
              <div className="wish-dock-inner">
                {!isExtinguished ? (
                  <>
                    <button
                      type="button"
                      data-cursor="MIC"
                      onClick={handleToggleMic}
                      aria-pressed={micActive || micCountdown !== null}
                      className="wish-btn-primary min-h-[48px] min-w-[48px] md:min-h-[44px]"
                    >
                      {micActive ? (
                        <span
                          aria-hidden="true"
                          className="wish-live-dot"
                          style={{ background: '#0b1124' }}
                        />
                      ) : (
                        <Mic className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>
                        {micCountdown !== null
                          ? `Starting in ${micCountdown}…`
                          : micActive
                            ? 'Listening… Blow Now!'
                            : 'Blow via Mic'}
                      </span>
                    </button>
                    <span aria-hidden="true" className="wish-dock-divider" />
                    <button
                      type="button"
                      data-cursor="BLOW"
                      onClick={startAccessibleSweep}
                      onKeyDown={handleBlowButtonKeyDown}
                      aria-pressed={isHolding}
                      className="wish-btn-secondary min-h-[48px] min-w-[48px] md:min-h-[44px]"
                    >
                      {breathProgress > 0 && (
                        <span
                          aria-hidden="true"
                          className="wish-btn-progress"
                          style={{ transform: `scaleX(${clamp(breathProgress, 0, 100) / 100})` }}
                        />
                      )}
                      <Wind className="relative z-10 h-4 w-4" aria-hidden="true" />
                      <span className="relative z-10">Hold or press to blow</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    data-cursor="RELIGHT"
                    onClick={handleRelight}
                    className="wish-btn-primary min-h-[48px] min-w-[48px] md:min-h-[44px]"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>{BIRTHDAY_DATA.relightLabel}</span>
                  </button>
                )}
              </div>
            </GlassSurface>
          </div>

          {micStatus && (
            <p role="status" className="mt-3 text-center font-sans text-xs text-[#F3E5AB]">
              {micStatus}
            </p>
          )}
        </div>

        {/* Post-blowout keepsake letter */}
        {isExtinguished && (
          <motion.div
            data-testid="wish-reveal"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.72,
              delay: prefersReducedMotion ? 0 : 0.45,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="wish-reveal-stack"
          >
            <article className="wish-letter">
              <span aria-hidden="true" className="wish-corner wish-corner--tl" />
              <span aria-hidden="true" className="wish-corner wish-corner--tr" />
              <span aria-hidden="true" className="wish-corner wish-corner--bl" />
              <span aria-hidden="true" className="wish-corner wish-corner--br" />
              <div aria-hidden="true" className="wish-seal">SM</div>
              <p className="relative mb-2 font-label text-[11px] uppercase tracking-[0.26em] text-[#AEB6CC]">
                01 / 07 · A Note for You
              </p>
              <h3 className="relative mb-4 font-display text-[clamp(26px,3.6vw,38px)] font-bold uppercase tracking-[0.04em] text-[#F3E5AB]">
                {BIRTHDAY_DATA.wishTitle}
              </h3>
              <p className="wish-letter-body">{BIRTHDAY_DATA.wishMessage}</p>
              <div className="wish-letter-sign" aria-hidden="true">
                <span className="wish-eyebrow-rule" />
                <span>With Warmth · 01/07</span>
                <span className="wish-eyebrow-rule" />
              </div>
            </article>
          </motion.div>
        )}
      </div>
    </section>
  );
}
