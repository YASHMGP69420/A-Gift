import { useEffect, useRef, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { useMotion } from '../../context/MotionContext';
import { useTheme } from '../../context/ThemeContext';
import type { ProjectItem } from '../../data/types';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

const DRAWER_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export interface ProjectDrawerProps {
  project: ProjectItem | null;
  onClose: () => void;
  returnFocusRef?: RefObject<HTMLElement | null>;
}

export function ProjectDrawer({
  project,
  onClose,
  returnFocusRef,
}: ProjectDrawerProps) {
  const { stopScroll, startScroll } = useMotion();
  const { prefersReducedMotion } = useTheme();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const wasOpenRef = useRef(false);

  // Lock Lenis smooth scroll while drawer is open; always restore on close or unmount (T-03-03)
  useEffect(() => {
    if (!project) {
      return;
    }

    stopScroll();
    return () => {
      startScroll();
    };
  }, [project, stopScroll, startScroll]);

  // Move focus into drawer on open, and restore focus to trigger element on close
  useEffect(() => {
    if (project) {
      wasOpenRef.current = true;
      if (closeButtonRef.current) {
        closeButtonRef.current.focus();
      } else {
        dialogRef.current?.focus();
      }
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      returnFocusRef?.current?.focus();
    }
  }, [project, returnFocusRef]);

  // Keyboard handling: Escape to close, Tab/Shift+Tab focus trap
  useEffect(() => {
    if (!project) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab' || !dialogRef.current) {
        return;
      }

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((el) => el.offsetParent !== null || el === closeButtonRef.current);

      if (focusable.length === 0) {
        event.preventDefault();
        dialogRef.current.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (event.shiftKey) {
        if (active === first || !dialogRef.current.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !dialogRef.current.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  if (typeof document === 'undefined') {
    return null;
  }

  const transitionDuration = prefersReducedMotion ? 0 : 0.35;

  return createPortal(
    <AnimatePresence>
      {project ? (
        <div className="fixed inset-0 z-40 flex justify-end">
          <motion.div
            key="project-drawer-backdrop"
            data-testid="project-drawer-backdrop"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: transitionDuration, ease: DRAWER_EASE }}
            onClick={onClose}
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
          />

          <motion.div
            key={`project-drawer-${project.id}`}
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-drawer-title"
            tabIndex={-1}
            initial={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
            animate={prefersReducedMotion ? { opacity: 1 } : { x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
            transition={{ duration: transitionDuration, ease: DRAWER_EASE }}
            className="relative z-10 flex h-full w-full flex-col border-l border-[rgba(250,248,245,0.14)] bg-glass/90 text-ink shadow-2xl backdrop-blur-xl focus:outline-none md:w-[65vw] md:max-w-4xl"
          >
            <header className="flex items-center justify-between gap-4 border-b border-[rgba(250,248,245,0.14)] px-6 py-5 md:px-10">
              <div className="flex items-center gap-3 font-label text-xs font-semibold uppercase tracking-[0.18em] text-accent-soft">
                <span>{project.index}</span>
                <span aria-hidden="true">/</span>
                <span>{project.category}</span>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close case study"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[rgba(250,248,245,0.18)] text-ink transition-colors hover:border-accent-soft hover:text-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </header>

            <div
              data-lenis-prevent=""
              className="flex-1 space-y-8 overflow-y-auto overscroll-contain px-6 py-8 md:px-10 md:py-10"
            >
              <div>
                <h2
                  id="project-drawer-title"
                  className="font-display text-3xl font-normal tracking-tight text-ink md:text-5xl"
                >
                  {project.title}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-ink/85 md:text-lg">
                  {project.summary}
                </p>
              </div>

              <dl className="grid grid-cols-1 gap-6 border-y border-[rgba(250,248,245,0.14)] py-6 sm:grid-cols-3">
                <div>
                  <dt className="font-label text-[11px] font-semibold uppercase tracking-[0.18em] text-accent-soft">
                    Client
                  </dt>
                  <dd className="mt-1.5 text-sm text-ink">{project.client}</dd>
                </div>
                <div>
                  <dt className="font-label text-[11px] font-semibold uppercase tracking-[0.18em] text-accent-soft">
                    Role
                  </dt>
                  <dd className="mt-1.5 text-sm text-ink">{project.role}</dd>
                </div>
                <div>
                  <dt className="font-label text-[11px] font-semibold uppercase tracking-[0.18em] text-accent-soft">
                    Year
                  </dt>
                  <dd className="mt-1.5 text-sm text-ink">{project.year}</dd>
                </div>
              </dl>

              <div>
                <h3 className="font-label text-xs font-semibold uppercase tracking-[0.18em] text-accent-soft">
                  Deliverables
                </h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {project.deliverables.map((item) => (
                    <li
                      key={item}
                      className="rounded-full border border-[rgba(250,248,245,0.16)] bg-surface/40 px-3.5 py-1.5 text-xs tracking-wide text-ink/90"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-label text-xs font-semibold uppercase tracking-[0.18em] text-accent-soft">
                  Highlights
                </h3>
                <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-ink/85">
                  {project.highlights.map((highlight) => (
                    <li key={highlight} className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-soft"
                      />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-6 pt-2">
                <h3 className="font-label text-xs font-semibold uppercase tracking-[0.18em] text-accent-soft">
                  Editorial Plates
                </h3>
                <div className="grid grid-cols-1 gap-6">
                  {project.galleryImages.map((plate) => (
                    <figure
                      key={plate.url}
                      className="overflow-hidden rounded-lg border border-[rgba(250,248,245,0.14)] bg-surface/40"
                    >
                      <img
                        src={plate.url}
                        alt={plate.alt}
                        loading="lazy"
                        className="h-auto w-full object-cover"
                      />
                      {plate.caption ? (
                        <figcaption className="border-t border-[rgba(250,248,245,0.12)] px-4 py-3 text-xs text-ink/75">
                          {plate.caption}
                        </figcaption>
                      ) : null}
                    </figure>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
