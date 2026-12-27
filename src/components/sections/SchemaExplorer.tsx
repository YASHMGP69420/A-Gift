import { useLayoutEffect, useRef, useState } from 'react';
import { SCHEMA_TABLES, type SchemaColumn, type TableName } from '../../data/schema';

const RELATIONS = SCHEMA_TABLES.flatMap((table) =>
  table.columns
    .filter((c) => c.ref)
    .map((c) => ({ from: table.name, column: c.name, to: c.ref as TableName })),
);

/** Columns shown before "Show all columns"; keys are always shown. */
const PREVIEW: Record<TableName, string[]> = {
  users: ['name', 'email', 'role', 'password_hash'],
  warehouses: ['name', 'city', 'available_sqft', 'price_weekly', 'verification_status'],
  bookings: ['pricing_plan', 'start_date', 'total_amount', 'status', 'payment_status'],
};

const NOTES: Record<TableName, string> = {
  users: 'Store owners, businesses and admins',
  warehouses: 'Listings with capacity and prices',
  bookings: 'One business renting space in one listing',
};

const isVisible = (table: TableName, c: SchemaColumn) =>
  Boolean(c.pk || c.ref) || PREVIEW[table].includes(c.name);

export function SchemaExplorer({ embedded = false }: { embedded?: boolean } = {}) {
  const [selected, setSelected] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const [path, setPath] = useState('');
  const boardRef = useRef<HTMLDivElement | null>(null);
  const relation = RELATIONS[selected]!;

  // Route the selected relation through the gaps between cards (side-by-side layout only).
  useLayoutEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    const draw = () => {
      const fromRow = board.querySelector(`[data-col="${relation.from}.${relation.column}"]`);
      const toRow = board.querySelector(`[data-col="${relation.to}.id"]`);
      if (!fromRow || !toRow) return;
      const origin = board.getBoundingClientRect();
      const a = fromRow.getBoundingClientRect();
      const b = toRow.getBoundingClientRect();
      // The target table always sits to the left of the referencing one.
      if (b.right > a.left) {
        setPath('');
        return;
      }
      const ax = a.left - origin.left;
      const ay = a.top + a.height / 2 - origin.top;
      const bx = b.right - origin.left;
      const by = b.top + b.height / 2 - origin.top;
      const outX = ax - 20;
      const inX = bx + 20;
      setPath(
        ax - bx <= 64
          ? `M${ax} ${ay}H${(ax + bx) / 2}V${by}H${bx}`
          : // Skips a table, so go over the top of it.
            `M${ax} ${ay}H${outX}V12H${inX}V${by}H${bx}`,
      );
    };
    draw();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(draw);
    observer.observe(board);
    return () => observer.disconnect();
  }, [relation, showAll]);

  const content = (
    <>
      {embedded ? (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center rounded-full border border-accent/60 bg-white/5 px-2.5 py-0.5 font-label text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
              Used in · MicroHub
            </span>
            <p className="font-sans text-xs leading-snug text-[#c6c6c6] sm:text-sm">
              Three SQLite tables powering MicroHub. Pick a foreign key to see which rows it
              connects.
            </p>
          </div>
          <button
            type="button"
            aria-pressed={showAll}
            onClick={() => setShowAll((v) => !v)}
            className="shrink-0 font-label text-[11px] font-semibold uppercase tracking-[0.18em] text-white underline-offset-4 hover:underline"
          >
            {showAll ? 'Show fewer columns' : 'Show all columns'}
          </button>
        </div>
      ) : (
        <header className="mb-8 max-w-2xl">
          <p className="font-label text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            Behind the endpoint
          </p>
          <h2 className="mt-3 font-display text-[clamp(36px,5vw,64px)] font-bold uppercase leading-[0.95] tracking-[-0.02em]">
            Database Schema
          </h2>
          <p className="mt-4 font-sans text-base leading-[1.75] text-[#c6c6c6]">
            MicroHub’s three SQLite tables. Pick a foreign key to see which rows it connects.
          </p>
        </header>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {RELATIONS.map((r, i) => (
          <button
            key={`${r.from}.${r.column}`}
            type="button"
            aria-pressed={i === selected}
            onClick={() => setSelected(i)}
            className={`rounded-full border border-[#4d4d4d] font-mono text-xs text-[#c6c6c6] transition-colors aria-pressed:border-accent aria-pressed:bg-white/10 aria-pressed:text-white ${embedded ? 'px-3 py-1.5' : 'px-4 py-2'}`}
          >
            {r.from}.{r.column} → {r.to}.id
          </button>
        ))}
      </div>
      <p aria-live="polite" className={`font-sans text-[#c6c6c6] ${embedded ? 'mt-2 text-xs sm:text-sm' : 'mt-3 text-sm'}`}>
        Each row in {relation.from} points to one row in {relation.to}. Deleting that row also
        deletes the {relation.from} rows that point to it.
      </p>

      <div
        ref={boardRef}
        className={`relative grid items-start lg:grid-cols-3 lg:gap-12 ${embedded ? 'mt-2.5 gap-3 lg:pt-4' : 'mt-4 gap-4 lg:pt-6'}`}
      >
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 hidden h-full w-full overflow-visible lg:block"
        >
          <path d={path} fill="none" stroke="var(--accent-primary)" strokeWidth={2} />
        </svg>
        {SCHEMA_TABLES.map((table) => {
          const columns = showAll
            ? table.columns
            : table.columns.filter((c) => isVisible(table.name, c));
          const hidden = table.columns.length - columns.length;
          const involved = table.name === relation.from || table.name === relation.to;
          return (
            <div
              key={table.name}
              className={`min-w-0 rounded-2xl border bg-[#0a0a0a] ${involved ? 'border-accent' : 'border-[#4d4d4d]'}`}
            >
              <div className={`border-b border-[#4d4d4d] px-4 ${embedded ? 'py-2' : 'py-3'}`}>
                <h3 className="font-mono text-sm font-bold">{table.name}</h3>
                <p className="mt-0.5 font-sans text-xs text-[#999999]">{NOTES[table.name]}</p>
              </div>
              <ul className={`font-mono text-xs ${embedded ? 'max-h-[265px] overflow-y-auto py-1' : 'py-2'}`}>
                {columns.map((c) => {
                  const active =
                    (table.name === relation.from && c.name === relation.column) ||
                    (table.name === relation.to && c.name === 'id');
                  return (
                    <li
                      key={c.name}
                      data-col={`${table.name}.${c.name}`}
                      data-active={active || undefined}
                      className={`flex items-center justify-between gap-3 px-4 text-[#c6c6c6] data-[active]:bg-white/10 data-[active]:text-white ${embedded ? 'py-1' : 'py-1.5'}`}
                    >
                      <span className="truncate">{c.name}</span>
                      <span className="shrink-0 text-[#808080]">
                        {c.pk ? 'PK · ' : c.ref ? 'FK · ' : c.unique ? 'unique · ' : ''}
                        {c.type}
                      </span>
                    </li>
                  );
                })}
              </ul>
              {hidden > 0 && (
                <p className={`px-4 font-sans text-xs text-[#808080] ${embedded ? 'pb-2' : 'pb-3'}`}>
                  + {hidden} more columns
                </p>
              )}
            </div>
          );
        })}
      </div>

      {!embedded && (
        <button
          type="button"
          aria-pressed={showAll}
          onClick={() => setShowAll((v) => !v)}
          className="mt-5 font-label text-xs font-semibold uppercase tracking-[0.18em] underline-offset-4 hover:underline"
        >
          {showAll ? 'Show fewer columns' : 'Show all columns'}
        </button>
      )}
    </>
  );

  if (embedded) {
    return <div>{content}</div>;
  }

  return (
    <section
      id="schema-explorer"
      aria-label="Database Schema"
      className="relative mx-auto max-w-[1440px] border-b border-[#4d4d4d] px-5 py-12 text-white md:px-10 md:py-16 lg:px-14"
    >
      {content}
    </section>
  );
}
