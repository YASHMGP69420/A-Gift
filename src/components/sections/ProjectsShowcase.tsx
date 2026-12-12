import { useCallback, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PROJECTS } from '../../data/projects';
import type { ProjectItem } from '../../data/types';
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
      className="relative px-4 py-20 md:px-10 md:py-28 text-ink"
    >
      <div className="mx-auto max-w-7xl">
        <header className="mb-14 flex flex-col gap-4 border-b border-[rgba(250,248,245,0.14)] pb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-label text-xs font-semibold uppercase tracking-[0.2em] text-accent-soft">
              01 — CASE STUDIES
            </p>
            <SplitText
              as="h2"
              text="Selected Works"
              className="mt-3 font-display text-4xl font-normal tracking-tight text-ink md:text-6xl"
            />
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-ink/75">
            Editorial campaigns, runway films, and chromatic portrait studies
            calibrated to each commission&apos;s visual language.
          </p>
        </header>

        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-12">
          {PROJECTS.map((project, idx) => {
            const aspectClass =
              project.aspectRatio === '4:5' ? 'aspect-[4/5]' : 'aspect-[16/10]';
            const staggerClass = idx % 2 === 1 ? 'md:mt-16' : '';

            return (
              <article key={project.id} className={staggerClass}>
                <TiltedCard
                  data-cursor="VIEW"
                  className="rounded-xl overflow-hidden border border-[rgba(250,248,245,0.14)] transition-colors hover:border-accent-soft/60"
                >
                  <button
                    type="button"
                    onClick={(event) =>
                      handleOpenProject(project, event.currentTarget)
                    }
                    className="group block w-full min-h-[44px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft"
                  >
                    <div
                      className={`relative w-full overflow-hidden bg-glass/40 ${aspectClass}`}
                    >
                      <img
                        src={project.coverImage}
                        alt={project.coverAlt}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                    </div>

                    <div className="flex items-center justify-between gap-4 border-t border-[rgba(250,248,245,0.14)] bg-glass/70 px-5 py-4 backdrop-blur-md">
                      <div className="min-w-0">
                        <div className="flex items-center gap-3 font-label text-[11px] uppercase tracking-[0.18em] text-accent-soft">
                          <span>{project.index}</span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{project.category}</span>
                        </div>
                        <h3 className="mt-1 truncate font-display text-2xl font-normal text-ink">
                          {project.title}
                        </h3>
                      </div>

                      <div className="flex shrink-0 items-center gap-3">
                        <span className="font-label text-xs uppercase tracking-[0.14em] text-ink/70">
                          {project.year}
                        </span>
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(250,248,245,0.16)] text-ink transition-colors group-hover:border-accent-soft group-hover:text-accent-soft">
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
