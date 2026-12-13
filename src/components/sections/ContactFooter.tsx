import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, Mail, Sparkles } from 'lucide-react';
import { useMode } from '../../context/ModeContext';
import { PROFILE } from '../../data/profile';
import { DecryptedText } from '../react-bits/DecryptedText';
import { Magnet } from '../react-bits/Magnet';
import { ShinyText } from '../react-bits/ShinyText';
import { SpotlightCard } from '../react-bits/SpotlightCard';
import { TiltedCard } from '../react-bits/TiltedCard';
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
    showToast(
      nextMode === 'birthday'
        ? '01/07 Birthday Preview active'
        : 'Regular Mode active',
      'preview',
    );
  }, [isBirthdayMode, setPreviewMode, showToast]);

  const isEmailCopied = toast?.kind === 'email';
  const currentYear = new Date().getFullYear();

  return (
    <footer
      id="contact"
      aria-label="Contact and Footer"
      style={{ contain: 'layout style' }}
      className="relative overflow-hidden border-t border-[#4d4d4d] bg-black px-5 md:px-10 lg:px-14 pt-14 pb-10 md:pt-20 md:pb-12"
    >
      {/* Subtle GPU-only radial editorial aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[min(920px,95vw)] -translate-x-1/2 rounded-full opacity-25"
        style={{
          background:
            'radial-gradient(ellipse at center, color-mix(in srgb, var(--accent-primary) 26%, #343755 74%) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1440px] space-y-12">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-accent"
              />
              <p className="font-label text-xs uppercase tracking-[0.26em] text-[#c6c6c6]">
                <ShinyText text="Connect & Collaborate" />
              </p>
            </div>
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
              <span className="inline-flex items-center gap-2 text-[#ffffff]">
                <DecryptedText
                  text={PROFILE.availability.trim()}
                  className="text-[#ffffff]"
                />
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center lg:items-end justify-end gap-3">
            <Magnet maxPull={8}>
              <button
                type="button"
                data-cursor="COPY EMAIL"
                onClick={handleCopyEmail}
                aria-label={`Copy booking email ${PROFILE.bookingEmail}`}
                className="group inline-flex min-h-[46px] w-full sm:w-auto items-center justify-between gap-4 rounded-[500px] bg-[#343755] hover:bg-accent text-[#ffffff] px-5 py-2.5 font-label text-[14px] font-bold transition-colors duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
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

            <Magnet maxPull={6}>
              <a
                href={`mailto:${PROFILE.bookingEmail}`}
                data-cursor="MAIL"
                aria-label={`Open mail client for ${PROFILE.bookingEmail}`}
                className="inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2.5 rounded-[500px] border border-[#4d4d4d] bg-black/75 px-5 py-2.5 font-label text-[12px] font-semibold uppercase tracking-[0.16em] text-[#e5e5e5] hover:border-accent/80 hover:text-[#ffffff] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <Mail className="h-4 w-4 text-accent-soft" aria-hidden="true" />
                <span>Send Email</span>
              </a>
            </Magnet>
          </div>
        </div>

        <div className="border-t border-[#4d4d4d] pt-10">
          <div className="mb-5 flex items-center justify-between">
            <p className="font-label text-xs uppercase tracking-[0.22em] text-[#c6c6c6]">
              Representation &amp; Socials
            </p>
            <span className="font-label text-[11px] uppercase tracking-[0.18em] text-[#808080]">
              {String(PROFILE.socials.length).padStart(2, '0')} CHANNELS
            </span>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {PROFILE.socials.map((social, idx) => (
              <li key={social.label}>
                <TiltedCard maxTilt={5} className="h-full rounded-[12px]">
                  <SpotlightCard className="h-full rounded-[12px] border border-[#4d4d4d] bg-black/75 transition-colors duration-200 hover:border-accent/65">
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor={social.label}
                      className="group flex min-h-[44px] h-full flex-col justify-between gap-6 px-[28px] py-7 no-underline text-[#c6c6c6] hover:text-[#ffffff] focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-label text-[11px] font-bold uppercase tracking-[0.2em] text-[#808080] group-hover:text-accent-soft transition-colors">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <ArrowUpRight
                          className="h-5 w-5 text-[#c6c6c6] group-hover:text-[#ffffff] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </div>
                      <div>
                        <span className="block font-display text-2xl md:text-[28px] font-bold uppercase tracking-[0.02em] text-[#ffffff] group-hover:text-accent transition-colors">
                          {social.label}
                        </span>
                        {social.handle ? (
                          <span className="block font-label text-[12px] text-[#c6c6c6] mt-1.5">
                            {social.handle}
                          </span>
                        ) : null}
                      </div>
                    </a>
                  </SpotlightCard>
                </TiltedCard>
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
          className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2.5 rounded-[500px] border border-[#4d4d4d] bg-black/80 px-5 py-3 font-label text-xs uppercase tracking-[0.16em] text-[#ffffff]"
        >
          <Check className="h-4 w-4 text-[#ffffff]" aria-hidden="true" />
          <span>{toast.message}</span>
        </div>
      ) : null}
    </footer>
  );
}
