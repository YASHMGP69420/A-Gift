import { useEffect, useRef, useState } from 'react';
import {
  DURATION_MS,
  RANKED_VOLUNTEERS,
  SENDER,
  STATUSES,
  frameAt,
  timelineFor,
  type Point,
} from '../../services/sosSimulation';

const HOLD_MS = 1200;
const TICK_MS = 100;
/** Puts the sender in the middle of a 320 x 240 map. */
const toMap = (p: Point) => ({
  x: 160 + (p.lng - SENDER.lng) * 5200,
  y: 120 - (p.lat - SENDER.lat) * 5200,
});
const LABEL = 'font-label text-[11px] font-semibold uppercase tracking-[0.18em] text-[#c6c6c6]';

export function SosSimulator() {
  const [phase, setPhase] = useState<'idle' | 'running' | 'cancelled'>('idle');
  const [elapsed, setElapsed] = useState(0);
  const [holding, setHolding] = useState(false);
  const [silent, setSilent] = useState(false);
  const holdTimer = useRef(0);

  const frame = frameAt(elapsed);
  const started = phase !== 'idle';
  const live = phase === 'running' && frame.status !== 'resolved';

  useEffect(() => () => window.clearTimeout(holdTimer.current), []);

  useEffect(() => {
    if (!live) return;
    const timer = window.setInterval(
      () => setElapsed((t) => Math.min(DURATION_MS, t + TICK_MS)),
      TICK_MS,
    );
    return () => window.clearInterval(timer);
  }, [live]);

  const send = () => {
    setHolding(false);
    setElapsed(0);
    setPhase('running');
  };
  const startHold = () => {
    if (live) return;
    window.clearTimeout(holdTimer.current);
    setHolding(true);
    holdTimer.current = window.setTimeout(send, HOLD_MS);
  };
  const endHold = () => {
    window.clearTimeout(holdTimer.current);
    setHolding(false);
  };

  const sender = toMap(SENDER);
  const nearest = RANKED_VOLUNTEERS[0]!;
  const lines = started ? timelineFor(frame.status, silent) : [];
  if (phase === 'cancelled') lines.push('Alert cancelled.');

  return (
    <section
      id="sos-simulator"
      aria-label="SOS Simulator"
      className="relative mx-auto max-w-[1440px] px-5 py-12 text-white md:px-10 md:py-16 lg:px-14"
    >
      <header className="mb-8 max-w-2xl">
        <p className="font-label text-xs font-semibold uppercase tracking-[0.22em] text-accent">
          From SafeHer
        </p>
        <h2 className="mt-3 font-display text-[clamp(36px,5vw,64px)] font-bold uppercase leading-[0.95] tracking-[-0.02em]">
          SOS Simulator
        </h2>
        <p className="mt-4 font-sans text-base leading-[1.75] text-[#c6c6c6]">
          Hold the button and watch an alert reach the nearest volunteer.
        </p>
        <p className="mt-2 font-sans text-sm font-semibold text-white">
          Demo only. Nothing is sent. In a real emergency, call 112.
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 rounded-2xl border border-[#4d4d4d] bg-[#0a0a0a] p-4">
          <svg
            viewBox="0 0 320 240"
            role="img"
            aria-label="Map showing you and three volunteers"
            className="w-full rounded-xl border border-[#333] bg-black"
          >
            {[60, 100].map((r) => (
              <circle key={r} cx={sender.x} cy={sender.y} r={r} fill="none" stroke="#262626" />
            ))}
            {started && (
              <line
                x1={toMap(nearest).x}
                y1={toMap(nearest).y}
                x2={sender.x}
                y2={sender.y}
                stroke="var(--accent-primary)"
                strokeDasharray="4 4"
              />
            )}
            {RANKED_VOLUNTEERS.map((v, i) => {
              const from = toMap(v);
              const t = i === 0 && started ? frame.progress : 0;
              // Stop just short of the sender so both dots stay visible.
              const x = from.x + (sender.x - from.x) * t * 0.9;
              const y = from.y + (sender.y - from.y) * t * 0.9;
              return (
                <g key={v.id}>
                  <circle cx={x} cy={y} r={6} fill={i === 0 && started ? 'var(--accent-primary)' : '#808080'} />
                  <text x={x} y={y - 11} textAnchor="middle" fontSize={10} fill="#c6c6c6">
                    {v.name.slice(-1)} · {v.distanceKm.toFixed(1)} km
                  </text>
                </g>
              );
            })}
            <circle cx={sender.x} cy={sender.y} r={8} fill="#fff" />
            <text x={sender.x} y={sender.y + 22} textAnchor="middle" fontSize={11} fill="#fff">
              You
            </text>
          </svg>

          <button
            type="button"
            disabled={live}
            onPointerDown={startHold}
            onPointerUp={endHold}
            onPointerLeave={endHold}
            onPointerCancel={endHold}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' && e.key !== ' ') return;
              e.preventDefault();
              if (!e.repeat) startHold();
            }}
            onKeyUp={(e) => {
              if (e.key !== 'Enter' && e.key !== ' ') return;
              e.preventDefault();
              endHold();
            }}
            onBlur={endHold}
            // Assistive tech activates without pointer or key events.
            onClick={(e) => {
              if (e.detail === 0 && !live) send();
            }}
            onContextMenu={(e) => e.preventDefault()}
            className="relative mt-4 w-full touch-none select-none overflow-hidden rounded-full border border-rose-400 px-5 py-4 font-label text-sm font-bold uppercase tracking-[0.18em] disabled:opacity-50"
          >
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 bg-rose-600"
              style={{
                width: holding ? '100%' : '0%',
                transition: holding ? `width ${HOLD_MS}ms linear` : 'none',
              }}
            />
            <span className="relative">{live ? 'Alert active' : 'Hold to send SOS'}</span>
          </button>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2 font-sans text-sm text-[#c6c6c6]">
              <input
                type="checkbox"
                checked={silent}
                disabled={live}
                onChange={(e) => setSilent(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent-primary)]"
              />
              Silent mode (no siren on the phone)
            </label>
            {live && (
              <button
                type="button"
                onClick={() => setPhase('cancelled')}
                className="rounded-full border border-[#4d4d4d] px-4 py-2 font-label text-xs font-semibold uppercase tracking-[0.18em]"
              >
                Cancel alert
              </button>
            )}
          </div>
        </div>

        <div className="min-w-0 rounded-2xl border border-[#4d4d4d] bg-[#0a0a0a] p-4">
          <p className={LABEL}>Status</p>
          <ol className="mt-3 flex flex-wrap gap-2">
            {STATUSES.map((status) => (
              <li
                key={status}
                aria-current={phase === 'running' && frame.status === status ? 'step' : undefined}
                className="rounded-full border border-[#4d4d4d] px-3 py-1 font-mono text-xs text-[#808080] aria-[current=step]:border-accent aria-[current=step]:bg-white/10 aria-[current=step]:text-white"
              >
                {status}
              </li>
            ))}
          </ol>
          <p className="mt-4 font-sans text-sm text-white">
            {live && frame.etaMinutes > 0 ? `ETA about ${frame.etaMinutes} min (sped up)` : '\u00a0'}
          </p>
          <p className={`${LABEL} mt-4`}>Timeline</p>
          <ul aria-live="polite" className="mt-3 space-y-2 font-sans text-sm text-[#c6c6c6]">
            {lines.length ? (
              lines.map((line) => <li key={line}>{line}</li>)
            ) : (
              <li>No alert yet.</li>
            )}
          </ul>
        </div>
      </div>
    </section>
  );
}
