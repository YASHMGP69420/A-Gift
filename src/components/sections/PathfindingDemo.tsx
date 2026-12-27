import { useEffect, useMemo, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { Bike, Play, RotateCcw, Shuffle, Warehouse } from 'lucide-react';
import {
  COLS,
  ROWS,
  generateRandomWalls,
  search,
  type Algorithm,
} from '../../services/pathfinding';

const START = 4 * COLS + 1;
const GOAL = 4 * COLS + (COLS - 2);
const NAMES: Record<Algorithm, string> = { bfs: 'Breadth-first', astar: 'A*' };
const BUTTON =
  'inline-flex items-center gap-2 rounded-full border border-[#4d4d4d] px-4 py-2 font-label text-xs font-semibold uppercase tracking-[0.18em] text-[#c6c6c6] transition-colors aria-pressed:border-accent aria-pressed:bg-white/10 aria-pressed:text-white';

export function PathfindingDemo({ embedded = false }: { embedded?: boolean } = {}) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [algorithm, setAlgorithm] = useState<Algorithm>('astar');
  const [walls, setWalls] = useState(() => generateRandomWalls(START, GOAL));
  /** Frames shown so far; null before the first run. */
  const [step, setStep] = useState<number | null>(null);

  const result = useMemo(() => search(algorithm, START, GOAL, walls), [algorithm, walls]);
  const total = result.visited.length + result.path.length;
  const running = step !== null && step < total;
  const finished = step !== null && step >= total;

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setStep((s) => (s === null ? s : s + 1)), 20);
    return () => window.clearTimeout(timer);
  }, [running, step]);

  const explored = new Set(result.visited.slice(0, step ?? 0));
  const route = new Set(result.path.slice(0, Math.max(0, (step ?? 0) - result.visited.length)));

  const toggleWall = (cell: number) => {
    setStep(null);
    setWalls((prev) => {
      const next = new Set(prev);
      if (!next.delete(cell)) next.add(cell);
      return next;
    });
  };

  const content = (
    <>
      {embedded ? (
        <div className="mb-3 flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center rounded-full border border-accent/60 bg-white/5 px-2.5 py-0.5 font-label text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
            Inspired by · MicroHub
          </span>
          <p className="font-sans text-xs leading-snug text-[#c6c6c6] sm:text-sm">
            Rider-to-warehouse routing demo. Tap squares to toggle walls, then compare Breadth-first
            and A*.
          </p>
        </div>
      ) : (
        <header className="mb-8 max-w-2xl">
          <p className="font-label text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            Algorithms, visualised
          </p>
          <h2 className="mt-3 font-display text-[clamp(36px,5vw,64px)] font-bold uppercase leading-[0.95] tracking-[-0.02em]">
            Pathfinding
          </h2>
          <p className="mt-4 font-sans text-base leading-[1.75] text-[#c6c6c6]">
            Get the rider to the warehouse. Tap squares to add or remove walls, then compare how the
            two searches explore the grid.
          </p>
        </header>
      )}

      <div className={embedded ? 'grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start' : 'max-w-2xl'}>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            {(Object.keys(NAMES) as Algorithm[]).map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={algorithm === key}
                onClick={() => {
                  setAlgorithm(key);
                  setStep(null);
                }}
                className={BUTTON}
              >
                {NAMES[key]}
              </button>
            ))}
            <button
              type="button"
              disabled={running}
              onClick={() => setStep(prefersReducedMotion ? total : 1)}
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 font-label text-xs font-bold uppercase tracking-[0.18em] text-black disabled:opacity-60"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" /> Run
            </button>
            <button
              type="button"
              onClick={() => {
                setStep(null);
                setWalls(generateRandomWalls(START, GOAL));
              }}
              className={BUTTON}
            >
              <Shuffle className="h-3.5 w-3.5" aria-hidden="true" /> New maze
            </button>
            <button
              type="button"
              onClick={() => {
                setStep(null);
                setWalls(new Set());
              }}
              className={BUTTON}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Clear walls
            </button>
          </div>

          <div
            className={`grid gap-1 ${embedded ? 'mt-3 w-full' : 'mt-4'}`}
            style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: COLS * ROWS }, (_, cell) => {
              const fixed = cell === START || cell === GOAL;
              const state = fixed
                ? 'end'
                : walls.has(cell)
                  ? 'wall'
                  : route.has(cell)
                    ? 'route'
                    : explored.has(cell)
                      ? 'explored'
                      : 'empty';
              return (
                <button
                  key={cell}
                  type="button"
                  data-state={state}
                  disabled={fixed}
                  onClick={() => toggleWall(cell)}
                  aria-label={
                    cell === START
                      ? 'Rider'
                      : cell === GOAL
                        ? 'Warehouse'
                        : `Row ${Math.floor(cell / COLS) + 1}, column ${(cell % COLS) + 1}: ${state}`
                  }
                  className="flex aspect-square items-center justify-center rounded-md border border-[#333] bg-[#0a0a0a] data-[state=end]:border-white data-[state=end]:bg-white data-[state=end]:text-black data-[state=explored]:border-[#555] data-[state=explored]:bg-[#2a2a2a] data-[state=route]:border-accent data-[state=route]:bg-accent data-[state=wall]:border-[#c6c6c6] data-[state=wall]:bg-[#c6c6c6]"
                >
                  {cell === START && <Bike className="h-3/5 w-3/5" aria-hidden="true" />}
                  {cell === GOAL && <Warehouse className="h-3/5 w-3/5" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>

        <div
          className={
            embedded
              ? 'rounded-2xl border border-[#4d4d4d] bg-[#0a0a0a] p-5 lg:mt-[52px]'
              : 'mt-4'
          }
        >
          {embedded && (
            <p className="font-label text-[11px] font-semibold uppercase tracking-[0.2em] text-accent">
              Status
            </p>
          )}
          <p
            aria-live="polite"
            className={embedded ? 'mt-2 font-sans text-sm leading-relaxed text-[#c6c6c6]' : 'font-sans text-sm text-[#c6c6c6]'}
          >
            {!finished
              ? running
                ? 'Searching…'
                : 'Press Run to start.'
              : result.path.length
                ? `${NAMES[algorithm]} explored ${result.visited.length} squares and found a ${result.path.length - 1}-step route.`
                : `${NAMES[algorithm]} explored ${result.visited.length} squares. The warehouse is walled off.`}
          </p>
          {embedded && (
            <ul className="mt-5 space-y-2.5 border-t border-[#4d4d4d] pt-4 font-label text-[11px] uppercase tracking-[0.16em] text-[#c6c6c6]">
              <li className="flex items-center gap-2.5">
                <span className="h-3 w-3 rounded-sm bg-white" aria-hidden="true" />
                Rider &amp; Warehouse
              </li>
              <li className="flex items-center gap-2.5">
                <span className="h-3 w-3 rounded-sm bg-[#c6c6c6]" aria-hidden="true" />
                Wall (click to toggle)
              </li>
              <li className="flex items-center gap-2.5">
                <span className="h-3 w-3 rounded-sm border border-[#555] bg-[#2a2a2a]" aria-hidden="true" />
                Explored
              </li>
              <li className="flex items-center gap-2.5">
                <span className="h-3 w-3 rounded-sm bg-accent" aria-hidden="true" />
                Shortest path
              </li>
            </ul>
          )}
        </div>
      </div>
    </>
  );

  if (embedded) {
    return <div>{content}</div>;
  }

  return (
    <section
      id="pathfinding"
      aria-label="Pathfinding"
      className="relative mx-auto max-w-[1440px] border-b border-[#4d4d4d] px-5 py-12 text-white md:px-10 md:py-16 lg:px-14"
    >
      {content}
    </section>
  );
}
