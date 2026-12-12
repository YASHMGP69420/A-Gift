import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { HERO_LOOKS } from '../../data/looks';
import { PROFILE } from '../../data/profile';

export const INTRO_STORAGE_KEY = 'sip_piven_intro_seen';

interface Particle {
  x0: number;
  y0: number;
  tx: number;
  ty: number;
  r: number;
  g: number;
  b: number;
  size: number;
  alpha: number;
  delay: number;
  phase: number;
}

interface PivenIntroPreloaderProps {
  onComplete?: () => void;
}

function shouldSkipIntro(): boolean {
  if (typeof window === 'undefined') {
    return true;
  }

  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('intro') === 'replay') {
      return false;
    }
  } catch {
    // ignore URL parsing errors
  }

  if (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return true;
  }

  try {
    return window.sessionStorage.getItem(INTRO_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function buildFallbackParticles(width: number, height: number): Particle[] {
  const particles: Particle[] = [];
  const cx = width * 0.54;
  const cy = height * 0.48;
  const rx = Math.min(width, height) * 0.16;
  const ry = Math.min(width, height) * 0.24;

  for (let i = 0; i < 900; i += 1) {
    const angle = (i / 900) * Math.PI * 2 * 13;
    const radius = Math.sqrt((i + 1) / 900);
    const tx = cx + Math.cos(angle) * rx * radius;
    const ty = cy + Math.sin(angle) * ry * radius;
    particles.push({
      x0: tx - width * 0.28 + (Math.sin(i * 3.1) * width) * 0.12,
      y0: ty + Math.cos(i * 1.7) * height * 0.18,
      tx,
      ty,
      r: 225,
      g: 195,
      b: 185,
      size: 0.75 + (i % 3) * 0.22,
      alpha: 0.35 + ((i * 17) % 65) / 100,
      delay: (tx / Math.max(width, 1)) * 0.32,
      phase: i * 0.37,
    });
  }

  return particles;
}

function samplePortraitParticles(
  img: HTMLImageElement,
  width: number,
  height: number,
): Particle[] {
  const offscreen = document.createElement('canvas');
  const sampleW = 240;
  const sampleH = 240;
  offscreen.width = sampleW;
  offscreen.height = sampleH;
  const offCtx = offscreen.getContext('2d');
  if (!offCtx) {
    return buildFallbackParticles(width, height);
  }

  // Match HeroStage frame geometry (p-4 = 16px on mobile, md:p-6 = 24px on desktop)
  const pad = width >= 768 ? 24 : 16;
  const frameX = pad;
  const frameY = pad;
  const frameW = Math.max(1, width - pad * 2);
  const frameH = width >= 768 ? Math.max(1, height - pad * 2) : Math.max(1, height * 0.62);

  // Compute object-cover crop from natural image aspect into frame
  const imgRatio = (img.naturalWidth || 4) / (img.naturalHeight || 5);
  const frameRatio = frameW / frameH;
  let sx0 = 0;
  let sy0 = 0;
  let sw = img.naturalWidth || sampleW;
  let sh = img.naturalHeight || sampleH;
  if (imgRatio > frameRatio) {
    sw = sh * frameRatio;
    sx0 = ((img.naturalWidth || sw) - sw) * 0.5;
  } else {
    sh = sw / frameRatio;
    sy0 = ((img.naturalHeight || sh) - sh) * 0.5;
  }

  offCtx.drawImage(img, sx0, sy0, sw, sh, 0, 0, sampleW, sampleH);
  let data: Uint8ClampedArray;
  try {
    data = offCtx.getImageData(0, 0, sampleW, sampleH).data;
  } catch {
    return buildFallbackParticles(width, height);
  }

  const particles: Particle[] = [];
  const step = 2;

  for (let sy = 0; sy < sampleH; sy += step) {
    for (let sx = 0; sx < sampleW; sx += step) {
      const idx = (sy * sampleW + sx) * 4;
      const r = data[idx] ?? 0;
      const g = data[idx + 1] ?? 0;
      const b = data[idx + 2] ?? 0;
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      if (lum < 0.08) continue;

      const nx = sx / sampleW;
      const ny = sy / sampleH;
      const seed = sx * 37 + sy * 91;
      // Subtle jitter avoids rigid grid banding so particles feel organic & minute
      const jitterX = Math.sin(seed * 1.13) * 1.4;
      const jitterY = Math.cos(seed * 0.79) * 1.4;
      const tx = frameX + nx * frameW + jitterX;
      const ty = frameY + ny * frameH + jitterY;

      particles.push({
        x0: tx - width * 0.16 - (1 - nx) * width * 0.2,
        y0: ty + Math.sin(seed) * height * 0.16,
        tx,
        ty,
        r,
        g,
        b,
        size: 0.65 + lum * 0.75,
        alpha: Math.min(1, 0.28 + lum * 0.68),
        delay: nx * 0.34,
        phase: (seed % 628) / 100,
      });
    }
  }

  return particles.length > 0 ? particles : buildFallbackParticles(width, height);
}

export function PivenIntroPreloader({ onComplete }: PivenIntroPreloaderProps) {
  const [phase, setPhase] = useState<'active' | 'developing' | 'exiting' | 'done'>(() =>
    shouldSkipIntro() ? 'done' : 'active',
  );
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const completedRef = useRef(false);

  const finish = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    try {
      window.sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
    } catch {
      // ignore storage errors
    }
    setPhase('done');
    onComplete?.();
  }, [onComplete]);

  const handleSkip = useCallback(() => {
    if (phase === 'done' || phase === 'exiting') return;
    setPhase('exiting');
  }, [phase]);

  // Immediate completion when skipped at init
  useEffect(() => {
    if (phase === 'done' && !completedRef.current) {
      completedRef.current = true;
      onComplete?.();
    }
  }, [phase, onComplete]);

  // Sequence timeline:
  // 0ms -> 1500ms: goo name coalesces + monochrome particles assemble portrait
  // 1500ms -> 2400ms: portrait develops through particle field, goo melts out
  // 2400ms -> 2950ms: overlay fades out into live HeroStage
  useEffect(() => {
    if (phase === 'done') return;

    if (phase === 'exiting') {
      const exitTimer = window.setTimeout(finish, 650);
      return () => window.clearTimeout(exitTimer);
    }

    const developTimer = window.setTimeout(() => {
      setPhase('developing');
    }, 1500);

    const exitStartTimer = window.setTimeout(() => {
      setPhase('exiting');
    }, 2450);

    return () => {
      window.clearTimeout(developTimer);
      window.clearTimeout(exitStartTimer);
    };
  }, [phase, finish]);

  // Keyboard skip (Escape / Space / Enter)
  useEffect(() => {
    if (phase === 'done') return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === 'Escape' ||
        event.key === ' ' ||
        event.key === 'Enter'
      ) {
        event.preventDefault();
        handleSkip();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, handleSkip]);

  // 2D Canvas monochrome particle assembly
  useEffect(() => {
    if (phase === 'done') return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let particles = buildFallbackParticles(width, height);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      particles = samplePortraitParticles(img, width, height);
    };
    img.src = HERO_LOOKS[0]?.imageUrl ?? '';

    const start = performance.now();
    const assembleDuration = 1600;

    const render = (now: number) => {
      const elapsed = now - start;
      ctx.clearRect(0, 0, width, height);

      // Colorize particles progressively as the photograph develops (1.0s -> 2.1s)
      const colorMix = Math.max(0, Math.min(1, (elapsed - 950) / 1050));
      // Gently dissolve micro-particles once the full-res portrait has developed (2.0s -> 2.85s)
      const dissolve = Math.max(0, Math.min(1, (elapsed - 1950) / 900));
      const masterAlpha = 1 - dissolve;

      if (masterAlpha > 0.01) {
        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];
          const localT = Math.max(
            0,
            Math.min(1, (elapsed / assembleDuration - p.delay) / (1 - p.delay)),
          );
          const eased = 1 - Math.pow(1 - localT, 3);
          const drift = (1 - eased) * Math.sin(elapsed * 0.004 + p.phase) * 6;
          const x = p.x0 + (p.tx - p.x0) * eased;
          const y = p.y0 + (p.ty - p.y0) * eased + drift;

          // Silver-halide warm ivory (245, 240, 234) -> true photo RGB
          const cr = Math.round(245 + (p.r - 245) * colorMix);
          const cg = Math.round(240 + (p.g - 240) * colorMix);
          const cb = Math.round(234 + (p.b - 234) * colorMix);
          const alpha = p.alpha * (0.28 + 0.72 * eased) * masterAlpha;

          ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${alpha.toFixed(3)})`;
          ctx.fillRect(x, y, p.size, p.size);
        }
      }

      if (elapsed < 3050) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [phase]);

  if (phase === 'done') {
    return null;
  }

  const nameParts = PROFILE.name.split(' ');
  const firstName = nameParts[0] ?? PROFILE.name;
  const lastName = nameParts.slice(1).join(' ');
  const heroImageUrl = HERO_LOOKS[0]?.imageUrl;

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Opening editorial sequence"
      data-testid="piven-intro-preloader"
      initial={{ opacity: 1 }}
      animate={{ opacity: phase === 'exiting' ? 0 : 1 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      onClick={handleSkip}
      className={`fixed inset-0 z-50 bg-[#0b0b0c] overflow-hidden select-none ${
        phase === 'exiting' ? 'pointer-events-none' : 'cursor-pointer'
      }`}
    >
      {/* SVG Liquid Goo Filter (Piven Ilya style) */}
      <svg aria-hidden="true" className="absolute h-0 w-0 pointer-events-none">
        <defs>
          <filter id="piven-goo">
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation="7"
              result="blur"
            />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      {/* Monochrome Particle Portrait Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 h-full w-full pointer-events-none z-10"
      />

      {/* Photographic Develop Layer — pixel-aligned with HeroStage */}
      {heroImageUrl && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, filter: 'grayscale(1) contrast(1.2) brightness(0.72)' }}
          animate={
            phase === 'developing' || phase === 'exiting'
              ? { opacity: 1, filter: 'grayscale(0) contrast(1) brightness(1)' }
              : { opacity: 0, filter: 'grayscale(1) contrast(1.2) brightness(0.72)' }
          }
          transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 p-4 md:p-6 flex flex-col pointer-events-none"
        >
          <div className="relative flex-1 min-h-[calc(100dvh-2rem)] md:min-h-[calc(100dvh-3rem)] border border-[rgba(250,248,245,0.14)] overflow-hidden flex flex-col justify-between">
            <div className="relative h-[62dvh] md:absolute md:inset-0 md:h-auto overflow-hidden">
              <img
                src={heroImageUrl}
                alt=""
                className="absolute inset-0 h-full w-full object-cover object-center select-none"
              />
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 z-10"
                style={{
                  background:
                    'linear-gradient(to top, rgba(0, 0, 0, 0.72) 0%, transparent 100%)',
                }}
              />
            </div>
          </div>
        </motion.div>
      )}

      {/* Liquid Gooey Preloader Typography */}
      <div
        className="relative z-10 h-full w-full flex flex-col justify-between p-6 md:p-12 pointer-events-none"
        style={{ filter: 'url(#piven-goo)' }}
      >
        <div className="flex items-center justify-between">
          <span className="font-label text-[11px] uppercase tracking-[0.2em] text-[#c6c6c6]">
            01 // INTRO
          </span>
          <span className="font-label text-[11px] uppercase tracking-[0.2em] text-[#808080]">
            DEVELOPING
          </span>
        </div>

        <motion.div
          initial={{ opacity: 0, filter: 'blur(14px)' }}
          animate={
            phase === 'active'
              ? { opacity: 1, filter: 'blur(0px)' }
              : { opacity: 0, filter: 'blur(12px)' }
          }
          transition={{ duration: 0.85, ease: 'easeOut' }}
          className="max-w-3xl"
        >
          <p className="font-display text-[clamp(3.2rem,9vw,7.25rem)] font-bold uppercase leading-[0.88] tracking-[-0.04em] text-[#ffffff]">
            {firstName}
            {lastName && (
              <>
                <br />
                {lastName}
              </>
            )}
          </p>
        </motion.div>

        <div className="flex items-center justify-between">
          <span className="font-serif text-[14px] text-[#c6c6c6]">
            {HERO_LOOKS[0]?.title ?? 'Editorial Showcase'}
          </span>
          <span className="font-label text-[10px] uppercase tracking-[0.2em] text-[#808080]">
            CLICK OR ESC TO SKIP
          </span>
        </div>
      </div>

      {/* CRT Rounded-Corner Bezel & Dark Vignette */}
      <div
        aria-hidden="true"
        data-testid="piven-crt-vignette"
        className="pointer-events-none fixed inset-0 z-20"
        style={{
          boxShadow: 'inset 0 0 0 10px #000000, inset 0 0 90px 24px rgba(0,0,0,0.88)',
          borderRadius: '28px',
        }}
      />
    </motion.div>
  );
}
