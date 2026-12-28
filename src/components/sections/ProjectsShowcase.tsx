import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { useOptionalMotion } from '../../context/MotionContext';
import { useTheme } from '../../context/ThemeContext';
import { PROJECTS } from '../../data/projects';
import type { ProjectItem } from '../../data/types';
import { DecryptedText } from '../react-bits/DecryptedText';
import { PixelTransition } from '../react-bits/PixelTransition';
import { ScrollReveal } from '../react-bits/ScrollReveal';
import { ShinyText } from '../react-bits/ShinyText';
import { TiltedCard } from '../react-bits/TiltedCard';
import { ProjectDrawer } from './ProjectDrawer';
import {
  scheduleFrame,
  subscribeResize,
  subscribeScroll,
} from '../../services/frameHub';

const DESKTOP_MEDIA_QUERY = '(min-width: 768px) and (hover: hover) and (pointer: fine)';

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

export function ProjectsShowcase() {
  const { prefersReducedMotion } = useTheme();
  const motionCtx = useOptionalMotion();
  const lenis = motionCtx?.lenis ?? null;
  const isDesktop = useIsDesktop();

  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null,
  );
  const [activeIndex, setActiveIndex] = useState(0);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(PROJECTS.map((p) => p.category)))],
    [],
  );

  const filteredProjects = useMemo(
    () =>
      activeCategory === 'All'
        ? PROJECTS
        : PROJECTS.filter((p) => p.category === activeCategory),
    [activeCategory],
  );

  useEffect(() => {
    setActiveIndex(0);
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = 'scaleX(0.08)';
    }
  }, [activeCategory]);

  const triggerRef = useRef<HTMLElement | null>(null);
  const stickyWrapperRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const isDesktopStage = isDesktop && !prefersReducedMotion;

  useEffect(() => {
    const wrapper = stickyWrapperRef.current;
    const stage = stageRef.current;
    const track = trackRef.current;

    if (
      !isDesktopStage ||
      filteredProjects.length <= 1 ||
      !wrapper ||
      !stage ||
      !track
    ) {
      if (wrapper) {
        wrapper.style.height = '';
      }
      if (track) {
        track.style.transform = '';
      }
      return;
    }

    const metrics = {
      wrapperTop: 0,
      scrollable: 1,
      distance: 0,
      maxIdx: Math.max(0, filteredProjects.length - 1),
    };

    const syncMetrics = () => {
      const distance = Math.max(0, track.scrollWidth - stage.clientWidth);
      const stageHeight = stage.offsetHeight || window.innerHeight;
      const span = Math.max(distance + 180, window.innerHeight * 0.9);
      const totalHeight = Math.round(stageHeight + span);
      wrapper.style.height = `${totalHeight}px`;
      const rect = wrapper.getBoundingClientRect();
      metrics.wrapperTop = rect.top + window.scrollY;
      metrics.scrollable = Math.max(1, totalHeight - stageHeight);
      metrics.distance = distance;
    };

    const updateHorizontalProgress = () => {
      const rawProgress = Math.max(
        0,
        Math.min(1, (window.scrollY - metrics.wrapperTop) / metrics.scrollable),
      );
      // Finish horizontal travel slightly before unsticking so the last project rests cleanly in view
      const progress = Math.min(1, rawProgress * 1.08);

      track.style.transform = `translate3d(${-progress * metrics.distance}px, 0, 0)`;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.08, progress)})`;
      }

      const nextIndex = Math.min(
        metrics.maxIdx,
        Math.round(progress * metrics.maxIdx),
      );
      setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));
    };

    let cancelScrollFrame: (() => void) | null = null;

    const scheduleProgressUpdate = () => {
      if (cancelScrollFrame) return;
      cancelScrollFrame = scheduleFrame(() => {
        cancelScrollFrame = null;
        updateHorizontalProgress();
      });
    };

    syncMetrics();
    updateHorizontalProgress();

    const handleResize = () => {
      syncMetrics();
      updateHorizontalProgress();
    };

    const unsubResize = subscribeResize(handleResize);
    let unsubScroll: (() => void) | null = null;
    if (lenis) {
      lenis.on('scroll', scheduleProgressUpdate);
    } else {
      unsubScroll = subscribeScroll(scheduleProgressUpdate);
    }

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(handleResize)
        : null;
    resizeObserver?.observe(track);
    resizeObserver?.observe(stage);

    return () => {
      cancelScrollFrame?.();
      cancelScrollFrame = null;
      unsubResize();
      unsubScroll?.();
      lenis?.off('scroll', scheduleProgressUpdate);
      resizeObserver?.disconnect();
      wrapper.style.height = '';
      track.style.transform = '';
    };
  }, [activeCategory, filteredProjects.length, isDesktopStage, lenis]);

  const handleSnapRailScroll = useCallback(() => {
    if (isDesktopStage || !stageRef.current) {
      return;
    }
    const el = stageRef.current;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) {
      return;
    }
    const progress = Math.max(0, Math.min(1, el.scrollLeft / maxScroll));
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${Math.max(0.08, progress)})`;
    }
    const maxIdx = Math.max(0, filteredProjects.length - 1);
    const nextIndex = Math.min(
      maxIdx,
      Math.round(progress * maxIdx),
    );
    setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));
  }, [filteredProjects.length, isDesktopStage]);

  const handleOpenProject = useCallback(
    (project: ProjectItem, triggerElement: HTMLElement) => {
      triggerRef.current = triggerElement;
      setSelectedProject(project);
    },
    [],
  );

  const handleCloseDrawer = useCallback(() => {
    setSelectedProject(null);
  }, []);

  const formattedCurrent =
    filteredProjects.length === 0
      ? '00'
      : String(activeIndex + 1).padStart(2, '0');
  const formattedTotal = String(filteredProjects.length).padStart(2, '0');

  return (
    <section
      id="projects"
      aria-label="Selected Works"
      className="relative z-10 overflow-x-clip border-t border-[#4d4d4d] bg-black px-5 py-12 text-[#ffffff] md:px-10 md:py-16 lg:px-14 [content-visibility:auto] [contain-intrinsic-size:auto_760px]"
    >
      <div className="relative mx-auto max-w-[1440px]">
        <ScrollReveal
          as="div"
          highlightColor={null}
          mode="scrub"
          splitBy="words"
          effect="fade"
          stagger={0.05}
          duration={0.8}
          smoothing={0}
          baseOpacity={0.1}
          baseRotation={3}
          baseOffset={0}
          enableBlur={true}
          blurStrength={4}
        >
          <header className="mb-6 flex flex-col gap-6 border-b border-[#4d4d4d] pb-6 md:mb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-label text-[11px] font-normal uppercase tracking-[0.2em]">
              <ShinyText text="01 — CASE STUDIES" />
            </p>
            <h2 className="mt-3 font-display text-[clamp(44px,7vw,112px)] font-bold uppercase leading-[0.9] tracking-[-0.03em]">
              <ShinyText
                text="Selected Works"
                color="#b5b5b5"
                shineColor="#ffffff"
                speed={2}
                shineWidth={54}
                softness={0.95}
                trigger="loop"
                glow={0.5}
                yoyo
                followPointer
              />
            </h2>
          </div>

          <div className="flex flex-col items-start gap-4 md:items-end">
            <p className="max-w-sm font-serif text-[16px] leading-[1.88] text-[#c6c6c6] md:text-right">
              Full-stack systems, RESTful APIs, and cloud-hosted web applications
              built for reliability and clean user experience.
            </p>

            <div className="flex flex-wrap items-center justify-end gap-3">
              <div
                role="group"
                aria-label="Filter projects by category"
                className="flex flex-wrap items-center gap-1.5"
              >
                {categories.map((cat) => {
                  const isSelected = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setActiveCategory(cat)}
                      className={`relative min-h-[48px] md:min-h-[44px] lg:min-h-[34px] rounded-[500px] border border-[#4d4d4d] px-3 py-1 font-label text-[12px] md:text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                        isSelected
                          ? 'border-accent/70 text-[#ffffff]'
                          : 'bg-black/50 text-[#c6c6c6] hover:text-[#ffffff]'
                      }`}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="projects-filter-pill"
                          transition={
                            prefersReducedMotion
                              ? { duration: 0 }
                              : { type: 'spring', stiffness: 360, damping: 30 }
                          }
                          aria-hidden="true"
                          className="absolute inset-0 rounded-[500px] bg-accent/20"
                        />
                      )}
                      <span className="relative z-10">{cat}</span>
                    </button>
                  );
                })}
              </div>

              <span
                data-testid="projects-counter"
                className="font-label text-[11px] font-normal uppercase tracking-[0.18em] text-[#c6c6c6]"
              >
                <DecryptedText
                  key={`${formattedCurrent}-${formattedTotal}`}
                  text={`${formattedCurrent} / ${formattedTotal}`}
                />
              </span>
            </div>
          </div>
        </header>
        </ScrollReveal>

        <div className="mb-6 h-[1px] w-full overflow-hidden bg-[#4d4d4d]/50">
              <div
                ref={progressBarRef}
                data-testid="projects-progress-hairline"
                style={{
                  transform: 'scaleX(0.08)',
                  transformOrigin: 'left',
                }}
                className="h-full w-full bg-accent will-change-transform"
              />
            </div>

            <div ref={stickyWrapperRef} className="relative">
              <div
                ref={stageRef}
                data-testid="projects-scroll-stage"
                onScroll={handleSnapRailScroll}
                style={
                  isDesktopStage
                    ? {
                        WebkitMaskImage:
                          'linear-gradient(to right, transparent 0%, black 3.5%, black 96.5%, transparent 100%)',
                        maskImage:
                          'linear-gradient(to right, transparent 0%, black 3.5%, black 96.5%, transparent 100%)',
                      }
                    : undefined
                }
                className={
                  isDesktopStage
                    ? 'sticky top-0 flex min-h-[100dvh] flex-col justify-center overflow-hidden pt-20 pb-8'
                    : 'flex overflow-x-auto snap-x snap-mandatory [-webkit-overflow-scrolling:touch] pr-6 md:pr-0 pb-6'
                }
              >
              <div
                ref={trackRef}
                className="flex w-max items-stretch md:items-center gap-6 md:gap-10 pl-2 pr-8 md:pr-16 will-change-transform"
              >
                {filteredProjects.length === 0 ? (
                  <div className="w-[82vw] max-w-md rounded-[14px] border border-[#4d4d4d] bg-[#141416] p-6 text-left">
                    <h3 className="font-display text-2xl font-bold uppercase tracking-[-0.01em] text-[#ffffff]">
                      No works in this category
                    </h3>
                    <p className="mt-2 font-sans text-sm leading-relaxed text-[#c6c6c6]">
                      Select &quot;All&quot; above to view the complete portfolio.
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveCategory('All')}
                      className="mt-4 inline-flex min-h-[48px] md:min-h-[40px] items-center rounded-[500px] border border-white/25 bg-white/10 px-5 py-2 font-label text-xs font-semibold uppercase tracking-[0.14em] text-[#ffffff] transition-colors hover:border-white/50"
                    >
                      All
                    </button>
                  </div>
                ) : (
                  filteredProjects.map((project) => {
                  const isPortrait = project.aspectRatio === '4:5';
                  const aspectClass = isPortrait
                    ? 'aspect-[4/3] md:aspect-[4/5]'
                    : 'aspect-[4/3] md:aspect-[16/10]';
                  const widthClass = isPortrait
                    ? 'w-[82vw] sm:w-[76vw] md:w-[36vw] lg:w-[30vw]'
                    : 'w-[82vw] sm:w-[76vw] md:w-[48vw] lg:w-[40vw]';

                  return (
                    <article
                      key={project.id}
                      className={`flex shrink-0 snap-start md:snap-center flex-col ${widthClass}`}
                    >
                      <TiltedCard
                        data-cursor={project.title}
                        className="flex h-full flex-col overflow-visible rounded-[12px]"
                      >
                        <button
                          type="button"
                          onClick={(event) =>
                            handleOpenProject(project, event.currentTarget)
                          }
                          className="group flex h-full min-h-[44px] w-full flex-col justify-between rounded-[12px] border border-[#4d4d4d] bg-black/50 px-4 py-5 text-left transition-[opacity,transform,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-white/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:px-6 lg:px-[28px]"
                        >
                          <div
                            className={`relative max-h-[54dvh] w-full overflow-hidden rounded-[12px] border border-[#4d4d4d]/60 bg-black ${aspectClass}`}
                          >
                            <PixelTransition
                              className="h-full w-full"
                              firstContent={
                                <img
                                  src={project.coverImage}
                                  alt={project.coverAlt}
                                  loading="lazy"
                                  decoding="async"
                                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                                />
                              }
                              secondContent={
                                <div className="flex h-full w-full flex-col justify-end bg-gradient-to-t from-black/90 via-black/55 to-transparent p-5">
                                  <span className="font-label text-[11px] md:text-[10px] font-semibold uppercase tracking-[0.2em] text-accent-soft">
                                    Open Case Study
                                  </span>
                                  <p className="mt-1.5 line-clamp-2 font-sans text-sm leading-relaxed text-[#e5e5e5]">
                                    {project.summary}
                                  </p>
                                </div>
                              }
                            />
                          </div>

                          <div className="mt-5 flex items-baseline justify-between gap-4">
                            <div className="min-w-0">
                              <div className="flex items-center gap-3 font-label text-[11px] font-normal uppercase tracking-[0.14em] text-[#c6c6c6]">
                                <span className="font-medium text-accent">
                                  {project.index}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="truncate">
                                  {project.category}
                                </span>
                              </div>
                              <h3 className="mt-1.5 truncate font-display text-2xl font-bold uppercase leading-[0.95] tracking-[-0.01em] text-[#ffffff] transition-colors group-hover:text-accent md:text-4xl lg:text-[42px]">
                                {project.title}
                              </h3>
                            </div>

                            <div className="flex shrink-0 items-center gap-3">
                              <span className="font-label text-[11px] font-normal uppercase tracking-[0.14em] text-[#c6c6c6]">
                                {project.year}
                              </span>
                              <span className="inline-flex items-center justify-center rounded-[500px] bg-[#343755] px-3 py-1.5 text-[#ffffff] transition-colors duration-300 group-hover:bg-accent">
                                <ArrowUpRight
                                  className="h-4 w-4"
                                  aria-hidden="true"
                                />
                              </span>
                            </div>
                          </div>
                        </button>
                      </TiltedCard>
                    </article>
                  );
                })
                )}
              </div>
              </div>
            </div>
      </div>

      <ProjectDrawer
        project={selectedProject}
        onClose={handleCloseDrawer}
        returnFocusRef={triggerRef}
      />
    </section>
  );
}
