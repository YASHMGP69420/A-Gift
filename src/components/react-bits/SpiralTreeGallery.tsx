import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
} from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { GalleryItem } from '../../data/types';
import { DecryptedText } from './DecryptedText';
import { Magnet } from './Magnet';
import { SpotlightCard } from './SpotlightCard';
import { TiltedCard } from './TiltedCard';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export type SpiralTreeGalleryItem = Pick<
  GalleryItem,
  | 'id'
  | 'index'
  | 'title'
  | 'shootDate'
  | 'caption'
  | 'imageUrl'
  | 'imageAlt'
  | 'accentColor'
  | 'aspect'
>;

export interface SpiralTreeGalleryProps {
  items: ReadonlyArray<SpiralTreeGalleryItem>;
  onSelect: (frame: SpiralTreeGalleryItem, triggerElement: HTMLElement) => void;
  onActiveFrameChange?: (frame: SpiralTreeGalleryItem) => void;
  reducedMotion?: boolean;
  className?: string;
}

const DESKTOP_MEDIA_QUERY = '(min-width: 768px)';
const DEGREES_PER_ITEM = 72;
const DESKTOP_HELIX_RADIUS_X = 355;
const DESKTOP_HELIX_RADIUS_Z = 220;
const DESKTOP_HELIX_VERTICAL_STEP = 160;
const MOBILE_HELIX_RADIUS_X = 115;
const MOBILE_HELIX_RADIUS_Z = 120;
const MOBILE_HELIX_VERTICAL_STEP = 122;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(edge1 - edge0, 1e-4)));
  return t * t * (3 - 2 * t);
}

function computeAxisTiltDeg(progress: number): number {
  const orbitalTilt =
    -18 * smoothstep(0.18, 0.45, progress) * (1 - smoothstep(0.5, 0.78, progress));
  const horizontalSweep = 90 * smoothstep(0.52, 0.96, progress);
  return orbitalTilt + horizontalSweep;
}

function computeMorphCardCoords(
  idx: number,
  progress: number,
  maxIndex: number,
  radiusX: number,
  radiusZ: number,
  verticalStep: number,
) {
  // Act I (01-03): True 3D helical spin around central axis
  // Act II (04-06): Morphs into wide alternating left/right wing tree
  const branchMix = smoothstep(0.42, 0.88, progress);
  const signedDist = idx - progress * maxIndex;
  const absDist = Math.abs(signedDist);

  const totalSweepDeg = Math.max(540, maxIndex * DEGREES_PER_ITEM);
  const baseAngleDeg = maxIndex > 0 ? (idx / maxIndex) * totalSweepDeg : 0;
  const helixRotationDeg = progress * totalSweepDeg;
  const angleDeg = baseAngleDeg - helixRotationDeg;
  const rad = (angleDeg * Math.PI) / 180;

  // Act I: true 3D spin (sin/cos orbit) with non-overlapping chronological vertical step
  const spinX = Math.sin(rad) * (radiusX * 0.88);
  const spinZ = Math.cos(rad) * radiusZ;
  const spinRotateY = Math.max(-36, Math.min(36, Math.sin(rad) * 32));

  // Act II: alternating left/right non-overlapping wing branches
  const wingSign = idx % 2 === 0 ? -1 : 1;
  const wingSpread = Math.sin(Math.min(1, absDist) * (Math.PI / 2));
  const branchX =
    wingSign * radiusX * (0.95 + (idx % 3) * 0.08) * Math.max(0.28, wingSpread);
  const branchZ = (1 - Math.min(1, absDist)) * (radiusZ * 0.55) - absDist * 65;

  const x = spinX + (branchX - spinX) * branchMix;
  const y = signedDist * verticalStep;
  const z = spinZ + (branchZ - spinZ) * branchMix;

  const spinDepth = (Math.cos(rad) + 1) / 2;
  const wingDepth = Math.max(0, 1 - Math.min(1, absDist * 0.65));
  const depthNorm = spinDepth + (wingDepth - spinDepth) * branchMix;

  const frontSurge = Math.pow(depthNorm, 3) * 0.06;
  const scale = 0.74 + depthNorm * 0.26 + frontSurge;
  const focusWindowFade = Math.max(0, 1 - Math.max(0, absDist - 0.95) * 1.55);
  const opacity = (0.35 + Math.pow(depthNorm, 1.2) * 0.65) * focusWindowFade;
  const rotateY = spinRotateY * (1 - 0.65 * branchMix);
  const rotateZ = wingSign * 5 * branchMix;

  return { x, y, z, depthNorm, scale, opacity, rotateY, rotateZ };
}

function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return false;
    }
    return window.matchMedia(DESKTOP_MEDIA_QUERY).matches;
  });

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return;
    }

    const mql = window.matchMedia(DESKTOP_MEDIA_QUERY);
    setIsDesktop(mql.matches);

    const handleChange = (event: MediaQueryListEvent) => {
      setIsDesktop(event.matches);
    };

    mql.addEventListener?.('change', handleChange);
    return () => {
      mql.removeEventListener?.('change', handleChange);
    };
  }, []);

  return isDesktop;
}

function getAspectClass(aspect: SpiralTreeGalleryItem['aspect']): string {
  switch (aspect) {
    case 'landscape':
      return 'aspect-[16/10]';
    case 'square':
      return 'aspect-square';
    case 'portrait':
    default:
      return 'aspect-[4/5]';
  }
}

export function SpiralTreeGallery({
  items,
  onSelect,
  onActiveFrameChange,
  reducedMotion = false,
  className = '',
}: SpiralTreeGalleryProps) {
  const isDesktop = useIsDesktop();
  const isDesktopSpiral = !reducedMotion;
  const helixRadiusX = isDesktop ? DESKTOP_HELIX_RADIUS_X : MOBILE_HELIX_RADIUS_X;
  const helixRadiusZ = isDesktop ? DESKTOP_HELIX_RADIUS_Z : MOBILE_HELIX_RADIUS_Z;
  const helixVerticalStep = isDesktop
    ? DESKTOP_HELIX_VERTICAL_STEP
    : MOBILE_HELIX_VERTICAL_STEP;

  const [activeIndex, setActiveIndex] = useState(0);
  const progressRef = useRef({ value: 0 });
  const activeIndexRef = useRef(0);
  activeIndexRef.current = activeIndex;

  const stageRef = useRef<HTMLDivElement | null>(null);
  const snapRailRef = useRef<HTMLDivElement | null>(null);
  const axisHairlineRef = useRef<HTMLDivElement | null>(null);
  const axisGlowRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const branchLineRefs = useRef<Array<SVGLineElement | null>>([]);
  const fallbackItemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const maxIndex = Math.max(0, items.length - 1);

  const applyHelixTransforms = useCallback(
    (progress: number, currentActive: number) => {
      const axisTiltDeg = computeAxisTiltDeg(progress);
      if (axisHairlineRef.current) {
        axisHairlineRef.current.style.transform = `translateX(-50%) rotate(${axisTiltDeg.toFixed(2)}deg)`;
      }
      if (axisGlowRef.current) {
        axisGlowRef.current.style.transform = `translate(-50%, -50%) rotate(${axisTiltDeg.toFixed(2)}deg)`;
      }

      for (let idx = 0; idx < items.length; idx += 1) {
        const coords = computeMorphCardCoords(
          idx,
          progress,
          maxIndex,
          helixRadiusX,
          helixRadiusZ,
          helixVerticalStep,
        );
        const zIndex =
          Math.round(coords.depthNorm * 40) + (idx === currentActive ? 10 : 0);

        const el = cardRefs.current[idx];
        const isVisible = coords.opacity > 0.02;
        if (el) {
          el.style.visibility = isVisible ? 'visible' : 'hidden';
          el.style.pointerEvents = coords.opacity > 0.05 ? 'auto' : 'none';
          if (isVisible) {
            el.style.transform = `translate3d(${coords.x.toFixed(2)}px, ${coords.y.toFixed(2)}px, ${coords.z.toFixed(2)}px) rotateY(${coords.rotateY.toFixed(2)}deg) rotateZ(${coords.rotateZ.toFixed(2)}deg) scale(${coords.scale.toFixed(3)})`;
            el.style.opacity = coords.opacity.toFixed(3);
            el.style.zIndex = String(zIndex);
          }
        }

        const lineEl = branchLineRefs.current[idx];
        if (lineEl) {
          lineEl.style.visibility = isVisible ? 'visible' : 'hidden';
          if (isVisible) {
            const isCurrent = idx === currentActive;
            const cardX = 500 + coords.x * 0.85;
            const cardY = 300 + coords.y * 0.72;
            const spineY = 300 + coords.y * 0.35;
            lineEl.setAttribute('x1', '500');
            lineEl.setAttribute('y1', spineY.toFixed(1));
            lineEl.setAttribute('x2', cardX.toFixed(1));
            lineEl.setAttribute('y2', cardY.toFixed(1));
            lineEl.setAttribute(
              'stroke-opacity',
              isCurrent ? '0.85' : (0.18 + coords.depthNorm * 0.2).toFixed(2),
            );
            lineEl.setAttribute('stroke-width', isCurrent ? '1.6' : '1');
          }
        }
      }
    },
    [helixRadiusX, helixRadiusZ, helixVerticalStep, items.length, maxIndex],
  );

  useLayoutEffect(() => {
    if (isDesktopSpiral) {
      applyHelixTransforms(progressRef.current.value, activeIndex);
    }
  }, [activeIndex, applyHelixTransforms, isDesktopSpiral]);

  useEffect(() => {
    if (activeIndex > maxIndex) {
      setActiveIndex(maxIndex);
    }
  }, [activeIndex, maxIndex]);

  useEffect(() => {
    if (!isDesktopSpiral || !stageRef.current || items.length === 0) {
      return;
    }

    const stage = stageRef.current;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: stage,
        pin: true,
        pinSpacing: true,
        anticipatePin: 1.5,
        refreshPriority: 1,
        scrub: 0.65,
        start: 'top top',
        end: () => '+=' + Math.max(window.innerHeight * 2.2, items.length * 220),
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const progress = Math.max(0, Math.min(1, self.progress));
          progressRef.current.value = progress;
          const nextIndex = Math.min(
            maxIndex,
            Math.round(progress * maxIndex),
          );
          activeIndexRef.current = nextIndex;
          applyHelixTransforms(progress, nextIndex);
          setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));
        },
      });
    }, stageRef);

    ScrollTrigger.sort();
    ScrollTrigger.refresh();

    return () => {
      ctx.revert();
      ScrollTrigger.refresh();
    };
  }, [applyHelixTransforms, isDesktopSpiral, items.length, maxIndex]);

  const stepToIndex = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(maxIndex, nextIndex));
      setActiveIndex(clamped);
      const nextProgress = maxIndex > 0 ? clamped / maxIndex : 0;

      if (isDesktopSpiral) {
        gsap.to(progressRef.current, {
          value: nextProgress,
          duration: reducedMotion ? 0 : 0.5,
          ease: 'power3.out',
          overwrite: 'auto',
          onUpdate: () => {
            applyHelixTransforms(progressRef.current.value, clamped);
          },
        });
      } else {
        progressRef.current.value = nextProgress;
        const target = fallbackItemRefs.current[clamped];
        target?.scrollIntoView?.({
          behavior: reducedMotion ? 'auto' : 'smooth',
          inline: 'center',
          block: 'nearest',
        });
      }
    },
    [applyHelixTransforms, isDesktopSpiral, maxIndex, reducedMotion],
  );

  const handleSnapScroll = useCallback(() => {
    if (isDesktopSpiral || !snapRailRef.current || maxIndex === 0) {
      return;
    }
    const el = snapRailRef.current;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) {
      return;
    }
    const progress = Math.max(0, Math.min(1, el.scrollLeft / maxScroll));
    progressRef.current.value = progress;
    setActiveIndex(Math.min(maxIndex, Math.round(progress * maxIndex)));
  }, [isDesktopSpiral, maxIndex]);

  const handleFrameClick = (
    frame: SpiralTreeGalleryItem,
    event: MouseEvent<HTMLButtonElement>,
  ) => {
    onSelect(frame, event.currentTarget);
  };

  const formattedCurrent = String(activeIndex + 1).padStart(2, '0');
  const formattedTotal = String(items.length).padStart(2, '0');
  const activeFrame = items[activeIndex];

  useEffect(() => {
    if (activeFrame) {
      onActiveFrameChange?.(activeFrame);
    }
  }, [activeFrame, onActiveFrameChange]);

  const activeAccent = activeFrame?.accentColor ?? 'var(--accent-primary)';

  return (
    <div className={`relative ${className}`}>
      {isDesktopSpiral ? (
        <div
          ref={stageRef}
          data-testid="lookbook-spiral-stage"
          className="relative z-10 flex min-h-[100dvh] w-full flex-col justify-between pt-20 pb-10"
          style={{ perspective: '1200px', isolation: 'isolate' }}
        >
          <div className="relative grid w-full flex-1 grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* 3D Helical stage + central axis — unclipped and chronological so cards never cut off or overlap */}
            <div className="relative z-10 flex min-h-[62dvh] md:min-h-[82dvh] w-full items-center justify-center overflow-visible py-8 md:py-12 lg:col-span-9">
              {/* Subtle radial axis depth glow behind the 1px hairline */}
              <div
                ref={axisGlowRef}
                data-testid="spiral-axis-glow"
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 h-[68dvh] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35 blur-3xl transition-colors duration-500 will-change-transform md:w-[540px]"
                style={{
                  background: `radial-gradient(circle, ${activeAccent} 0%, transparent 72%)`,
                }}
              />

              {/* Central morphing axis hairline */}
              <div
                ref={axisHairlineRef}
                data-testid="spiral-axis-hairline"
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-6 left-1/2 w-px -translate-x-1/2 bg-[#4d4d4d]/75 will-change-transform"
              />

              {/* Hairline SVG branch connectors linking central axis to orbital/branched plates */}
              <svg
                data-testid="spiral-branch-svg"
                aria-hidden="true"
                viewBox="0 0 1000 600"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                {items.map((item, idx) => {
                  const coords = computeMorphCardCoords(
                    idx,
                    progressRef.current.value,
                    maxIndex,
                    helixRadiusX,
                    helixRadiusZ,
                    helixVerticalStep,
                  );
                  const isCurrent = idx === activeIndex;
                  return (
                    <line
                      key={`branch-${item.id}`}
                      ref={(el) => {
                        branchLineRefs.current[idx] = el;
                      }}
                      x1="500"
                      y1={(300 + coords.y * 0.35).toFixed(1)}
                      x2={(500 + coords.x * 0.85).toFixed(1)}
                      y2={(300 + coords.y * 0.72).toFixed(1)}
                      stroke={isCurrent ? activeAccent : '#4d4d4d'}
                      strokeOpacity={isCurrent ? 0.85 : 0.25}
                      strokeWidth={isCurrent ? 1.6 : 1}
                      strokeDasharray={isCurrent ? undefined : '4 4'}
                    />
                  );
                })}
              </svg>

              {/* 3D Helical frames */}
              <div
                className="relative mx-auto flex w-full flex-1 items-center justify-center"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {items.map((item, idx) => {
                  const coords = computeMorphCardCoords(
                    idx,
                    progressRef.current.value,
                    maxIndex,
                    helixRadiusX,
                    helixRadiusZ,
                    helixVerticalStep,
                  );
                  const zIndex =
                    Math.round(coords.depthNorm * 40) +
                    (idx === activeIndex ? 10 : 0);
                  const isFront = idx === activeIndex;

                  return (
                    <div
                      key={item.id}
                      ref={(el) => {
                        cardRefs.current[idx] = el;
                      }}
                      style={{
                        visibility: coords.opacity > 0.02 ? 'visible' : 'hidden',
                        pointerEvents: coords.opacity > 0.05 ? 'auto' : 'none',
                        transform: `translate3d(${coords.x.toFixed(2)}px, ${coords.y.toFixed(2)}px, ${coords.z.toFixed(2)}px) rotateY(${coords.rotateY.toFixed(2)}deg) rotateZ(${coords.rotateZ.toFixed(2)}deg) scale(${coords.scale.toFixed(3)})`,
                        opacity: Number(coords.opacity.toFixed(3)),
                        zIndex,
                      }}
                      className="absolute w-[220px] sm:w-[270px] md:w-[340px] lg:w-[370px] will-change-[transform,opacity]"
                    >
                      <TiltedCard
                        maxTilt={8}
                        className="w-full overflow-visible rounded-[12px]"
                      >
                        <button
                          type="button"
                          data-testid={`spiral-frame-${item.id}`}
                          data-cursor="VIEW"
                          data-cursor-label={item.title}
                          onClick={(event) => handleFrameClick(item, event)}
                          aria-label={`Inspect ${item.title} (${item.shootDate})`}
                          style={
                            isFront
                              ? {
                                  borderColor: item.accentColor,
                                  boxShadow: `0 24px 64px -12px ${item.accentColor}55`,
                                }
                              : undefined
                          }
                          className={`group block w-full overflow-hidden rounded-[12px] border bg-black/80 text-left transition-[border-color,box-shadow,filter] duration-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-primary)] ${
                            isFront
                              ? 'grayscale-0 brightness-100'
                              : 'border-[#4d4d4d] grayscale-[45%] brightness-90'
                          }`}
                        >
                          <div className={`w-full overflow-hidden ${getAspectClass(item.aspect)}`}>
                            <img
                              src={item.imageUrl}
                              alt={item.imageAlt}
                              loading={idx < 4 ? 'eager' : 'lazy'}
                              draggable={false}
                              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                            />
                          </div>
                          <div className="border-t border-[#4d4d4d]/80 bg-black/75 p-4">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-sans text-[11px] uppercase tracking-[0.18em] text-[#c6c6c6]">
                                {item.shootDate}
                              </span>
                              <span className="font-display text-sm font-bold uppercase tracking-[0.12em] text-[#c6c6c6]">
                                {item.index}
                              </span>
                            </div>
                            <p className="mt-1 font-display text-xl font-bold uppercase leading-[1.05] text-[#ffffff]">
                              {item.title}
                            </p>
                            <p className="mt-1.5 line-clamp-2 font-sans text-[13px] leading-[1.5] text-[#c6c6c6]">
                              {item.caption}
                            </p>
                          </div>
                        </button>
                      </TiltedCard>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Live active-frame editorial caption panel */}
            {activeFrame ? (
              <aside
                data-testid="spiral-active-panel"
                aria-label="Active lookbook plate"
                style={{ borderTopColor: activeAccent }}
                className="relative z-40 w-full shrink-0 rounded-[12px] border border-[#4d4d4d] border-t-2 bg-black/75 transition-colors duration-500 lg:col-span-3"
              >
                <SpotlightCard
                  spotlightColor={`${activeAccent}2E`}
                  className="rounded-[12px] p-6"
                >
                  <motion.div
                    key={activeFrame.id}
                    initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: reducedMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div className="flex items-center justify-between gap-3 font-label text-[11px] uppercase tracking-[0.18em] text-[#c6c6c6]">
                      <DecryptedText
                        key={`spiral-idx-${activeFrame.id}`}
                        text={activeFrame.index}
                      />
                      <DecryptedText
                        key={`spiral-date-${activeFrame.id}`}
                        text={activeFrame.shootDate}
                      />
                    </div>
                    <h3 className="mt-3 font-display text-2xl font-bold uppercase leading-[0.98] text-[#ffffff] md:text-3xl">
                      {activeFrame.title}
                    </h3>
                    <p className="mt-3 font-sans text-[14px] leading-[1.6] text-[#c6c6c6]">
                      {activeFrame.caption}
                    </p>
                    <div className="mt-5">
                      <Magnet maxPull={6}>
                        <button
                          type="button"
                          onClick={(event) => onSelect(activeFrame, event.currentTarget)}
                          className="inline-flex min-h-[44px] items-center justify-center rounded-[500px] bg-[#343755] px-[18px] py-[8px] font-label text-[12px] font-bold uppercase tracking-[0.12em] text-[#ffffff] transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
                        >
                          Open Plate
                        </button>
                      </Magnet>
                    </div>
                  </motion.div>
                </SpotlightCard>
              </aside>
            ) : null}
          </div>

          {/* Bottom controls bar: Prev / 01 / 06 / Next */}
          <div className="relative z-50 mx-auto flex w-full max-w-md items-center justify-between gap-4 pt-4">
            <Magnet maxPull={4}>
              <button
                type="button"
                onClick={() => stepToIndex(activeIndex - 1)}
                disabled={activeIndex <= 0}
                aria-label="Previous spiral frame"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[500px] border border-[#4d4d4d] bg-black/70 px-4 text-[#ffffff] transition-colors hover:border-white disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            </Magnet>

            <div className="flex items-center gap-3 rounded-[500px] border border-[#4d4d4d] bg-black/70 px-5 py-2">
              <span
                data-testid="spiral-active-indicator"
                className="font-display text-base font-bold uppercase tracking-[0.16em] text-[#ffffff]"
              >
                {formattedCurrent} / {formattedTotal}
              </span>
            </div>

            <Magnet maxPull={4}>
              <button
                type="button"
                onClick={() => stepToIndex(activeIndex + 1)}
                disabled={activeIndex >= maxIndex}
                aria-label="Next spiral frame"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[500px] border border-[#4d4d4d] bg-black/70 px-4 text-[#ffffff] transition-colors hover:border-white disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </Magnet>
          </div>
        </div>
      ) : (
        <div className="relative">
          <div
            ref={snapRailRef}
            data-testid="lookbook-spiral-snap-fallback"
            onScroll={handleSnapScroll}
            className="flex overflow-x-auto snap-x snap-mandatory gap-5 pb-6"
          >
            {items.map((item, idx) => (
              <button
                key={item.id}
                ref={(el) => {
                  fallbackItemRefs.current[idx] = el;
                }}
                type="button"
                data-testid={`spiral-frame-${item.id}`}
                data-cursor="VIEW"
                data-cursor-label={item.title}
                onClick={(event) => handleFrameClick(item, event)}
                aria-label={`Inspect ${item.title} (${item.shootDate})`}
                className="group w-[78vw] max-w-[320px] shrink-0 snap-center overflow-hidden rounded-[12px] border border-[#4d4d4d] bg-black/70 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-primary)]"
              >
                <div className={`w-full overflow-hidden ${getAspectClass(item.aspect)}`}>
                  <img
                    src={item.imageUrl}
                    alt={item.imageAlt}
                    draggable={false}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="border-t border-[#4d4d4d]/80 bg-black/75 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-sans text-[11px] uppercase tracking-[0.18em] text-[#c6c6c6]">
                      {item.shootDate}
                    </span>
                    <span className="font-display text-sm font-bold uppercase tracking-[0.12em] text-[#c6c6c6]">
                      {item.index}
                    </span>
                  </div>
                  <p className="mt-1 font-display text-xl font-bold uppercase leading-[1.05] text-[#ffffff]">
                    {item.title}
                  </p>
                  <p className="mt-1.5 line-clamp-2 font-sans text-[13px] leading-[1.5] text-[#c6c6c6]">
                    {item.caption}
                  </p>
                </div>
              </button>
            ))}
          </div>

          {/* Controls bar in fallback mode */}
          <div className="mx-auto mt-4 flex w-full max-w-md items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => stepToIndex(activeIndex - 1)}
              disabled={activeIndex <= 0}
              aria-label="Previous spiral frame"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[500px] border border-[#4d4d4d] bg-black/50 px-4 text-[#ffffff] transition-colors hover:border-white disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-3 rounded-[500px] border border-[#4d4d4d] bg-black/50 px-5 py-2">
              <span
                data-testid="spiral-active-indicator"
                className="font-display text-base font-bold uppercase tracking-[0.16em] text-[#ffffff]"
              >
                {formattedCurrent} / {formattedTotal}
              </span>
            </div>

            <button
              type="button"
              onClick={() => stepToIndex(activeIndex + 1)}
              disabled={activeIndex >= maxIndex}
              aria-label="Next spiral frame"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[500px] border border-[#4d4d4d] bg-black/50 px-4 text-[#ffffff] transition-colors hover:border-white disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
