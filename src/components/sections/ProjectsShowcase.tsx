import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { PROJECTS } from '../../data/projects';
import type { ProjectItem } from '../../data/types';
import { DecryptedText } from '../react-bits/DecryptedText';
import { FlowingMenu, type FlowingMenuItem } from '../react-bits/FlowingMenu';
import { PixelTransition } from '../react-bits/PixelTransition';
import { ShinyText } from '../react-bits/ShinyText';
import { SplitText } from '../react-bits/SplitText';
import { TiltedCard } from '../react-bits/TiltedCard';
import { ProjectDrawer } from './ProjectDrawer';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const DESKTOP_MEDIA_QUERY = '(min-width: 768px)';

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
  const isDesktop = useIsDesktop();

  const [viewMode, setViewMode] = useState<'stage' | 'index'>('stage');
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
  }, [activeCategory, viewMode]);

  const triggerRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const isDesktopStage =
    isDesktop && !prefersReducedMotion && viewMode === 'stage';

  useEffect(() => {
    if (
      !isDesktopStage ||
      filteredProjects.length <= 1 ||
      !stageRef.current ||
      !trackRef.current
    ) {
      return;
    }

    const stage = stageRef.current;
    const track = trackRef.current;

    const getDistance = () => Math.max(0, track.scrollWidth - stage.clientWidth);

    const ctx = gsap.context(() => {
      gsap.to(track, {
        x: () => -getDistance(),
        ease: 'none',
        scrollTrigger: {
          trigger: stage,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          refreshPriority: 0,
          scrub: 0.85,
          start: 'top top',
          end: () => `+=${Math.max(getDistance(), window.innerHeight * 0.9)}`,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const progress = Math.max(0, Math.min(1, self.progress));
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${Math.max(0.08, progress)})`;
            }
            const maxIdx = Math.max(0, filteredProjects.length - 1);
            const nextIndex = Math.min(
              maxIdx,
              Math.round(progress * maxIdx),
            );
            setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));
          },
        },
      });
    }, stageRef);

    return () => {
      ctx.revert();
      ScrollTrigger.refresh();
    };
  }, [activeCategory, filteredProjects.length, isDesktopStage]);

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(rafId);
  }, [activeCategory, viewMode]);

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

  const flowingItems: FlowingMenuItem[] = useMemo(
    () =>
      filteredProjects.map((project) => ({
        id: project.id,
        index: project.index,
        title: project.title,
        category: project.category,
        year: project.year,
        image: project.coverImage,
        imageAlt: project.coverAlt,
      })),
    [filteredProjects],
  );

  const handleSelectFlowingItem = useCallback(
    (item: FlowingMenuItem, triggerElement: HTMLElement) => {
      const matched = PROJECTS.find((p) => p.id === item.id);
      if (matched) {
        handleOpenProject(matched, triggerElement);
      }
    },
    [handleOpenProject],
  );

  const formattedCurrent = String(activeIndex + 1).padStart(2, '0');
  const formattedTotal = String(filteredProjects.length).padStart(2, '0');

  return (
    <section
      id="projects"
      aria-label="Selected Works"
      className="relative z-10 overflow-hidden border-t border-[#4d4d4d] bg-black px-5 py-12 text-[#ffffff] md:px-10 md:py-16 lg:px-14"
    >
      <div className="relative mx-auto max-w-[1440px]">
        <header className="mb-6 flex flex-col gap-6 border-b border-[#4d4d4d] pb-6 md:mb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-label text-[11px] font-normal uppercase tracking-[0.2em]">
              <ShinyText text="01 — CASE STUDIES" />
            </p>
            <SplitText
              as="h2"
              text="Selected Works"
              className="mt-3 font-display text-[clamp(44px,7vw,112px)] font-bold uppercase leading-[0.9] tracking-[-0.03em] text-[#ffffff]"
            />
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
                      className={`relative min-h-[34px] rounded-[500px] border border-[#4d4d4d] px-3 py-1 font-label text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors ${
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

              <div
                role="group"
                aria-label="Projects view mode"
                className="inline-flex items-center rounded-[500px] border border-[#4d4d4d] bg-black/60 p-1"
              >
                <button
                  type="button"
                  aria-pressed={viewMode === 'stage'}
                  onClick={() => setViewMode('stage')}
                  className={`min-h-[36px] rounded-[500px] px-4 py-1.5 font-label text-[11px] font-normal uppercase tracking-[0.16em] transition-colors ${
                    viewMode === 'stage'
                      ? 'bg-[#343755] text-[#ffffff]'
                      : 'text-[#c6c6c6] hover:text-[#ffffff]'
                  }`}
                >
                  Scroll Stage
                </button>
                <button
                  type="button"
                  aria-pressed={viewMode === 'index'}
                  onClick={() => setViewMode('index')}
                  className={`min-h-[36px] rounded-[500px] px-4 py-1.5 font-label text-[11px] font-normal uppercase tracking-[0.16em] transition-colors ${
                    viewMode === 'index'
                      ? 'bg-[#343755] text-[#ffffff]'
                      : 'text-[#c6c6c6] hover:text-[#ffffff]'
                  }`}
                >
                  Flowing Index
                </button>
              </div>
            </div>
          </div>
        </header>

        {viewMode === 'stage' ? (
          <>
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

            <div
              ref={stageRef}
              data-testid="projects-scroll-stage"
              onScroll={handleSnapRailScroll}
              className={
                isDesktopStage
                  ? 'flex min-h-[100dvh] flex-col justify-center overflow-hidden pt-20 pb-8'
                  : 'flex overflow-x-auto snap-x snap-mandatory pb-6'
              }
            >
              <div
                ref={trackRef}
                className="flex w-max items-center gap-6 md:gap-10 will-change-transform"
              >
                {filteredProjects.map((project) => {
                  const isPortrait = project.aspectRatio === '4:5';
                  const aspectClass = isPortrait
                    ? 'aspect-[4/5]'
                    : 'aspect-[16/10]';
                  const widthClass = isPortrait
                    ? 'w-[80vw] sm:w-[62vw] md:w-[36vw] lg:w-[30vw]'
                    : 'w-[86vw] sm:w-[70vw] md:w-[48vw] lg:w-[40vw]';

                  return (
                    <article
                      key={project.id}
                      className={`snap-center shrink-0 ${widthClass}`}
                    >
                      <TiltedCard
                        data-cursor={project.title}
                        className="overflow-visible rounded-[12px]"
                      >
                        <button
                          type="button"
                          onClick={(event) =>
                            handleOpenProject(project, event.currentTarget)
                          }
                          className="group block min-h-[44px] w-full rounded-[12px] border border-[#4d4d4d] bg-black/50 px-[28px] py-5 text-left transition-[opacity,transform,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-white/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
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
                                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                                />
                              }
                              secondContent={
                                <div className="flex h-full w-full flex-col justify-end bg-gradient-to-t from-black/90 via-black/55 to-transparent p-5">
                                  <span className="font-label text-[10px] font-semibold uppercase tracking-[0.2em] text-accent-soft">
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
                })}
              </div>
            </div>
          </>
        ) : (
          <FlowingMenu
            items={flowingItems}
            onSelect={handleSelectFlowingItem}
          />
        )}
      </div>

      <ProjectDrawer
        project={selectedProject}
        onClose={handleCloseDrawer}
        returnFocusRef={triggerRef}
      />
    </section>
  );
}
