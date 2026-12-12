import { useCallback, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PROJECTS } from '../../data/projects';
import type { ProjectItem } from '../../data/types';
import { ShinyText } from '../react-bits/ShinyText';
import { SplitText } from '../react-bits/SplitText';
import { TiltedCard } from '../react-bits/TiltedCard';
import { ProjectDrawer } from './ProjectDrawer';

export function ProjectsShowcase() {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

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

  return (
    <section
      id="projects"
      aria-label="Selected Works"
      className="relative overflow-hidden px-4 py-28 md:px-10 md:py-36 text-[#ffffff]"
    >
      <div className="relative mx-auto max-w-7xl">
        <header className="mb-16 flex flex-col gap-4 border-b border-[#4d4d4d] pb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-label text-[11px] font-normal uppercase tracking-[0.2em]">
              <ShinyText text="01 — CASE STUDIES" />
            </p>
            <SplitText
              as="h2"
              text="Selected Works"
              className="mt-3 font-display text-[clamp(44px,7vw,112px)] font-bold uppercase tracking-[-0.03em] text-[#ffffff] leading-[0.9]"
            />
          </div>
          <p className="max-w-sm font-serif text-[16px] leading-[1.88] text-[#c6c6c6]">
            Editorial campaigns, runway films, and chromatic portrait studies
            calibrated to each commission&apos;s visual language.
          </p>
        </header>

        <div className="grid grid-cols-1 gap-14 md:grid-cols-2 md:gap-x-14 md:gap-y-20">
          {PROJECTS.map((project, idx) => {
            const aspectClass =
              project.aspectRatio === '4:5' ? 'aspect-[4/5]' : 'aspect-[16/10]';
            const staggerClass = idx % 2 === 1 ? 'md:mt-16 md:pt-10' : '';

            return (
              <article key={project.id} className={staggerClass}>
                <TiltedCard
                  data-cursor={project.title}
                  className="overflow-visible rounded-[12px]"
                >
                  <button
                    type="button"
                    onClick={(event) =>
                      handleOpenProject(project, event.currentTarget)
                    }
                    className="group block w-full min-h-[44px] rounded-[12px] border border-[#4d4d4d] bg-black/50 backdrop-blur-[4px] px-[28px] py-6 text-left transition-[opacity,transform,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-white/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <div
                      className={`relative w-full overflow-hidden rounded-[12px] border border-[#4d4d4d]/60 bg-black ${aspectClass}`}
                    >
                      <img
                        src={project.coverImage}
                        alt={project.coverAlt}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                    </div>

                    <div className="mt-5 flex items-baseline justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-3 font-label text-[11px] font-normal uppercase tracking-[0.14em] text-[#c6c6c6]">
                          <span className="text-accent font-medium">{project.index}</span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{project.category}</span>
                        </div>
                        <h3 className="mt-1.5 truncate font-display text-2xl md:text-4xl font-bold uppercase tracking-[-0.01em] leading-[0.95] text-[#ffffff] group-hover:text-accent transition-colors">
                          {project.title}
                        </h3>
                      </div>

                      <div className="flex shrink-0 items-center gap-3">
                        <span className="font-label text-[11px] font-normal uppercase tracking-[0.14em] text-[#c6c6c6]">
                          {project.year}
                        </span>
                        <span className="inline-flex items-center justify-center rounded-[500px] bg-[#343755] group-hover:bg-accent text-[#ffffff] px-3 py-1.5 transition-colors duration-300">
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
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

      <ProjectDrawer
        project={selectedProject}
        onClose={handleCloseDrawer}
        returnFocusRef={triggerRef}
      />
    </section>
  );
}
