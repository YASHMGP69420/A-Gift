import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, Sparkles } from 'lucide-react';
import { useMode } from '../../context/ModeContext';
import { useOptionalMotion } from '../../context/MotionContext';
import { PROFILE } from '../../data/profile';
import { Magnet } from '../react-bits/Magnet';
import { ShinyText } from '../react-bits/ShinyText';
import { SpotlightCard } from '../react-bits/SpotlightCard';
import { VariableProximity } from '../react-bits/VariableProximity';

interface ToastState {
  message: string;
  kind: 'email' | 'preview';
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

export function ContactFooter() {
  const { isBirthdayMode, setPreviewMode } = useMode();
  const motionCtx = useOptionalMotion();
  const lenis = motionCtx?.lenis ?? null;
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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
    if (nextMode === 'birthday' && typeof window !== 'undefined') {
      if (lenis) {
        lenis.scrollTo(0);
      } else if (typeof window.scrollTo === 'function') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
    showToast(
      nextMode === 'birthday'
        ? '01/07 Birthday Preview active'
        : 'Regular Mode active',
      'preview',
    );
  }, [isBirthdayMode, lenis, setPreviewMode, showToast]);

  const isEmailCopied = toast?.kind === 'email';
  const currentYear = new Date().getFullYear();

  return (
    <footer
      id="contact"
      aria-label="Contact and Footer"
      className="relative border-t border-[#4d4d4d] bg-black px-5 md:px-10 lg:px-14 pt-12 pb-10 md:pt-16 md:pb-10"
    >
      <div className="mx-auto max-w-[1440px] space-y-10">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8 space-y-5">
            <p className="font-label text-xs uppercase tracking-[0.26em] text-[#c6c6c6]">
              <ShinyText text="Bookings & Inquiries" />
            </p>
            <h2 className="font-display text-[clamp(56px,9vw,148px)] font-bold uppercase tracking-[-0.03em] text-[#ffffff] leading-[0.9]">
              <VariableProximity text="Let's Connect" />
            </h2>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-label text-xs uppercase tracking-[0.16em] text-[#c6c6c6]">
              <span>{PROFILE.role}</span>
              <span aria-hidden="true" className="text-[#808080]">
                /
              </span>
              <span>{PROFILE.city}</span>
              <span aria-hidden="true" className="text-[#808080]">
                /
              </span>
              <span className="text-[#ffffff]">{PROFILE.availability.trim()}</span>
            </div>
          </div>

          <div className="lg:col-span-4 lg:flex lg:justify-end">
            <Magnet maxPull={8}>
              <button
                type="button"
                data-cursor="COPY EMAIL"
                onClick={handleCopyEmail}
                aria-label={`Copy booking email ${PROFILE.bookingEmail}`}
                className="group inline-flex min-h-[44px] w-full sm:w-auto items-center justify-between gap-4 rounded-[500px] bg-[#343755] hover:bg-accent text-[#ffffff] px-[18px] py-[10px] font-label text-[14px] font-bold transition-colors duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <span className="font-label text-[14px] font-bold tracking-normal text-[#ffffff]">
                  {PROFILE.bookingEmail}
                </span>
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#ffffff]">
                  {isEmailCopied ? (
                    <Check className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Copy className="h-4 w-4" aria-hidden="true" />
                  )}
                </span>
              </button>
            </Magnet>
          </div>
        </div>

        <div className="border-t border-[#4d4d4d] pt-10">
          <p className="mb-4 font-label text-xs uppercase tracking-[0.22em] text-[#c6c6c6]">
            Representation &amp; Socials
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {PROFILE.socials.map((social) => (
              <li key={social.label}>
                <Magnet maxPull={6} className="block">
                  <SpotlightCard className="rounded-[12px] border border-[#4d4d4d] bg-black/50 backdrop-blur-[4px]">
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor={social.label}
                      className="group flex min-h-[44px] items-center justify-between px-[28px] py-7 no-underline text-[#c6c6c6] hover:text-[#ffffff] transition-transform duration-300 ease-out hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      <div>
                        <span className="block font-display text-2xl font-bold uppercase tracking-[0.02em] text-[#ffffff] group-hover:text-accent transition-colors">
                          {social.label}
                        </span>
                        {social.handle ? (
                          <span className="block font-label text-[12px] text-[#c6c6c6] mt-1">
                            {social.handle}
                          </span>
                        ) : null}
                      </div>
                      <ArrowUpRight
                        className="h-5 w-5 text-[#c6c6c6] group-hover:text-[#ffffff] transition-transform duration-300 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </a>
                  </SpotlightCard>
                </Magnet>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-[#4d4d4d] pt-6 text-xs text-[#c6c6c6]">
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

      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2.5 rounded-[500px] border border-[#4d4d4d] bg-black/80 backdrop-blur-[4px] px-5 py-3 font-label text-xs uppercase tracking-[0.16em] text-[#ffffff]"
        >
          <Check className="h-4 w-4 text-[#ffffff]" aria-hidden="true" />
          <span>{toast.message}</span>
        </div>
      ) : null}
    </footer>
  );
}
