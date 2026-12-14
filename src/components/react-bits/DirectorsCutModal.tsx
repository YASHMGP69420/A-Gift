import { useEffect } from 'react';
import { Film, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useMode } from '../../context/ModeContext';

export interface DirectorsCutModalProps {
  open: boolean;
  filmActive: boolean;
  onToggleFilm: () => void;
  onClose: () => void;
}

/**
 * Hidden "Director's Cut" easter egg revealed by triple-clicking the SM mark.
 * Pairs a behind-the-scenes note with an optional 35mm monochrome/sepia film grade.
 */
export function DirectorsCutModal({
  open,
  filmActive,
  onToggleFilm,
  onClose,
}: DirectorsCutModalProps) {
  const { isBirthdayMode } = useMode();
  const prefersReducedMotion = Boolean(useReducedMotion());

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <>
      <AnimatePresence>
        {filmActive && (
          <motion.div
            key="reel-stamp"
            aria-hidden="true"
            initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.25 }}
            className="pointer-events-none fixed bottom-5 right-5 z-[60] flex items-center gap-2 rounded-[500px] border border-[#f5e6c8]/40 bg-black/75 px-3 py-1.5 font-label text-[10px] font-semibold uppercase tracking-[0.18em] text-[#f5e6c8] backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.5)]"
          >
            <span className="h-2 w-2 rounded-full bg-[#e11d48] animate-pulse" />
            <span>REEL · 35MM {isBirthdayMode ? '· 01/07' : '· ARCHIVE'}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            key="directors-cut-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="directors-cut-title"
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}
            onClick={onClose}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-2xl border border-white/15 bg-[#0e0c0b]/95 p-6 text-[#ffffff] shadow-[0_28px_80px_rgba(0,0,0,0.75)]"
            >
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Director's Cut"
                className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-[#c6c6c6] hover:border-white/35 hover:text-[#ffffff] transition-colors"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="inline-flex items-center gap-2 rounded-full border border-accent/50 bg-accent/15 px-3 py-1 font-label text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-soft">
                <Film className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Secret Reel · Triple-Click SM</span>
              </div>

              <h2
                id="directors-cut-title"
                className="mt-4 font-display text-2xl font-bold uppercase tracking-[-0.02em] text-[#ffffff]"
              >
                Director&apos;s Cut {isBirthdayMode ? '· 01/07' : ''}
              </h2>

              <p className="mt-3 font-serif text-[15px] leading-[1.75] text-[#c6c6c6]">
                {isBirthdayMode
                  ? 'Every frame in this 01/07 edition was built around your own light—engineered with deliberate typography, live dress palettes, and a few hidden moments meant to be discovered.'
                  : 'Behind the clean systems and interfaces is an editorial studio reel—built for Sipra Mohanty with live palette choreography and 35mm motion craft.'}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={onToggleFilm}
                  className="inline-flex items-center gap-2 rounded-[500px] border border-accent/60 bg-accent/20 px-4 py-2 font-label text-[11px] font-semibold uppercase tracking-[0.15em] text-[#ffffff] hover:bg-accent/35 transition-colors"
                >
                  <Sparkles className="h-3.5 w-3.5 text-accent-soft" aria-hidden="true" />
                  <span>{filmActive ? 'Disable 35mm Film' : 'Enable 35mm Film'}</span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center rounded-[500px] border border-white/15 px-4 py-2 font-label text-[11px] font-semibold uppercase tracking-[0.15em] text-[#c6c6c6] hover:border-white/35 hover:text-[#ffffff] transition-colors"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
