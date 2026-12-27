import { useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ApiPlayground } from './ApiPlayground';
import { PathfindingDemo } from './PathfindingDemo';
import { SchemaExplorer } from './SchemaExplorer';

type LabTabId = 'api' | 'schema' | 'pathfinding';

const LAB_TABS: ReadonlyArray<{ id: LabTabId; label: string }> = [
  { id: 'api', label: 'API Playground' },
  { id: 'schema', label: 'Schema Explorer' },
  { id: 'pathfinding', label: 'Pathfinding' },
];

export function LabSection() {
  const [activeTab, setActiveTab] = useState<LabTabId>('api');
  const prefersReducedMotion = Boolean(useReducedMotion());

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const delta = event.key === 'ArrowRight' ? 1 : -1;
    const next = (index + delta + LAB_TABS.length) % LAB_TABS.length;
    setActiveTab(LAB_TABS[next]!.id);
  };

  return (
    <section
      id="lab"
      aria-labelledby="lab-heading"
      className="relative mx-auto flex max-w-[1440px] flex-col justify-center border-b border-[#4d4d4d] px-5 py-6 text-white md:px-10 md:py-7 lg:h-dvh lg:min-h-[600px] lg:max-h-[920px] lg:overflow-hidden lg:px-14"
    >
      <div className="mb-4 flex shrink-0 flex-col gap-3 lg:mb-5 lg:flex-row lg:items-end lg:justify-between">
        <header className="max-w-2xl">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h2
              id="lab-heading"
              className="font-display text-[clamp(34px,4.2vw,54px)] font-bold uppercase leading-[0.9] tracking-[-0.03em]"
            >
              Lab
            </h2>
            <p className="font-label text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
              Interactive Project Demos
            </p>
          </div>
          <p className="mt-1.5 font-sans text-sm leading-[1.5] text-[#c6c6c6]">
            Live browser previews from my work — test an API endpoint, trace database relations, or
            compare two search algorithms.
          </p>
        </header>

        <div
          role="tablist"
          aria-label="Lab demos"
          className="inline-flex w-fit shrink-0 flex-wrap items-center gap-1.5 rounded-full border border-[#4d4d4d] bg-[#0a0a0a] p-1"
        >
          {LAB_TABS.map((tab, index) => {
            const selected = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                id={`lab-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`lab-panel-${tab.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(event) => handleKeyDown(event, index)}
                className="relative rounded-full px-3.5 py-1.5 font-label text-xs font-semibold uppercase tracking-[0.16em] text-[#c6c6c6] transition-colors hover:text-white aria-selected:bg-white aria-selected:text-black"
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto lg:overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            id={`lab-panel-${activeTab}`}
            role="tabpanel"
            aria-labelledby={`lab-tab-${activeTab}`}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="h-full"
          >
            {activeTab === 'api' && <ApiPlayground embedded />}
            {activeTab === 'schema' && <SchemaExplorer embedded />}
            {activeTab === 'pathfinding' && <PathfindingDemo embedded />}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
