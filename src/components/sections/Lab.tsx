import { lazy, Suspense, useState, type KeyboardEvent } from 'react';

const TABS = [
  { id: 'api', label: 'API', Demo: lazy(() => import('./ApiPlayground').then((m) => ({ default: m.ApiPlayground }))) },
  { id: 'schema', label: 'Schema', Demo: lazy(() => import('./SchemaExplorer').then((m) => ({ default: m.SchemaExplorer }))) },
  { id: 'path', label: 'Pathfinding', Demo: lazy(() => import('./PathfindingDemo').then((m) => ({ default: m.PathfindingDemo }))) },
  { id: 'sos', label: 'SOS', Demo: lazy(() => import('./SosSimulator').then((m) => ({ default: m.SosSimulator }))) },
];

/** One section for all the interactive demos; only the chosen one is mounted. */
export function Lab() {
  const [active, setActive] = useState(0);
  const { id, Demo } = TABS[active]!;

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!move) return;
    e.preventDefault();
    const next = (active + move + TABS.length) % TABS.length;
    setActive(next);
    document.getElementById(`lab-tab-${TABS[next]!.id}`)?.focus();
  };

  return (
    <div id="lab" className="border-b border-[#4d4d4d]">
      <div
        role="tablist"
        aria-label="Lab demos"
        onKeyDown={onKeyDown}
        className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-2 px-5 pt-10 md:px-10 lg:px-14"
      >
        <span className="mr-2 font-display text-2xl font-bold uppercase text-white">Lab</span>
        {TABS.map((tab, i) => (
          <button
            key={tab.id}
            id={`lab-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={i === active}
            aria-controls="lab-panel"
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className="rounded-full border border-[#4d4d4d] px-4 py-2 font-label text-xs font-semibold uppercase tracking-[0.18em] text-[#c6c6c6] aria-selected:border-accent aria-selected:bg-white/10 aria-selected:text-white"
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div
        id="lab-panel"
        role="tabpanel"
        aria-labelledby={`lab-tab-${id}`}
        className="min-h-[640px] [&>section]:border-b-0"
      >
        <Suspense fallback={null}>
          <Demo />
        </Suspense>
      </div>
    </div>
  );
}
