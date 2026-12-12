import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, Sparkles } from 'lucide-react';
import { useMode } from '../../context/ModeContext';
import { PROFILE } from '../../data/profile';
import { Magnet } from '../react-bits/Magnet';
import { SplitText } from '../react-bits/SplitText';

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
      className="relative border-t border-[rgba(250,248,245,0.14)] bg-surface/80 backdrop-blur-md px-4 md:px-8 pt-20 pb-10"
    >
      <div className="mx-auto max-w-7xl space-y-14">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8 space-y-5">
            <p className="text-xs uppercase tracking-[0.26em] text-accent-soft">
              Bookings &amp; Inquiries
            </p>
            <SplitText
              text="Let's Create"
              as="h2"
              className="font-display text-5xl sm:text-7xl lg:text-8xl tracking-tight text-ink leading-[0.95]"
            />
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm uppercase tracking-[0.16em] text-muted">
              <span>{PROFILE.role}</span>
              <span aria-hidden="true" className="text-accent-soft">
                /
              </span>
              <span>{PROFILE.city}</span>
              <span aria-hidden="true" className="text-accent-soft">
                /
              </span>
              <span className="text-ink/90">{PROFILE.availability.trim()}</span>
            </div>
          </div>

          <div className="lg:col-span-4 lg:flex lg:justify-end">
            <Magnet maxPull={8}>
              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label={`Copy booking email ${PROFILE.bookingEmail}`}
                className="group inline-flex min-h-[44px] w-full sm:w-auto items-center justify-between gap-4 rounded-full border border-[rgba(250,248,245,0.14)] bg-glass/75 backdrop-blur-md px-6 py-4 text-left transition-colors hover:border-accent-soft/60 focus-visible:outline-2 focus-visible:outline-accent-soft"
              >
                <span className="font-display text-lg sm:text-2xl tracking-tight text-ink group-hover:text-accent-soft transition-colors">
                  {PROFILE.bookingEmail}
                </span>
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[rgba(250,248,245,0.14)] bg-surface/60 text-accent-soft">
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

        <div className="border-t border-[rgba(250,248,245,0.14)] pt-10">
          <p className="mb-4 text-xs uppercase tracking-[0.22em] text-muted">
            Representation &amp; Socials
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {PROFILE.socials.map((social) => (
              <li key={social.label}>
                <Magnet maxPull={6} className="block">
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex min-h-[44px] items-center justify-between rounded-2xl border border-[rgba(250,248,245,0.14)] bg-glass/75 backdrop-blur-md px-5 py-4 transition-colors hover:border-accent-soft/60 focus-visible:outline-2 focus-visible:outline-accent-soft"
                  >
                    <div>
                      <span className="block text-sm font-medium uppercase tracking-[0.16em] text-ink group-hover:text-accent-soft transition-colors">
                        {social.label}
                      </span>
                      {social.handle ? (
                        <span className="block text-xs text-muted mt-0.5">
                          {social.handle}
                        </span>
                      ) : null}
                    </div>
                    <ArrowUpRight
                      className="h-4 w-4 text-accent-soft transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </a>
                </Magnet>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-[rgba(250,248,245,0.14)] pt-6 text-xs text-muted">
          <p>
            &copy; {currentYear} {PROFILE.name}. All rights reserved.
          </p>

          <button
            type="button"
            onClick={handleTogglePreview}
            aria-pressed={isBirthdayMode}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[rgba(250,248,245,0.14)] bg-glass/75 backdrop-blur-md px-4 py-2 text-xs uppercase tracking-[0.16em] text-ink transition-colors hover:border-accent-soft/60 hover:text-accent-soft focus-visible:outline-2 focus-visible:outline-accent-soft"
          >
            <Sparkles className="h-3.5 w-3.5 text-accent-soft" aria-hidden="true" />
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
          className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2.5 rounded-full border border-[rgba(250,248,245,0.14)] bg-glass/75 backdrop-blur-md px-5 py-3 text-xs uppercase tracking-[0.16em] text-ink shadow-xl"
        >
          <Check className="h-4 w-4 text-accent-soft" aria-hidden="true" />
          <span>{toast.message}</span>
        </div>
      ) : null}
    </footer>
  );
}
