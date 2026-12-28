import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { GooeyNav, type GooeyNavItem } from '../react-bits/GooeyNav';
import { ApiPlayground } from './ApiPlayground';
import { PathfindingDemo } from './PathfindingDemo';
import { SchemaExplorer } from './SchemaExplorer';
import { SosSimulator } from './SosSimulator';

type LabTabId = 'api' | 'schema' | 'pathfinding' | 'sos';

const LAB_TABS: ReadonlyArray<{ id: LabTabId; label: string }> = [
  { id: 'api', label: 'API Playground' },
  { id: 'schema', label: 'Schema Explorer' },
  { id: 'pathfinding', label: 'Pathfinding' },
  { id: 'sos', label: 'SOS Simulator' },
];

export function LabSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const activeTab = LAB_TABS[activeIndex]?.id ?? 'api';

  const navItems: GooeyNavItem[] = useMemo(
    () =>
      LAB_TABS.map((tab) => ({
        label: tab.label,
        ariaLabel: `Show ${tab.label}`,
      })),
    [],
  );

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
            Live browser previews from my work — test an API endpoint, trace database relations,
            compare search algorithms, or simulate an SOS dispatch.
          </p>
        </header>

        <div className="w-full max-w-full shrink-0 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:w-auto lg:overflow-visible lg:pb-0">
          <GooeyNav
            items={navItems}
            activeIndex={activeIndex}
            onChange={(index) => setActiveIndex(index)}
            theme="dark"
            color="#f4f4f5"
            activeTextColor="#09090b"
            size="sm"
            frame
            animationTime={520}
            particleCount={12}
            spread={42}
            gooeyness={0.55}
            wobble={0.45}
            ariaLabel="Lab demos"
            className="[&_.gooey-nav__list]:!flex-nowrap [&_.gooey-nav__list]:!gap-0.5 sm:[&_.gooey-nav__list]:!gap-1"
            itemClassName="!font-label !px-2.5 !py-1.5 !text-[10.5px] !font-semibold !uppercase !tracking-[0.08em] sm:!px-3 sm:!py-1.5 sm:!text-xs sm:!tracking-[0.14em]"
          />
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto lg:overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            id={`lab-panel-${activeTab}`}
            role="tabpanel"
            aria-label={LAB_TABS[activeIndex]?.label}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="h-full"
          >
            {activeTab === 'api' && <ApiPlayground embedded />}
            {activeTab === 'schema' && <SchemaExplorer embedded />}
            {activeTab === 'pathfinding' && <PathfindingDemo embedded />}
            {activeTab === 'sos' && <SosSimulator embedded />}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
