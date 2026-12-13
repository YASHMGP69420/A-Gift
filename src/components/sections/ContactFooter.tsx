import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import {
  ArrowUp,
  ArrowUpRight,
  Check,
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
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from 'motion/react';
import { useMode } from '../../context/ModeContext';
import { useOptionalMotion } from '../../context/MotionContext';
import { PROFILE } from '../../data/profile';
import { DecryptedText } from '../react-bits/DecryptedText';
import GlassSurface from '../react-bits/GlassSurface';
import { Magnet } from '../react-bits/Magnet';
import { ShinyText } from '../react-bits/ShinyText';
import { VariableProximity } from '../react-bits/VariableProximity';

interface ToastState {
  message: string;
  kind: 'email' | 'preview';
}

const FLOAT_PRESETS = [
  { x: [-3, 4, -2], y: [-5, 4, -4], rotate: [-1.4, 1.2, -0.8], duration: 4.8 },
  { x: [4, -3, 3], y: [4, -6, 3], rotate: [1.2, -1.5, 0.9], duration: 5.7 },
  { x: [-4, 3, -3], y: [-3, 5, -5], rotate: [-0.9, 1.6, -1.1], duration: 5.2 },
] as const;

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

interface FloatingSocialPillProps {
  social: (typeof PROFILE.socials)[number];
  idx: number;
  smoothVelocity: MotionValue<number>;
  prefersReducedMotion: boolean;
  constraintsRef: RefObject<HTMLElement | null>;
}

function FloatingSocialPill({
  social,
  idx,
  smoothVelocity,
  prefersReducedMotion,
  constraintsRef,
}: FloatingSocialPillProps) {
  const isDraggingRef = useRef(false);
  const floatPreset = FLOAT_PRESETS[idx % FLOAT_PRESETS.length]!;
  const dir = idx % 2 === 0 ? 1 : -1;
  const depthFactor = (idx + 1) * 0.45;

  const scrollYOffset = useTransform(
    smoothVelocity,
    [-1800, 0, 1800],
    [-16 * depthFactor, 0, 16 * depthFactor],
  );
  const scrollXOffset = useTransform(
    smoothVelocity,
    [-1800, 0, 1800],
    [-9 * dir, 0, 9 * dir],
  );
  const scrollTilt = useTransform(
    smoothVelocity,
    [-1800, 0, 1800],
    [-7 * dir, 0, 7 * dir],
  );

  return (
    <motion.li
      style={
        prefersReducedMotion
          ? undefined
          : {
              x: scrollXOffset,
              y: scrollYOffset,
              rotate: scrollTilt,
            }
      }
      animate={
        prefersReducedMotion
          ? undefined
          : {
              x: [...floatPreset.x],
              y: [...floatPreset.y],
              rotate: [...floatPreset.rotate],
            }
      }
      transition={
        prefersReducedMotion
          ? undefined
          : {
              duration: floatPreset.duration,
              repeat: Infinity,
              repeatType: 'mirror',
              ease: 'easeInOut',
            }
      }
    >
      <motion.div
        drag={!prefersReducedMotion}
        dragConstraints={constraintsRef}
        dragMomentum
        dragElastic={0.25}
        dragTransition={{
          bounceStiffness: 260,
          bounceDamping: 18,
          power: 0.45,
          timeConstant: 240,
        }}
        whileHover={
          prefersReducedMotion
            ? undefined
            : { scale: 1.07, y: -4, transition: { duration: 0.2 } }
        }
        whileDrag={
          prefersReducedMotion
            ? undefined
            : { scale: 1.1, zIndex: 30 }
        }
        whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
        onDragStart={() => {
          isDraggingRef.current = true;
        }}
        onDragEnd={() => {
          window.setTimeout(() => {
            isDraggingRef.current = false;
          }, 80);
        }}
        className={
          prefersReducedMotion
            ? ''
            : 'relative cursor-grab active:cursor-grabbing touch-none'
        }
      >
        <Magnet maxPull={10}>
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
              onClick={(e) => {
                if (isDraggingRef.current) {
                  e.preventDefault();
                }
              }}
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
        </Magnet>
      </motion.div>
    </motion.li>
  );
}

export function ContactFooter() {
  const { isBirthdayMode, setPreviewMode } = useMode();
  const lenis = useOptionalMotion()?.lenis ?? null;
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 32,
    stiffness: 220,
    mass: 0.6,
  });
  const [toast, setToast] = useState<ToastState | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);
  const [noteSender, setNoteSender] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const footerRef = useRef<HTMLElement | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const jumpTo = useCallback(
    (target: string | number) => {
      if (lenis) {
        lenis.scrollTo(target, { duration: 1.0 });
        return;
      }
      if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior: 'smooth' });
      } else {
        document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [lenis],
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

  const footerNavLinks = [
    ...(isBirthdayMode ? [{ label: 'Lookbook', target: '#lookbook' }] : []),
    { label: 'About', target: '#about' },
    { label: 'Works', target: '#projects' },
    { label: 'Practice', target: '#practice' },
  ];

  return (
    <footer
      ref={footerRef}
      id="contact"
      aria-label="Contact and Footer"
      style={{ contain: 'layout style' }}
      className="relative overflow-hidden border-t border-[#4d4d4d] bg-black px-5 md:px-10 lg:px-14 pt-10 pb-8 md:pt-12 md:pb-10"
    >
      {/* Subtle GPU-only radial editorial aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-1/2 h-56 w-[min(920px,95vw)] -translate-x-1/2 rounded-full opacity-25"
        style={{
          background:
            'radial-gradient(ellipse at center, color-mix(in srgb, var(--accent-primary) 26%, #343755 74%) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1440px] space-y-7">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6 space-y-3">
            <div className="inline-flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-accent"
              />
              <p className="font-label text-xs uppercase tracking-[0.26em] text-[#c6c6c6]">
                <ShinyText text="Connect & Collaborate" />
              </p>
            </div>
            <h2 className="font-display text-[clamp(38px,5.5vw,76px)] font-bold uppercase tracking-[-0.03em] text-[#ffffff] leading-[0.9]">
              <VariableProximity text="Let's Connect" />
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
          </div>

          <div className="lg:col-span-6 flex flex-col items-stretch sm:items-start lg:items-end gap-3">
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center lg:justify-end gap-2.5 w-full">
              <Magnet maxPull={8}>
                <button
                  type="button"
                  data-cursor="COPY EMAIL"
                  onClick={handleCopyEmail}
                  aria-label={`Copy booking email ${PROFILE.bookingEmail}`}
                  className="group inline-flex min-h-[44px] w-full sm:w-auto items-center justify-between gap-3 rounded-[500px] bg-[#343755] hover:bg-accent text-[#ffffff] px-4 py-2 font-label text-[13px] font-bold transition-colors duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <span className="font-label text-[13px] font-bold tracking-normal text-[#ffffff]">
                    {PROFILE.bookingEmail}
                  </span>
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#ffffff]">
                    {isEmailCopied ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </span>
                </button>
              </Magnet>

              <Magnet maxPull={6}>
                <a
                  href={`mailto:${PROFILE.bookingEmail}`}
                  data-cursor="MAIL"
                  aria-label={`Open mail client for ${PROFILE.bookingEmail}`}
                  className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-[500px] border border-[#4d4d4d] bg-black/75 px-4 py-2 font-label text-[11px] font-semibold uppercase tracking-[0.16em] text-[#e5e5e5] hover:border-accent/80 hover:text-[#ffffff] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <Mail className="h-4 w-4 text-accent-soft" aria-hidden="true" />
                  <span>Send Email</span>
                </a>
              </Magnet>

              <Magnet maxPull={6}>
                <button
                  type="button"
                  onClick={() => setComposerOpen((prev) => !prev)}
                  aria-expanded={composerOpen}
                  className={`inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-[500px] border px-4 py-2 font-label text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    composerOpen
                      ? 'border-accent bg-accent/20 text-[#ffffff]'
                      : 'border-[#4d4d4d] bg-black/75 text-[#e5e5e5] hover:border-accent/80 hover:text-[#ffffff]'
                  }`}
                >
                  {composerOpen ? (
                    <X className="h-3.5 w-3.5 text-accent-soft" aria-hidden="true" />
                  ) : (
                    <MessageSquare className="h-3.5 w-3.5 text-accent-soft" aria-hidden="true" />
                  )}
                  <span>{composerOpen ? 'Close Note' : 'Write a Note'}</span>
                </button>
              </Magnet>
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
                  smoothVelocity={smoothVelocity}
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

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-t border-[#4d4d4d] pt-5 text-xs text-[#c6c6c6]">
          <p className="font-label text-[12px] text-[#c6c6c6]">
            &copy; {currentYear} {PROFILE.name}. All rights reserved.
          </p>

          <nav aria-label="Footer section links" className="flex flex-wrap items-center gap-2 sm:gap-4">
            {footerNavLinks.map((link) => (
              <button
                key={link.target}
                type="button"
                onClick={() => jumpTo(link.target)}
                className="font-label text-[11px] uppercase tracking-[0.16em] text-[#9a9a9a] transition-colors hover:text-[#ffffff]"
              >
                {link.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => jumpTo(0)}
              className="inline-flex items-center gap-1 font-label text-[11px] uppercase tracking-[0.16em] text-[#c6c6c6] transition-colors hover:text-accent-soft"
            >
              <span>Top</span>
              <ArrowUp className="h-3 w-3" aria-hidden="true" />
            </button>
          </nav>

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
        className="pointer-events-none select-none overflow-hidden pt-4 pb-1 text-center"
      >
        <p className="font-display text-[clamp(48px,12.5vw,186px)] font-black uppercase leading-[0.95] tracking-[-0.03em] text-white/[0.045] whitespace-nowrap">
          {PROFILE.name}
        </p>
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
