import { useEffect, useRef, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ExternalLink, X } from 'lucide-react';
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
            className="fixed inset-0 bg-black/80 backdrop-blur-[4px]"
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
            className="relative z-10 flex h-[100dvh] w-full flex-col border-l border-[#4d4d4d] bg-black/90 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] text-[#ffffff] backdrop-blur-xl focus:outline-none md:w-[65vw] md:max-w-4xl"
          >
            <header className="flex items-center justify-between gap-4 border-b border-[#4d4d4d] px-4 py-4 sm:px-6 md:px-10 md:py-5">
              <div className="flex items-center gap-3 font-label text-[11px] font-normal uppercase tracking-[0.18em] text-[#c6c6c6]">
                <span>{project.index}</span>
                <span aria-hidden="true">/</span>
                <span>{project.category}</span>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close case study"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[5px] border-2 border-white/60 text-[#ffffff] transition-colors hover:border-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </header>

            <div
              data-lenis-prevent=""
              className="min-h-0 flex-1 space-y-8 overflow-y-auto overscroll-contain px-4 py-6 sm:px-6 md:px-10 md:py-10"
            >
              <div>
                <h2
                  id="project-drawer-title"
                  className="font-display text-3xl md:text-5xl font-bold uppercase tracking-[-0.02em] text-[#ffffff]"
                >
                  {project.title}
                </h2>
                <p className="mt-4 font-serif text-[16px] leading-[1.88] text-[#c6c6c6]">
                  {project.summary}
                </p>
              </div>

              <dl className="grid grid-cols-1 gap-6 border-y border-[#4d4d4d] py-6 sm:grid-cols-3">
                <div>
                  <dt className="font-label text-[11px] font-normal uppercase tracking-[0.18em] text-[#999999]">
                    Client
                  </dt>
                  <dd className="mt-1.5 font-serif text-[16px] text-[#ffffff]">{project.client}</dd>
                </div>
                <div>
                  <dt className="font-label text-[11px] font-normal uppercase tracking-[0.18em] text-[#999999]">
                    Role
                  </dt>
                  <dd className="mt-1.5 font-serif text-[16px] text-[#ffffff]">{project.role}</dd>
                </div>
                <div>
                  <dt className="font-label text-[11px] font-normal uppercase tracking-[0.18em] text-[#999999]">
                    Year
                  </dt>
                  <dd className="mt-1.5 font-serif text-[16px] text-[#ffffff]">{project.year}</dd>
                </div>
              </dl>

              <div>
                <h3 className="font-label text-[11px] font-normal uppercase tracking-[0.18em] text-[#999999]">
                  Deliverables
                </h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {project.deliverables.map((item) => (
                    <li
                      key={item}
                      className="rounded-[500px] border border-[#4d4d4d] bg-[#343755]/60 px-[18px] py-[4px] font-label text-[12px] font-normal uppercase tracking-[0.1em] text-[#ffffff]"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-label text-[11px] font-normal uppercase tracking-[0.18em] text-[#999999]">
                  Highlights
                </h3>
                <ul className="mt-3 space-y-2.5 font-serif text-[16px] leading-[1.88] text-[#c6c6c6]">
                  {project.highlights.map((highlight) => (
                    <li key={highlight} className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-[#c6c6c6]"
                      />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {(project.repoUrl || project.liveUrl) && (
                <div className="flex flex-wrap gap-3 pt-1">
                  {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-[500px] border border-[#4d4d4d] bg-black/70 px-5 py-2 font-label text-[11px] font-semibold uppercase tracking-[0.16em] text-[#ffffff] transition-colors hover:border-accent"
                    >
                      <span>GitHub Repo</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-[500px] bg-[#343755] px-5 py-2 font-label text-[11px] font-semibold uppercase tracking-[0.16em] text-[#ffffff] transition-colors hover:bg-accent"
                    >
                      <span>Live Demo</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              )}

              <div className="space-y-6 pt-2">
                <h3 className="font-label text-[11px] font-normal uppercase tracking-[0.18em] text-[#999999]">
                  System Previews
                </h3>
                <div className="grid grid-cols-1 gap-6">
                  {project.galleryImages.map((plate) => (
                    <figure
                      key={plate.url}
                      className="overflow-hidden rounded-[12px] border border-[#4d4d4d] bg-black/50"
                    >
                      <img
                        src={plate.url}
                        alt={plate.alt}
                        loading="lazy"
                        className="h-auto w-full object-cover"
                      />
                      {plate.caption ? (
                        <figcaption className="border-t border-[#4d4d4d] px-4 py-3 font-serif text-[14px] leading-[1.7] text-[#c6c6c6] sm:px-6">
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
