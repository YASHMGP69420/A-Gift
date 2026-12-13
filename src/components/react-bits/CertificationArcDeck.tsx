import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'motion/react';
import { Award, ChevronLeft, ChevronRight } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import type { CertificationItem } from '../../data/types';
import { DecryptedText } from './DecryptedText';
import { Magnet } from './Magnet';
import { SpotlightCard } from './SpotlightCard';
import { TiltedCard } from './TiltedCard';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export interface CertificationArcDeckProps {
  items: ReadonlyArray<CertificationItem>;
  className?: string;
}

const ARC_SPRING = {
  type: 'spring' as const,
  stiffness: 220,
  damping: 26,
  mass: 0.8,
};

const LAYOUT_SPRING = {
  type: 'spring' as const,
  stiffness: 260,
  damping: 28,
  mass: 0.85,
};

function getSignedOffset(index: number, activeIndex: number, total: number): number {
  let diff = index - activeIndex;
  const half = total / 2;
  if (diff > half) diff -= total;
  if (diff < -half) diff += total;
  return diff;
}

/**
 * Interactive 3D curved arc carousel for browsing Certifications & Training
 * with desktop ScrollTrigger pinning, pointer drag, side-card clicks,
 * keyboard arrows, and shared layoutId transitions from Grid view.
 */
export function CertificationArcDeck({
  items,
  className = '',
}: CertificationArcDeckProps) {
  const { prefersReducedMotion } = useTheme();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isCompactViewport, setIsCompactViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  );
  const stageWrapperRef = useRef<HTMLDivElement | null>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const dragStartXRef = useRef<number | null>(null);
  const dragDeltaXRef = useRef(0);
  const didDragRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onResize = () => setIsCompactViewport(window.innerWidth < 768);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const total = items.length;
  const maxIndex = Math.max(0, total - 1);

  // Desktop pinned scroll-scrubbing (like Lookbook)
  useEffect(() => {
    if (
      prefersReducedMotion ||
      isCompactViewport ||
      !stageWrapperRef.current ||
      total <= 1 ||
      typeof window === 'undefined'
    ) {
      return;
    }

    const wrapper = stageWrapperRef.current;

    const ctx = gsap.context(() => {
      scrollTriggerRef.current = ScrollTrigger.create({
        trigger: wrapper,
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        refreshPriority: 0,
        scrub: 0.65,
        start: 'top top',
        end: () => '+=' + Math.max(window.innerHeight * 1.8, total * 220),
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const progress = Math.max(0, Math.min(1, self.progress));
          const nextIdx = Math.min(maxIndex, Math.round(progress * maxIndex));
          setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
        },
      });
    }, stageWrapperRef);

    ScrollTrigger.sort();
    ScrollTrigger.refresh();

    return () => {
      scrollTriggerRef.current = null;
      ctx.revert();
      ScrollTrigger.refresh();
    };
  }, [isCompactViewport, maxIndex, prefersReducedMotion, total]);

  const goToIndex = useCallback(
    (targetIdx: number) => {
      if (total === 0) return;
      const wrapped = ((targetIdx % total) + total) % total;
      setActiveIndex(wrapped);

      const st = scrollTriggerRef.current;
      if (st && st.end > st.start && maxIndex > 0) {
        const targetY = st.start + (st.end - st.start) * (wrapped / maxIndex);
        window.scrollTo({
          top: targetY,
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      }
    },
    [maxIndex, prefersReducedMotion, total],
  );

  const stepBy = useCallback(
    (delta: number) => {
      goToIndex(activeIndex + delta);
    },
    [activeIndex, goToIndex],
  );

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    dragStartXRef.current = event.clientX;
    dragDeltaXRef.current = 0;
    didDragRef.current = false;
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (dragStartXRef.current === null) return;
    dragDeltaXRef.current = event.clientX - dragStartXRef.current;
    if (Math.abs(dragDeltaXRef.current) > 8) {
      didDragRef.current = true;
    }
  };

  const handlePointerEnd = () => {
    if (dragStartXRef.current === null) return;
    const delta = dragDeltaXRef.current;
    dragStartXRef.current = null;
    dragDeltaXRef.current = 0;
    if (Math.abs(delta) > 42) {
      stepBy(delta < 0 ? 1 : -1);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      stepBy(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      stepBy(-1);
    }
  };

  if (total === 0) {
    return null;
  }

  const formattedCurrent = String(activeIndex + 1).padStart(2, '0');
  const formattedTotal = String(total).padStart(2, '0');
  const arcRadiusX = isCompactViewport ? 220 : 420;

  if (prefersReducedMotion) {
    return (
      <div
        data-testid="cert-arc-reduced-strip"
        className={`flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 ${className}`.trim()}
      >
        {items.map((cert) => (
          <motion.article
            key={cert.id}
            layoutId={`cert-card-${cert.id}`}
            transition={LAYOUT_SPRING}
            className="w-[84vw] max-w-[360px] shrink-0 snap-center rounded-[12px] border border-[#4d4d4d] bg-black/60 p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-[11px] font-bold uppercase tracking-[0.2em] text-accent-soft">
                /{cert.index}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-[500px] border border-[#4d4d4d] bg-black/55 px-2.5 py-0.5 font-label text-[10px] font-semibold uppercase tracking-[0.14em] text-[#c6c6c6]">
                <Award className="h-3 w-3 text-accent-soft" aria-hidden="true" />
                <span>{cert.badge}</span>
              </span>
            </div>
            <h4 className="mt-4 font-display text-xl font-bold uppercase leading-[1.02] text-[#ffffff]">
              {cert.title}
            </h4>
            <p className="mt-1.5 font-label text-[11px] uppercase tracking-[0.16em] text-[#999999]">
              {cert.issuer}
            </p>
            <p className="mt-3 font-sans text-sm leading-relaxed text-[#d4d4d4]">
              {cert.summary}
            </p>
          </motion.article>
        ))}
      </div>
    );
  }

  return (
    <div>
    <div
      ref={stageWrapperRef}
      data-testid="cert-arc-deck"
      className={`relative flex min-h-[82dvh] flex-col justify-center select-none py-6 md:py-10 ${className}`.trim()}
    >
      <div className="mb-4 flex items-center justify-between font-label text-[11px] uppercase tracking-[0.18em] text-[#808080]">
        <span>Scroll, drag, or click side cards to browse</span>
        <DecryptedText
          key={`arc-count-${formattedCurrent}`}
          text={`${formattedCurrent} / ${formattedTotal}`}
          className="text-[#c6c6c6]"
        />
      </div>

      {/* 3D Curved Arc Stage */}
      <div
        role="region"
        aria-label="Certifications 3D arc carousel"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        style={{ perspective: '1400px', transformStyle: 'preserve-3d' }}
        className="relative flex min-h-[500px] w-full touch-pan-y cursor-grab items-center justify-center overflow-hidden rounded-[16px] border border-[#4d4d4d]/60 bg-black/35 px-4 py-8 active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-accent md:min-h-[580px] lg:min-h-[620px]"
      >
        {/* Subtle center radial glow behind active card */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[380px] w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, var(--accent-primary) 0%, transparent 72%)',
          }}
        />

        {items.map((cert, idx) => {
          const rel = getSignedOffset(idx, activeIndex, total);
          const absRel = Math.abs(rel);
          const isCenter = rel === 0;
          const angle = rel * 0.46;
          const x = Math.sin(angle) * arcRadiusX;
          const z = (Math.cos(angle) - 1) * 230;
          const rotateY = -angle * (180 / Math.PI) * 0.65;
          const scale = isCenter ? 1 : Math.max(0.74, 1 - absRel * 0.14);
          const opacity =
            absRel > 2.1 ? 0 : Math.max(0.26, 1 - absRel * 0.34);
          const zIndex = 30 - Math.round(absRel * 6);

          return (
            <motion.div
              key={cert.id}
              initial={false}
              animate={{ x, z, rotateY, scale, opacity }}
              transition={ARC_SPRING}
              style={{
                zIndex,
                pointerEvents: absRel > 2.1 ? 'none' : 'auto',
              }}
              onClick={() => {
                if (!didDragRef.current && !isCenter) {
                  goToIndex(idx);
                }
              }}
              className={`absolute w-[min(86vw,380px)] sm:w-[420px] md:w-[460px] lg:w-[500px] will-change-transform ${
                isCenter ? '' : 'cursor-pointer'
              }`}
            >
              <motion.div
                layoutId={`cert-card-${cert.id}`}
                transition={LAYOUT_SPRING}
              >
                <TiltedCard maxTilt={isCenter ? 7 : 0} className="rounded-[12px]">
                  <SpotlightCard
                    className={`rounded-[12px] border bg-black/80 transition-colors duration-300 ${
                      isCenter
                        ? 'border-accent/80 bg-[#141522]/90 shadow-[0_24px_56px_-14px_color-mix(in_srgb,var(--accent-primary)_45%,transparent)]'
                        : 'border-[#4d4d4d] hover:border-white/40'
                    }`}
                  >
                    <article className="flex min-h-[340px] flex-col justify-between p-6 text-left md:min-h-[380px] md:p-8">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <DecryptedText
                            key={isCenter ? `arc-idx-${cert.id}` : cert.id}
                            text={`/${cert.index}`}
                            className="font-label text-[11px] font-bold uppercase tracking-[0.2em] text-accent-soft"
                          />
                          <span className="inline-flex items-center gap-1.5 rounded-[500px] border border-[#4d4d4d] bg-black/55 px-2.5 py-0.5 font-label text-[10px] font-semibold uppercase tracking-[0.14em] text-[#c6c6c6]">
                            <Award
                              className="h-3 w-3 text-accent-soft"
                              aria-hidden="true"
                            />
                            <span>{cert.badge}</span>
                          </span>
                        </div>

                        <h4 className="mt-5 font-display text-2xl font-bold uppercase leading-[1.02] tracking-[-0.01em] text-[#ffffff] md:text-3xl">
                          {cert.title}
                        </h4>
                        <p className="mt-2 font-label text-[11px] uppercase tracking-[0.16em] text-[#999999]">
                          {cert.issuer}
                        </p>

                        <p className="mt-4 font-sans text-sm leading-relaxed text-[#d4d4d4] md:text-[15px]">
                          {cert.summary}
                        </p>
                      </div>

                      <div className="mt-6 flex flex-wrap gap-1.5 border-t border-[#4d4d4d]/70 pt-4">
                        {cert.skills.map((skill) => (
                          <Magnet key={skill} maxPull={isCenter ? 5 : 0}>
                            <span className="inline-flex items-center rounded-[500px] border border-[#4d4d4d] bg-black/50 px-3 py-1 font-label text-[10px] uppercase tracking-[0.12em] text-[#c6c6c6] transition-colors hover:border-accent/60 hover:text-[#ffffff]">
                              {skill}
                            </span>
                          </Magnet>
                        ))}
                      </div>
                    </article>
                  </SpotlightCard>
                </TiltedCard>
              </motion.div>
            </motion.div>
          );
        })}
      </div>

      {/* Bottom Steppers & Dots */}
      <div className="mt-6 flex items-center justify-between gap-4">
        <Magnet maxPull={4}>
          <button
            type="button"
            onClick={() => stepBy(-1)}
            aria-label="Previous certification"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[500px] border border-[#4d4d4d] bg-black/70 px-4 text-[#ffffff] transition-colors hover:border-white focus-visible:outline-2 focus-visible:outline-accent"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
        </Magnet>

        <div className="flex items-center gap-2" role="tablist" aria-label="Select certification">
          {items.map((cert, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={cert.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Show certification ${cert.index}: ${cert.title}`}
                onClick={() => goToIndex(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  isActive
                    ? 'w-7 bg-accent'
                    : 'w-2 bg-[#4d4d4d] hover:bg-white/60'
                }`}
              />
            );
          })}
        </div>

        <Magnet maxPull={4}>
          <button
            type="button"
            onClick={() => stepBy(1)}
            aria-label="Next certification"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[500px] border border-[#4d4d4d] bg-black/70 px-4 text-[#ffffff] transition-colors hover:border-white focus-visible:outline-2 focus-visible:outline-accent"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </Magnet>
      </div>
    </div>
    </div>
  );
}
