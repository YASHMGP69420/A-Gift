import {
  useCallback,
  useEffect,
  useRef,
  type MouseEvent,
  type PointerEvent,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useMotion } from '../../context/MotionContext';
import { useTheme } from '../../context/ThemeContext';
import type { GalleryItem } from '../../data/types';

export interface LookbookLightboxProps {
  items: readonly GalleryItem[];
  activeIndex: number | null;
  onClose: () => void;
  onSelectIndex: (index: number) => void;
  returnFocusRef?: RefObject<HTMLElement | null>;
}

const SWIPE_THRESHOLD_PX = 48;

export function LookbookLightbox({
  items,
  activeIndex,
  onClose,
  onSelectIndex,
  returnFocusRef,
}: LookbookLightboxProps) {
  const { stopScroll, startScroll } = useMotion();
  const { prefersReducedMotion } = useTheme();

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const swipeStartXRef = useRef<number | null>(null);
  const wasOpenRef = useRef(false);

  const isOpen =
    activeIndex !== null && activeIndex >= 0 && activeIndex < items.length;
  const activeItem = isOpen ? items[activeIndex] : null;

  const goPrev = useCallback(() => {
    if (!isOpen || items.length === 0 || activeIndex === null) {
      return;
    }
    onSelectIndex((activeIndex - 1 + items.length) % items.length);
  }, [activeIndex, isOpen, items.length, onSelectIndex]);

  const goNext = useCallback(() => {
    if (!isOpen || items.length === 0 || activeIndex === null) {
      return;
    }
    onSelectIndex((activeIndex + 1) % items.length);
  }, [activeIndex, isOpen, items.length, onSelectIndex]);

  // Lock Lenis smooth scroll while open; always restore in cleanup (T-03-04)
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    stopScroll();
    return () => {
      startScroll();
    };
  }, [isOpen, stopScroll, startScroll]);

  // Initial focus on open, and focus restoration on close
  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      wasOpenRef.current = true;
      const frame = window.requestAnimationFrame(() => {
        closeButtonRef.current?.focus();
      });
      return () => {
        window.cancelAnimationFrame(frame);
      };
    }

    if (!isOpen && wasOpenRef.current) {
      wasOpenRef.current = false;
      returnFocusRef?.current?.focus();
    }
  }, [isOpen, returnFocusRef]);

  // Keyboard navigation (Escape, ArrowLeft, ArrowRight, Tab focus trap)
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goPrev();
        return;
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        goNext();
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );

        if (focusable.length === 0) {
          event.preventDefault();
          return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const activeElement = document.activeElement as HTMLElement | null;

        if (event.shiftKey) {
          if (!activeElement || activeElement === first || !dialogRef.current.contains(activeElement)) {
            event.preventDefault();
            last.focus();
          }
        } else if (!activeElement || activeElement === last || !dialogRef.current.contains(activeElement)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, goPrev, goNext]);

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  const handleStagePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    swipeStartXRef.current = event.clientX;
  };

  const handleStagePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (swipeStartXRef.current === null) {
      return;
    }
    const deltaX = event.clientX - swipeStartXRef.current;
    swipeStartXRef.current = null;

    if (deltaX <= -SWIPE_THRESHOLD_PX) {
      goNext();
    } else if (deltaX >= SWIPE_THRESHOLD_PX) {
      goPrev();
    }
  };

  const handleStagePointerCancel = () => {
    swipeStartXRef.current = null;
  };

  if (typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {isOpen && activeItem ? (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={`${activeItem.title} — Lookbook Lightbox`}
          data-lenis-prevent
          onClick={handleBackdropClick}
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/88 backdrop-blur-md p-4 md:p-8"
        >
          <div className="relative flex w-full max-w-5xl flex-col gap-4 md:gap-6">
            {/* Top bar: index + lookTitle + close button */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs tracking-[0.2em] uppercase text-[var(--accent-primary)]">
                  {activeItem.index} / {String(items.length).padStart(2, '0')}
                </span>
                <span className="h-3 w-px bg-[rgba(250,248,245,0.2)]" aria-hidden="true" />
                <span className="font-label text-xs uppercase tracking-[0.16em] text-ink/80">
                  {activeItem.lookTitle}
                </span>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close lightbox"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[rgba(250,248,245,0.18)] bg-[var(--surface-glass)] text-ink transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Image stage with prev/next buttons & touch swipe */}
            <div
              onPointerDown={handleStagePointerDown}
              onPointerUp={handleStagePointerUp}
              onPointerCancel={handleStagePointerCancel}
              className="relative flex items-center justify-center overflow-hidden rounded-sm border border-[rgba(250,248,245,0.14)] bg-black/40 touch-pan-y select-none"
            >
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous lookbook frame"
                className="absolute left-3 z-10 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[rgba(250,248,245,0.18)] bg-black/55 backdrop-blur-md text-ink transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>

              <motion.div
                key={activeItem.id}
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="flex max-h-[68vh] w-full items-center justify-center p-3 md:p-6"
              >
                <img
                  src={activeItem.imageUrl}
                  alt={activeItem.imageAlt}
                  draggable={false}
                  className="max-h-[62vh] w-auto max-w-full object-contain"
                />
              </motion.div>

              <button
                type="button"
                onClick={goNext}
                aria-label="Next lookbook frame"
                className="absolute right-3 z-10 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[rgba(250,248,245,0.18)] bg-black/55 backdrop-blur-md text-ink transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Metadata footer: title, shootDate, caption */}
            <div className="flex flex-col gap-1 border-t border-[rgba(250,248,245,0.12)] pt-3 md:flex-row md:items-baseline md:justify-between">
              <div>
                <h3 className="font-display text-2xl font-normal text-ink">
                  {activeItem.title}
                </h3>
                <p className="mt-1 font-sans text-sm text-ink/75">
                  {activeItem.caption}
                </p>
              </div>
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--accent-primary)] shrink-0">
                {activeItem.shootDate}
              </span>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
