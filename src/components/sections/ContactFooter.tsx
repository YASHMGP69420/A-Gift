import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  Mail,
  MessageSquare,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useVelocity,
  type MotionValue,
} from 'motion/react';
import { useMode } from '../../context/ModeContext';
import { useOptionalMotion } from '../../context/MotionContext';
import { GALLERY_ITEMS } from '../../data/gallery';
import { PROFILE } from '../../data/profile';
import { DecryptedText } from '../react-bits/DecryptedText';
import GlassSurface from '../react-bits/GlassSurface';
import ImageTrail from '../react-bits/ImageTrail';
import { ScrollReveal } from '../react-bits/ScrollReveal';
import { ShinyText } from '../react-bits/ShinyText';

interface ToastState {
  message: string;
  kind: 'email' | 'preview';
}

function SocialIcon({ label }: { label: string }) {
  const key = label.toLowerCase();
  if (key.includes('github')) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4 shrink-0" aria-hidden="true">
        <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
      </svg>
    );
  }
  if (key.includes('linkedin')) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4 shrink-0" aria-hidden="true">
        <path d="M19 3a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h14m-.5 15.5v-5.3a3.26 3.26 0 00-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 011.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 001.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 00-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
      </svg>
    );
  }
  if (key.includes('instagram')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 shrink-0" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    );
  }
  return <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />;
}

async function copyToClipboard(text: string): Promise<boolean> {
  if (
    typeof navigator !== 'undefined' &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === 'function'
  ) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }

  if (typeof document === 'undefined') {
    return false;
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '-9999px';
  textarea.style.left = '-9999px';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();

  let copied = false;
  try {
    if (typeof document.execCommand === 'function') {
      copied = document.execCommand('copy');
    }
  } finally {
    document.body.removeChild(textarea);
  }

  return copied;
}

interface ZeroGravityPillProps {
  idx: number;
  scrollVelocity: MotionValue<number>;
  prefersReducedMotion: boolean;
  constraintsRef: RefObject<HTMLElement | null>;
  as?: 'div' | 'li';
  className?: string;
  children: ReactNode;
}

function ZeroGravityPill({
  idx,
  scrollVelocity,
  prefersReducedMotion,
  constraintsRef,
  as = 'div',
  className = '',
  children,
}: ZeroGravityPillProps) {
  const pillRef = useRef<HTMLElement | null>(null);
  const wasDraggedRef = useRef(false);
  const [isGrabbed, setIsGrabbed] = useState(false);
  const cachedBoundsRef = useRef<{
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  } | null>(null);

  const physicsRef = useRef({
    x: 0,
    y: 0,
    vx: Math.cos(idx * 2.1 + 0.7) * 0.34,
    vy: Math.sin(idx * 2.1 + 0.7) * 0.34,
    rot: 0,
    dragging: false,
    pointerId: -1,
    startClientX: 0,
    startClientY: 0,
    startX: 0,
    startY: 0,
    samples: [] as Array<{ x: number; y: number; t: number }>,
  });

  const measureBounds = useCallback(() => {
    const pill = pillRef.current;
    const boundsEl = constraintsRef.current;
    if (!pill || !boundsEl) return null;
    const s = physicsRef.current;
    const b = boundsEl.getBoundingClientRect();
    const r = pill.getBoundingClientRect();
    if (!b.width || !b.height || !r.width || !r.height) {
      return null;
    }
    const pad = 12;
    const restLeft = r.left - s.x;
    const restTop = r.top - s.y;
    const minX = b.left + pad - restLeft;
    const maxX = Math.max(minX, b.right - pad - r.width - restLeft);
    const minY = b.top + pad - restTop;
    const maxY = Math.max(minY, b.bottom - pad - r.height - restTop);
    const next = { minX, maxX, minY, maxY };
    cachedBoundsRef.current = next;
    return next;
  }, [constraintsRef]);

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') {
      return undefined;
    }

    const pill = pillRef.current;
    const boundsEl = constraintsRef.current;
    if (!pill || !boundsEl) return undefined;

    let raf = 0;
    let last = performance.now();
    let visible = true;

    measureBounds();

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            measureBounds();
          })
        : null;
    ro?.observe(boundsEl);
    ro?.observe(pill);

    const handleResize = () => {
      measureBounds();
    };
    window.addEventListener('resize', handleResize, { passive: true });

    const applyTransform = () => {
      const s = physicsRef.current;
      pill.style.transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0) rotate(${s.rot.toFixed(2)}deg)`;
    };

    const step = (now: number) => {
      raf = 0;
      if (!visible) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const dt60 = dt * 60;
      const s = physicsRef.current;

      if (!s.dragging) {
        s.x += s.vx * dt60;
        s.y += s.vy * dt60;

        // Ultra-low zero-gravity drag while keeping a gentle weightless drift
        const speed = Math.hypot(s.vx, s.vy);
        if (speed > 0.38) {
          const damp = Math.pow(0.988, dt60);
          s.vx *= damp;
          s.vy *= damp;
        } else if (speed < 0.22 && speed > 0.001) {
          const boost = 0.24 / speed;
          s.vx *= 1 + (boost - 1) * 0.04 * dt60;
          s.vy *= 1 + (boost - 1) * 0.04 * dt60;
        }

        const lim = cachedBoundsRef.current;
        if (lim) {
          if (s.x < lim.minX) {
            s.x = lim.minX;
            s.vx = Math.abs(s.vx) * 0.82;
          } else if (s.x > lim.maxX) {
            s.x = lim.maxX;
            s.vx = -Math.abs(s.vx) * 0.82;
          }
          if (s.y < lim.minY) {
            s.y = lim.minY;
            s.vy = Math.abs(s.vy) * 0.82;
          } else if (s.y > lim.maxY) {
            s.y = lim.maxY;
            s.vy = -Math.abs(s.vy) * 0.82;
          }
        }

        const targetRot = Math.max(-10, Math.min(10, s.vx * 1.4));
        s.rot += (targetRot - s.rot) * Math.min(1, 0.12 * dt60);
      }

      applyTransform();
      raf = requestAnimationFrame(step);
    };

    const unsubVelocity = scrollVelocity.on('change', (vel) => {
      const s = physicsRef.current;
      if (s.dragging || !visible) return;
      const dir = idx % 2 === 0 ? 1 : -1;
      const impulseY = Math.max(-2.6, Math.min(2.6, vel * 0.0014)) * (0.6 + (idx % 3) * 0.25);
      const impulseX = Math.max(-1.6, Math.min(1.6, vel * 0.0008)) * dir;
      s.vy = Math.max(-18, Math.min(18, s.vy + impulseY * 0.16));
      s.vx = Math.max(-18, Math.min(18, s.vx + impulseX * 0.16));
    });

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver((entries) => {
            const nextVisible = entries.some((entry) => entry.isIntersecting);
            if (nextVisible && !visible) {
              visible = true;
              measureBounds();
              last = performance.now();
              if (!raf) raf = requestAnimationFrame(step);
            } else if (!nextVisible) {
              visible = false;
            }
          })
        : null;
    io?.observe(boundsEl);

    raf = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(raf);
      unsubVelocity();
      io?.disconnect();
      ro?.disconnect();
      window.removeEventListener('resize', handleResize);
      pill.style.transform = '';
    };
  }, [constraintsRef, idx, measureBounds, prefersReducedMotion, scrollVelocity]);

  const clampPosition = (x: number, y: number): [number, number] => {
    const lim = cachedBoundsRef.current;
    if (!lim) return [x, y];
    return [
      Math.max(lim.minX, Math.min(lim.maxX, x)),
      Math.max(lim.minY, Math.min(lim.maxY, y)),
    ];
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReducedMotion || (e.pointerType === 'mouse' && e.button !== 0)) {
      return;
    }
    const pill = pillRef.current;
    if (!pill) return;
    measureBounds();
    const s = physicsRef.current;
    s.dragging = true;
    s.pointerId = e.pointerId;
    s.startClientX = e.clientX;
    s.startClientY = e.clientY;
    s.startX = s.x;
    s.startY = s.y;
    s.vx = 0;
    s.vy = 0;
    s.samples = [{ x: e.clientX, y: e.clientY, t: performance.now() }];
    wasDraggedRef.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const s = physicsRef.current;
    const pill = pillRef.current;
    if (!s.dragging || e.pointerId !== s.pointerId || !pill) return;
    const dx = e.clientX - s.startClientX;
    const dy = e.clientY - s.startClientY;
    if (!wasDraggedRef.current && Math.hypot(dx, dy) > 8) {
      wasDraggedRef.current = true;
      setIsGrabbed(true);
      try {
        pill.setPointerCapture?.(e.pointerId);
      } catch {
        // Ignore synthetic / jsdom pointerId capture errors
      }
    }
    if (!wasDraggedRef.current) return;
    const [cx, cy] = clampPosition(s.startX + dx, s.startY + dy);
    s.x = cx;
    s.y = cy;
    s.rot = Math.max(-8, Math.min(8, dx * 0.04));
    pill.style.transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0) rotate(${s.rot.toFixed(2)}deg) scale(1.06)`;
    const now = performance.now();
    s.samples.push({ x: e.clientX, y: e.clientY, t: now });
    if (s.samples.length > 6) s.samples.shift();
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLElement>) => {
    const s = physicsRef.current;
    const pill = pillRef.current;
    if (!s.dragging || e.pointerId !== s.pointerId) return;
    s.dragging = false;
    s.pointerId = -1;
    setIsGrabbed(false);
    try {
      if (pill?.hasPointerCapture?.(e.pointerId)) {
        pill.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore synthetic / jsdom pointerId release errors
    }

    if (!wasDraggedRef.current) {
      return;
    }

    const now = performance.now();
    const first =
      s.samples.find((sample) => now - sample.t <= 90) ?? s.samples[0];
    const lastSample = s.samples[s.samples.length - 1];
    if (first && lastSample && lastSample.t > first.t) {
      const dtFrames = Math.max(0.5, ((lastSample.t - first.t) / 1000) * 60);
      const throwVx = (lastSample.x - first.x) / dtFrames;
      const throwVy = (lastSample.y - first.y) / dtFrames;
      s.vx = Math.max(-26, Math.min(26, throwVx));
      s.vy = Math.max(-26, Math.min(26, throwVy));
    } else {
      s.vx = Math.cos(idx * 2.1 + 0.7) * 0.34;
      s.vy = Math.sin(idx * 2.1 + 0.7) * 0.34;
    }

    if (wasDraggedRef.current) {
      window.setTimeout(() => {
        wasDraggedRef.current = false;
      }, 90);
    }
  };

  const handleClickCapture = (e: React.MouseEvent<HTMLElement>) => {
    if (wasDraggedRef.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const Tag = as;

  return (
    <Tag
      ref={pillRef as never}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onClickCapture={handleClickCapture}
      style={{ zIndex: isGrabbed ? 30 : 20, willChange: 'transform' }}
      className={`${
        prefersReducedMotion
          ? ''
          : 'relative cursor-grab active:cursor-grabbing touch-none select-none'
      } ${className}`.trim()}
    >
      {children}
    </Tag>
  );
}

interface FloatingSocialPillProps {
  social: (typeof PROFILE.socials)[number];
  idx: number;
  scrollVelocity: MotionValue<number>;
  prefersReducedMotion: boolean;
  constraintsRef: RefObject<HTMLElement | null>;
}

function FloatingSocialPill({
  social,
  idx,
  scrollVelocity,
  prefersReducedMotion,
  constraintsRef,
}: FloatingSocialPillProps) {
  return (
    <ZeroGravityPill
      as="li"
      idx={idx}
      scrollVelocity={scrollVelocity}
      prefersReducedMotion={prefersReducedMotion}
      constraintsRef={constraintsRef}
    >
      <GlassSurface
        width="fit-content"
        height="auto"
        borderRadius={999}
        borderWidth={0.07}
        blur={10}
        opacity={0.92}
        displace={0.45}
        backgroundOpacity={0.4}
        saturation={1.25}
        distortionScale={-110}
        redOffset={0}
        greenOffset={8}
        blueOffset={16}
        className="border border-white/20 px-1 py-0.5 shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition-colors hover:border-accent/65"
      >
        <a
          href={social.href}
          target="_blank"
          rel="noopener noreferrer"
          draggable={false}
          data-cursor={social.label}
          className="group inline-flex min-h-[42px] select-none items-center gap-2 rounded-[500px] px-3.5 py-1.5 no-underline text-[#c6c6c6] hover:text-[#ffffff] transition-colors focus-visible:outline-2 focus-visible:outline-accent"
        >
          <span className="text-accent-soft transition-transform duration-200 group-hover:scale-110">
            <SocialIcon label={social.label} />
          </span>
          <span className="font-label text-[11px] font-semibold uppercase tracking-[0.15em] text-[#ffffff] group-hover:text-accent-soft transition-colors">
            {social.label}
          </span>
          {social.handle ? (
            <span className="hidden sm:inline-block max-w-0 overflow-hidden whitespace-nowrap font-label text-[11px] text-[#9a9a9a] opacity-0 transition-all duration-300 group-hover:max-w-[140px] group-hover:opacity-100">
              {social.handle}
            </span>
          ) : null}
          <ArrowUpRight
            className="h-3.5 w-3.5 text-[#9a9a9a] group-hover:text-[#ffffff] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </a>
      </GlassSurface>
    </ZeroGravityPill>
  );
}

function formatIstTime(): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date());
  } catch {
    return 'IST';
  }
}

const FOOTER_STACK = [
  'React 19',
  'TypeScript',
  'Vite',
  'Tailwind CSS',
  'GSAP',
  'Motion',
  'Lenis',
  'OGL',
] as const;

export function ContactFooter() {
  const { isBirthdayMode, setPreviewMode } = useMode();
  const lenis = useOptionalMotion()?.lenis ?? null;
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);
  const [noteSender, setNoteSender] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [istTime, setIstTime] = useState(() => formatIstTime());
  const footerRef = useRef<HTMLElement | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setIstTime(formatIstTime());
    }, 30000);
    return () => window.clearInterval(id);
  }, []);

  const jumpToSection = useCallback(
    (target: string | number) => {
      if (lenis) {
        lenis.scrollTo(target, { duration: 1.1 });
        return;
      }
      if (target === 0) {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        return;
      }
      if (typeof target === 'string') {
        document.querySelector(target)?.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      }
    },
    [lenis, prefersReducedMotion],
  );

  const clearToastTimer = useCallback(() => {
    if (toastTimerRef.current !== null) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearToastTimer();
    };
  }, [clearToastTimer]);

  const showToast = useCallback(
    (message: string, kind: ToastState['kind']) => {
      clearToastTimer();
      setToast({ message, kind });
      toastTimerRef.current = setTimeout(() => {
        setToast(null);
        toastTimerRef.current = null;
      }, 2600);
    },
    [clearToastTimer],
  );

  const handleCopyEmail = useCallback(async () => {
    await copyToClipboard(PROFILE.bookingEmail);
    showToast('Email copied to clipboard', 'email');
  }, [showToast]);

  const handleTogglePreview = useCallback(() => {
    const nextMode = isBirthdayMode ? 'regular' : 'birthday';
    setPreviewMode(nextMode);
    showToast(
      nextMode === 'birthday'
        ? '01/07 Birthday Preview active'
        : 'Regular Mode active',
      'preview',
    );
  }, [isBirthdayMode, setPreviewMode, showToast]);

  const handleCopyNote = useCallback(async () => {
    const trimmed = noteBody.trim();
    if (!trimmed) return;
    const formatted = noteSender.trim()
      ? `From: ${noteSender.trim()}\n\n${trimmed}`
      : trimmed;
    await copyToClipboard(formatted);
    showToast('Note copied — ready to paste', 'email');
  }, [noteBody, noteSender, showToast]);

  const mailtoHref = (() => {
    const subject = noteSender.trim()
      ? `Hello Sipra — from ${noteSender.trim()}`
      : 'Hello Sipra — Portfolio Inquiry';
    const params = new URLSearchParams({
      subject,
      body: noteBody.trim(),
    });
    return `mailto:${PROFILE.bookingEmail}?${params.toString()}`;
  })();

  const isEmailCopied = toast?.kind === 'email';
  const currentYear = new Date().getFullYear();

  return (
    <footer
      ref={footerRef}
      id="contact"
      aria-label="Contact and Footer"
      style={{ contain: 'layout style' }}
      className="relative overflow-hidden border-t border-[#4d4d4d] bg-black px-5 md:px-10 lg:px-14 pt-10 pb-8 md:pt-12 md:pb-10"
    >
      {/* Subtle GPU-only radial editorial aurora + masked dot grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 h-72 w-[min(780px,90vw)] -translate-x-1/2 rounded-full opacity-30"
        style={{
          background:
            'radial-gradient(ellipse at center, color-mix(in srgb, var(--accent-primary) 34%, #343755 66%) 0%, transparent 70%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 right-0 h-72 w-[min(640px,80vw)] rounded-full opacity-25"
        style={{
          background:
            'radial-gradient(ellipse at center, color-mix(in srgb, var(--accent-secondary) 32%, #1d2238 68%) 0%, transparent 72%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.45) 1px, transparent 1px)',
          backgroundSize: '26px 26px',
          WebkitMaskImage:
            'radial-gradient(ellipse 85% 75% at 50% 45%, black 20%, transparent 100%)',
          maskImage:
            'radial-gradient(ellipse 85% 75% at 50% 45%, black 20%, transparent 100%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1440px] space-y-7">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6 space-y-3">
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
            <div className="inline-flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-accent"
              />
              <p className="font-label text-xs uppercase tracking-[0.26em] text-[#c6c6c6]">
                <ShinyText text="Connect & Collaborate" />
              </p>
            </div>
            <h2 className="font-display text-[clamp(38px,5.5vw,76px)] font-bold uppercase tracking-[-0.03em] leading-[0.9]">
              <ShinyText
                text="Let's Connect"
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
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 font-label text-xs uppercase tracking-[0.16em] text-[#c6c6c6]">
              <span>{PROFILE.role}</span>
              <span aria-hidden="true" className="text-[#808080]">
                /
              </span>
              <span>{PROFILE.city}</span>
              <span aria-hidden="true" className="text-[#808080]">
                /
              </span>
              <span className="inline-flex items-center gap-2 text-[#ffffff]">
                <DecryptedText
                  text={PROFILE.availability.trim()}
                  className="text-[#ffffff]"
                />
              </span>
            </div>
            </ScrollReveal>
          </div>

          <div className="lg:col-span-6 flex flex-col items-stretch sm:items-start lg:items-end gap-3">
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center lg:justify-end gap-2.5 w-full">
              <ZeroGravityPill
                idx={3}
                scrollVelocity={scrollVelocity}
                prefersReducedMotion={prefersReducedMotion}
                constraintsRef={footerRef}
              >
                <GlassSurface
                  width="fit-content"
                  height="auto"
                  borderRadius={999}
                  borderWidth={0.07}
                  blur={10}
                  opacity={0.92}
                  displace={0.45}
                  backgroundOpacity={0.4}
                  saturation={1.25}
                  distortionScale={-110}
                  redOffset={0}
                  greenOffset={8}
                  blueOffset={16}
                  className="w-full sm:w-auto border border-white/25 bg-[#343755]/35 px-1 py-0.5 shadow-[0_8px_28px_rgba(0,0,0,0.45)] transition-colors hover:border-accent/75 hover:bg-accent/25"
                >
                  <button
                    type="button"
                    data-cursor="COPY EMAIL"
                    onClick={handleCopyEmail}
                    aria-label={`Copy booking email ${PROFILE.bookingEmail}`}
                    className="group inline-flex min-h-[42px] w-full sm:w-auto items-center justify-between gap-3 rounded-[500px] px-3.5 py-1.5 font-label text-[13px] font-bold text-[#ffffff] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <span className="font-label text-[13px] font-bold tracking-normal text-[#ffffff]">
                      {PROFILE.bookingEmail}
                    </span>
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/15 text-[#ffffff]">
                      {isEmailCopied ? (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </span>
                  </button>
                </GlassSurface>
              </ZeroGravityPill>

              <ZeroGravityPill
                idx={4}
                scrollVelocity={scrollVelocity}
                prefersReducedMotion={prefersReducedMotion}
                constraintsRef={footerRef}
              >
                <GlassSurface
                  width="fit-content"
                  height="auto"
                  borderRadius={999}
                  borderWidth={0.07}
                  blur={10}
                  opacity={0.92}
                  displace={0.45}
                  backgroundOpacity={0.4}
                  saturation={1.25}
                  distortionScale={-110}
                  redOffset={0}
                  greenOffset={8}
                  blueOffset={16}
                  className="w-full sm:w-auto border border-white/20 px-1 py-0.5 shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition-colors hover:border-accent/65"
                >
                  <a
                    href={`mailto:${PROFILE.bookingEmail}`}
                    draggable={false}
                    data-cursor="MAIL"
                    aria-label={`Open mail client for ${PROFILE.bookingEmail}`}
                    className="inline-flex min-h-[42px] w-full sm:w-auto items-center justify-center gap-2 rounded-[500px] px-3.5 py-1.5 font-label text-[11px] font-semibold uppercase tracking-[0.16em] text-[#e5e5e5] hover:text-[#ffffff] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <Mail className="h-4 w-4 text-accent-soft" aria-hidden="true" />
                    <span>Send Email</span>
                  </a>
                </GlassSurface>
              </ZeroGravityPill>

              <ZeroGravityPill
                idx={5}
                scrollVelocity={scrollVelocity}
                prefersReducedMotion={prefersReducedMotion}
                constraintsRef={footerRef}
              >
                <GlassSurface
                  width="fit-content"
                  height="auto"
                  borderRadius={999}
                  borderWidth={0.07}
                  blur={10}
                  opacity={0.92}
                  displace={0.45}
                  backgroundOpacity={0.4}
                  saturation={1.25}
                  distortionScale={-110}
                  redOffset={0}
                  greenOffset={8}
                  blueOffset={16}
                  className={`w-full sm:w-auto border px-1 py-0.5 shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition-colors ${
                    composerOpen
                      ? 'border-accent bg-accent/20'
                      : 'border-white/20 hover:border-accent/65'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setComposerOpen((prev) => !prev)}
                    aria-expanded={composerOpen}
                    className={`inline-flex min-h-[42px] w-full sm:w-auto items-center justify-center gap-2 rounded-[500px] px-3.5 py-1.5 font-label text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                      composerOpen
                        ? 'text-[#ffffff]'
                        : 'text-[#e5e5e5] hover:text-[#ffffff]'
                    }`}
                  >
                    {composerOpen ? (
                      <X className="h-3.5 w-3.5 text-accent-soft" aria-hidden="true" />
                    ) : (
                      <MessageSquare className="h-3.5 w-3.5 text-accent-soft" aria-hidden="true" />
                    )}
                    <span>{composerOpen ? 'Close Note' : 'Write a Note'}</span>
                  </button>
                </GlassSurface>
              </ZeroGravityPill>
            </div>

            <ul
              aria-label="Floating social links"
              className="flex flex-wrap items-center lg:justify-end gap-3 pt-1"
            >
              {PROFILE.socials.map((social, idx) => (
                <FloatingSocialPill
                  key={social.label}
                  social={social}
                  idx={idx}
                  scrollVelocity={scrollVelocity}
                  prefersReducedMotion={prefersReducedMotion}
                  constraintsRef={footerRef}
                />
              ))}
            </ul>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {composerOpen && (
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="rounded-[14px] border border-white/15 bg-white/[0.04] p-4 backdrop-blur-md">
                <div className="grid gap-3 md:grid-cols-12 md:items-center">
                  <input
                    type="text"
                    value={noteSender}
                    onChange={(e) => setNoteSender(e.target.value)}
                    placeholder="Your name or company"
                    aria-label="Your name or company"
                    className="md:col-span-3 min-h-[42px] rounded-[10px] border border-white/15 bg-black/55 px-3.5 py-2 font-sans text-sm text-[#ffffff] placeholder:text-[#808080] focus:border-accent/70 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={noteBody}
                    onChange={(e) => setNoteBody(e.target.value)}
                    placeholder="Write a quick note, role, or project idea..."
                    aria-label="Quick message"
                    className="md:col-span-6 min-h-[42px] rounded-[10px] border border-white/15 bg-black/55 px-3.5 py-2 font-sans text-sm text-[#ffffff] placeholder:text-[#808080] focus:border-accent/70 focus:outline-none"
                  />
                  <div className="md:col-span-3 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={handleCopyNote}
                      disabled={!noteBody.trim()}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-[10px] border border-white/15 bg-black/60 px-3 py-2 font-label text-[10px] font-semibold uppercase tracking-[0.14em] text-[#c6c6c6] transition-colors hover:border-white/35 hover:text-[#ffffff] disabled:opacity-40"
                    >
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </button>
                    <a
                      href={mailtoHref}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-[10px] bg-[#343755] hover:bg-accent px-3.5 py-2 font-label text-[10px] font-semibold uppercase tracking-[0.14em] text-[#ffffff] transition-colors"
                    >
                      <Send className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Open Mail</span>
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 3-Column Editorial Studio Info Band */}
        <div className="grid gap-6 border-t border-white/10 pt-7 md:grid-cols-3">
          {/* Column 1: Live Status & Local Time */}
          <div className="space-y-3">
            <p className="font-label text-[10px] font-semibold uppercase tracking-[0.22em] text-[#808080]">
              01 · Status &amp; Time
            </p>
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </span>
              <span className="font-label text-xs font-semibold uppercase tracking-[0.14em] text-[#ffffff]">
                Open to SDE &amp; Full-Stack Roles
              </span>
            </div>
            <div className="flex items-center gap-2 font-label text-xs uppercase tracking-[0.14em] text-[#c6c6c6]">
              <Clock className="h-3.5 w-3.5 text-accent-soft shrink-0" aria-hidden="true" />
              <span>IST · {istTime} · Odisha, IN</span>
            </div>
            <p className="font-serif text-[13px] leading-relaxed text-[#9a9a9a]">
              B.Tech CSE (4th Year) · ITER, SOA University · CGPA 7.91
            </p>
          </div>

          {/* Column 2: Quick Section Navigation */}
          <div className="space-y-3">
            <p className="font-label text-[10px] font-semibold uppercase tracking-[0.22em] text-[#808080]">
              02 · Navigate
            </p>
            <nav aria-label="Footer section links" className="grid grid-cols-2 gap-x-4 gap-y-2">
              {[
                { label: 'About Me', target: '#about' },
                { label: 'Selected Works', target: '#projects' },
                { label: 'Practice & Stack', target: '#practice' },
                ...(isBirthdayMode
                  ? [{ label: 'Lookbook', target: '#lookbook' }]
                  : []),
              ].map((item) => (
                <button
                  key={item.target}
                  type="button"
                  onClick={() => jumpToSection(item.target)}
                  className="inline-flex items-center gap-1.5 text-left font-label text-xs uppercase tracking-[0.14em] text-[#c6c6c6] hover:text-[#ffffff] transition-colors"
                >
                  <span className="h-1 w-1 rounded-full bg-accent/70" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => jumpToSection(0)}
                className="inline-flex items-center gap-1.5 text-left font-label text-xs uppercase tracking-[0.14em] text-accent-soft hover:text-[#ffffff] transition-colors"
              >
                <ArrowUp className="h-3 w-3" aria-hidden="true" />
                <span>Back to Top</span>
              </button>
            </nav>
          </div>

          {/* Column 3: Core Stack & Focus */}
          <div className="space-y-3">
            <p className="font-label text-[10px] font-semibold uppercase tracking-[0.22em] text-[#808080]">
              03 · Core Stack
            </p>
            <div className="flex flex-wrap gap-1.5">
              {FOOTER_STACK.map((tech) => (
                <span
                  key={tech}
                  className="rounded-[500px] border border-white/12 bg-white/[0.04] px-2.5 py-1 font-label text-[10px] uppercase tracking-[0.12em] text-[#d4d4d4]"
                >
                  {tech}
                </span>
              ))}
            </div>
            <p className="font-serif text-[13px] leading-relaxed text-[#9a9a9a]">
              Full-stack web apps, RESTful APIs, SQL/NoSQL systems &amp; AWS basics.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-[#4d4d4d] pt-5 text-xs text-[#c6c6c6]">
          <p className="font-label text-[12px] text-[#c6c6c6]">
            &copy; {currentYear} {PROFILE.name}. All rights reserved.
          </p>

          <button
            type="button"
            onClick={handleTogglePreview}
            onMouseEnter={() => {
              if (!isBirthdayMode) {
                void import('./BirthdayExperience');
              }
            }}
            onFocus={() => {
              if (!isBirthdayMode) {
                void import('./BirthdayExperience');
              }
            }}
            aria-pressed={isBirthdayMode}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[5px] border-2 border-white/60 px-[6px] py-[2px] font-label text-[11px] font-normal uppercase tracking-[0.12em] text-[#ffffff] hover:border-white hover:bg-white/10 transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-accent"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#c6c6c6]" aria-hidden="true" />
            <span>
              {isBirthdayMode ? 'Exit Birthday Preview' : '01/07 Preview'}
            </span>
          </button>
        </div>
      </div>

      {/* Full uncropped studio-style watermark anchored to the bottom edge */}
      <div
        aria-hidden="true"
        className={
          isBirthdayMode
            ? 'relative select-none overflow-hidden py-10 md:py-16 text-center'
            : 'pointer-events-none select-none overflow-hidden pt-4 pb-1 text-center'
        }
      >
        <p className="font-display text-[clamp(48px,12.5vw,186px)] font-black uppercase leading-[0.95] tracking-[-0.03em] text-white/[0.045] whitespace-nowrap">
          {PROFILE.name}
        </p>
        {isBirthdayMode && !prefersReducedMotion && (
          <>
            <div className="absolute inset-0 z-20">
              <ImageTrail
                items={GALLERY_ITEMS.slice(0, 12).map((item) => item.imageUrl)}
                size={175}
                aspectRatio={0.85}
                radius={14}
                threshold={65}
                lifetime={0.55}
                appearScale={0}
                zoom={2.4}
                flash={0.6}
                rotation={8}
              />
            </div>
            <span className="pointer-events-none relative z-10 mt-2 inline-block font-label text-[10px] uppercase tracking-[0.22em] text-white/30">
              Move cursor across name · 01/07 Trail
            </span>
          </>
        )}
      </div>

      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2.5 rounded-[500px] border border-[#4d4d4d] bg-black/80 px-5 py-3 font-label text-xs uppercase tracking-[0.16em] text-[#ffffff]"
        >
          <Check className="h-4 w-4 text-[#ffffff]" aria-hidden="true" />
          <span>{toast.message}</span>
        </div>
      ) : null}
    </footer>
  );
}
