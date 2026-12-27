import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowUpRight, Send } from 'lucide-react';
import {
  MISSING_WAREHOUSE_ID,
  SAMPLE_WAREHOUSES,
  runQuote,
  type PricingPlan,
  type QuoteRequest,
  type QuoteResponse,
} from '../../data/apiPlayground';

const PLANS: PricingPlan[] = ['daily', 'weekly', 'monthly'];
const STATUS_TEXT = { 200: 'OK', 400: 'Bad Request', 404: 'Not Found' } as const;

function isoDaysFromNow(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const FIELD =
  'mt-2 w-full rounded-lg border border-[#4d4d4d] bg-black px-3 py-2.5 font-sans text-sm font-normal normal-case tracking-normal text-white [color-scheme:dark] focus-visible:border-accent focus-visible:outline-none';
const LABEL = 'block font-label text-[11px] font-semibold uppercase tracking-[0.18em] text-[#c6c6c6]';

function Panel({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <div className="min-w-0 rounded-2xl border border-[#4d4d4d] bg-[#0a0a0a]">
      <div className="flex items-center justify-between gap-3 border-b border-[#4d4d4d] px-4 py-3">
        <span className={LABEL}>{title}</span>
        {aside}
      </div>
      {children}
    </div>
  );
}

export function ApiPlayground({ embedded = false }: { embedded?: boolean } = {}) {
  const [request, setRequest] = useState<QuoteRequest>(() => ({
    warehouse_id: 1,
    pricing_plan: 'weekly',
    start_date: isoDaysFromNow(7),
    end_date: isoDaysFromNow(20),
    requested_sqft: 240,
  }));
  const [response, setResponse] = useState<(QuoteResponse & { ms: number }) | null>(null);
  const [sending, setSending] = useState(false);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const update = (patch: Partial<QuoteRequest>) => {
    window.clearTimeout(timer.current);
    setSending(false);
    setResponse(null);
    setRequest((prev) => ({ ...prev, ...patch }));
  };

  const send = () => {
    const ms = 180 + Math.round(Math.random() * 220);
    setSending(true);
    setResponse(null);
    timer.current = window.setTimeout(() => {
      setSending(false);
      setResponse({ ...runQuote(request), ms });
    }, ms);
  };

  const content = (
    <>
      {embedded ? (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center rounded-full border border-accent/60 bg-white/5 px-2.5 py-0.5 font-label text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
              Used in · MicroHub
            </span>
            <p className="font-sans text-xs leading-snug text-[#c6c6c6] sm:text-sm">
              Quote endpoint from my micro-warehouse booking platform, running in your browser on
              sample listings.
            </p>
          </div>
          <a
            href="https://github.com/sipra32/microhub"
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-1 font-label text-[11px] font-semibold uppercase tracking-[0.18em] text-white underline-offset-4 hover:underline"
          >
            Source code <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      ) : (
        <header className="mb-8 max-w-2xl">
          <p className="font-label text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            Try the backend
          </p>
          <h2 className="mt-3 font-display text-[clamp(36px,5vw,64px)] font-bold uppercase leading-[0.95] tracking-[-0.02em]">
            API Playground
          </h2>
          <p className="mt-4 font-sans text-base leading-[1.75] text-[#c6c6c6]">
            The quote endpoint from MicroHub, my micro-warehouse booking platform. Change the
            request and send it. It runs in your browser on sample listings, using the same pricing
            rules.
          </p>
          <a
            href="https://github.com/sipra32/microhub"
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-1 font-label text-xs font-semibold uppercase tracking-[0.18em] text-white underline-offset-4 hover:underline"
          >
            Source code <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </header>
      )}

      <div className={`grid lg:grid-cols-2 ${embedded ? 'gap-3' : 'gap-4'}`}>
        <Panel
          title="Request"
          aside={<code className="truncate text-xs text-accent">POST /api/bookings/quote</code>}
        >
          <form
            className={`grid sm:grid-cols-2 ${embedded ? 'gap-2.5 p-3' : 'gap-4 p-4'}`}
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <label className={`${LABEL} sm:col-span-2`}>
              Listing
              <select
                className={`${FIELD} ${embedded ? 'mt-1 py-1.5 text-xs' : ''}`}
                value={request.warehouse_id}
                onChange={(e) => update({ warehouse_id: Number(e.target.value) })}
              >
                {SAMPLE_WAREHOUSES.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.id} · {w.name} ({w.totalSqft} sq ft)
                  </option>
                ))}
                <option value={MISSING_WAREHOUSE_ID}>
                  {MISSING_WAREHOUSE_ID} · a listing that doesn’t exist
                </option>
              </select>
            </label>

            <fieldset className="sm:col-span-2">
              <legend className={LABEL}>Plan</legend>
              <div className={`grid grid-cols-3 gap-2 ${embedded ? 'mt-1' : 'mt-2'}`}>
                {PLANS.map((plan) => (
                  <button
                    key={plan}
                    type="button"
                    aria-pressed={request.pricing_plan === plan}
                    onClick={() => update({ pricing_plan: plan })}
                    className={`rounded-lg border border-[#4d4d4d] px-3 font-sans capitalize text-[#c6c6c6] transition-colors aria-pressed:border-accent aria-pressed:bg-white/10 aria-pressed:text-white ${embedded ? 'py-1.5 text-xs' : 'py-2 text-sm'}`}
                  >
                    {plan}
                  </button>
                ))}
              </div>
            </fieldset>

            <label className={LABEL}>
              Start date
              <input
                type="date"
                className={`${FIELD} ${embedded ? 'mt-1 py-1.5 text-xs' : ''}`}
                value={request.start_date}
                onChange={(e) => update({ start_date: e.target.value })}
              />
            </label>
            <label className={LABEL}>
              End date
              <input
                type="date"
                className={`${FIELD} ${embedded ? 'mt-1 py-1.5 text-xs' : ''}`}
                value={request.end_date}
                onChange={(e) => update({ end_date: e.target.value })}
              />
            </label>

            <label className={`${LABEL} sm:col-span-2`}>
              Space needed: {request.requested_sqft} sq ft
              <input
                type="range"
                min={40}
                max={620}
                step={20}
                className={`${embedded ? 'mt-1.5' : 'mt-3'} w-full accent-[var(--accent-primary)]`}
                value={request.requested_sqft}
                onChange={(e) => update({ requested_sqft: Number(e.target.value) })}
              />
            </label>

            <button
              type="submit"
              disabled={sending}
              className={`inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 font-label text-sm font-bold uppercase tracking-[0.18em] text-black disabled:opacity-60 sm:col-span-2 ${embedded ? 'py-2' : 'py-3'}`}
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              {sending ? 'Sending…' : 'Send request'}
            </button>
          </form>
        </Panel>

        <div className={`grid min-w-0 content-start ${embedded ? 'gap-3' : 'gap-4'}`}>
          <Panel title="Request body">
            <pre className={`overflow-auto font-mono leading-relaxed text-[#c6c6c6] ${embedded ? 'max-h-[168px] p-3 text-xs' : 'p-4 text-[13px]'}`}>
              {JSON.stringify(request, null, 2)}
            </pre>
          </Panel>
          <Panel
            title="Response"
            aside={
              response && (
                <span
                  className={`font-mono text-xs ${response.status === 200 ? 'text-emerald-300' : 'text-rose-300'}`}
                >
                  {response.status} {STATUS_TEXT[response.status]} · {response.ms} ms (simulated)
                </span>
              )
            }
          >
            <pre
              aria-live="polite"
              className={`overflow-auto font-mono leading-relaxed text-white ${embedded ? 'min-h-[7rem] max-h-[175px] p-3 text-xs' : 'min-h-[9.5rem] p-4 text-[13px]'}`}
            >
              {response
                ? JSON.stringify(response.body, null, 2)
                : sending
                  ? 'Waiting for response…'
                  : 'Press “Send request”.'}
            </pre>
          </Panel>
        </div>
      </div>
    </>
  );

  if (embedded) {
    return <div>{content}</div>;
  }

  return (
    <section
      id="api-playground"
      aria-label="API Playground"
      className="relative mx-auto max-w-[1440px] border-b border-[#4d4d4d] px-5 py-12 text-white md:px-10 md:py-16 lg:px-14"
    >
      {content}
    </section>
  );
}
