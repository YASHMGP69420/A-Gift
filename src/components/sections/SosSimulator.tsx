import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { useReducedMotion } from 'motion/react';
import {
  CheckCircle2,
  MapPin,
  Navigation,
  ShieldAlert,
  ShieldCheck,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  DURATION_MS,
  SAFE_ZONES,
  SENDER,
  STATUSES,
  STATUS_AT_MS,
  frameAtFrom,
  rankVolunteers,
  type AlertStatus,
  type Point,
} from '../../services/sosSimulation';

const HOLD_MS = 1200;
const TICK_MS = 100;
const OFFER_TIMEOUT_MS = 6000;
const MAP_W = 320;
const MAP_H = 240;
const SCALE = 5200;

/** Maps lat/lng onto the 320 x 240 SVG radar centered on SENDER. */
const toMap = (p: Point) => ({
  x: MAP_W / 2 + (p.lng - SENDER.lng) * SCALE,
  y: MAP_H / 2 - (p.lat - SENDER.lat) * SCALE,
});

const fromMap = (x: number, y: number): Point => ({
  lng: SENDER.lng + (x - MAP_W / 2) / SCALE,
  lat: SENDER.lat - (y - MAP_H / 2) / SCALE,
});

const formatSec = (ms: number) => `+${(ms / 1000).toFixed(1)}s`;

const STATUS_LABELS: Record<AlertStatus, string> = {
  active: 'Active',
  dispatched: 'Dispatched',
  en_route: 'En route',
  arrived: 'Arrived',
  assisting: 'Assisting',
  resolved: 'Resolved',
};

const LABEL =
  'font-label text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a1a1aa]';

interface LogEntry {
  atMs: number;
  text: string;
}

export function SosSimulator({ embedded = false }: { embedded?: boolean } = {}) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [phase, setPhase] = useState<'idle' | 'running' | 'cancelled' | 'escalated'>('idle');
  const [view, setView] = useState<'sender' | 'volunteer'>('sender');
  const [origin, setOrigin] = useState<Point>(SENDER);
  const [showSafeZones, setShowSafeZones] = useState(true);
  const [silent, setSilent] = useState(false);
  const [holding, setHolding] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [awaitingAccept, setAwaitingAccept] = useState(false);
  const [candidateIdx, setCandidateIdx] = useState(0);
  const [acceptedIdx, setAcceptedIdx] = useState<number | null>(null);
  const [offerRemainingMs, setOfferRemainingMs] = useState(OFFER_TIMEOUT_MS);
  const [extraLogs, setExtraLogs] = useState<LogEntry[]>([]);
  const holdTimer = useRef(0);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const ranked = useMemo(() => rankVolunteers(origin), [origin]);
  const assignedIdx = acceptedIdx ?? 0;
  const assigned = ranked[assignedIdx] ?? ranked[0]!;
  const offered = ranked[candidateIdx] ?? ranked[0]!;

  const frame = frameAtFrom(elapsed, assigned.distanceKm);
  const started = phase !== 'idle';
  const live = phase === 'running' && frame.status !== 'resolved';
  const activeStatusIdx =
    phase === 'running'
      ? STATUSES.indexOf(frame.status)
      : phase === 'cancelled' || phase === 'escalated'
        ? 0
        : -1;

  useEffect(() => () => window.clearTimeout(holdTimer.current), []);

  // Main dispatch clock (pauses progression at `active` while Volunteer View awaits Accept/Decline).
  useEffect(() => {
    if (!live) return;
    const timer = window.setInterval(() => {
      if (awaitingAccept) {
        setOfferRemainingMs((ms) => (ms <= TICK_MS ? 0 : ms - TICK_MS));
        return;
      }
      setElapsed((t) => Math.min(DURATION_MS, t + TICK_MS));
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, [live, awaitingAccept]);

  // Auto-cascade to next volunteer when offer timer hits 0 in Volunteer View.
  useEffect(() => {
    if (!live || !awaitingAccept || offerRemainingMs > 0) return;
    const nextIdx = candidateIdx + 1;
    setExtraLogs((prev) => [
      ...prev,
      { atMs: elapsed, text: `${offered.name} did not respond in time.` },
    ]);
    if (nextIdx >= ranked.length) {
      setAwaitingAccept(false);
      setPhase('escalated');
      setExtraLogs((prev) => [
        ...prev,
        { atMs: elapsed, text: 'No volunteer available — escalated to emergency services (112).' },
      ]);
      return;
    }
    setCandidateIdx(nextIdx);
    setOfferRemainingMs(OFFER_TIMEOUT_MS);
  }, [live, awaitingAccept, offerRemainingMs, candidateIdx, offered.name, ranked.length, elapsed]);

  const send = () => {
    setHolding(false);
    setElapsed(0);
    setCandidateIdx(0);
    setAcceptedIdx(view === 'volunteer' ? null : 0);
    setAwaitingAccept(view === 'volunteer');
    setOfferRemainingMs(OFFER_TIMEOUT_MS);
    setExtraLogs([]);
    setPhase('running');
  };

  const reset = () => {
    window.clearTimeout(holdTimer.current);
    setHolding(false);
    setElapsed(0);
    setCandidateIdx(0);
    setAcceptedIdx(null);
    setAwaitingAccept(false);
    setOfferRemainingMs(OFFER_TIMEOUT_MS);
    setExtraLogs([]);
    setPhase('idle');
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

  const handleAccept = () => {
    if (!live || !awaitingAccept) return;
    setAcceptedIdx(candidateIdx);
    setAwaitingAccept(false);
    setElapsed(STATUS_AT_MS.dispatched);
    setExtraLogs((prev) => [
      ...prev,
      { atMs: STATUS_AT_MS.dispatched, text: `${offered.name} accepted manually.` },
    ]);
  };

  const handleDecline = () => {
    if (!live || !awaitingAccept) return;
    const declinedName = offered.name;
    const nextIdx = candidateIdx + 1;
    if (nextIdx >= ranked.length) {
      setAwaitingAccept(false);
      setPhase('escalated');
      setExtraLogs((prev) => [
        ...prev,
        { atMs: elapsed, text: `${declinedName} declined.` },
        { atMs: elapsed, text: 'All volunteers declined — escalated to 112.' },
      ]);
      return;
    }
    setExtraLogs((prev) => [
      ...prev,
      { atMs: elapsed, text: `${declinedName} declined — cascading to ${ranked[nextIdx]!.name}.` },
    ]);
    setCandidateIdx(nextIdx);
    setOfferRemainingMs(OFFER_TIMEOUT_MS);
  };

  const handleMapClick = (event: MouseEvent<SVGSVGElement>) => {
    if (live || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.min(MAP_W - 20, Math.max(20, ((event.clientX - rect.left) / rect.width) * MAP_W));
    const y = Math.min(MAP_H - 20, Math.max(20, ((event.clientY - rect.top) / rect.height) * MAP_H));
    setOrigin(fromMap(x, y));
  };

  // Build timestamped event log (preserving exact test strings: "SOS alert created." & "Alert cancelled.").
  const logs: LogEntry[] = [];
  if (started) {
    logs.push({
      atMs: STATUS_AT_MS.active,
      text: `${silent ? 'Silent ' : ''}SOS alert created.`,
    });
    logs.push({
      atMs: STATUS_AT_MS.active,
      text: '2 emergency contacts logged.',
    });
    if (phase === 'running' || phase === 'cancelled' || phase === 'escalated') {
      if (elapsed >= STATUS_AT_MS.dispatched && !awaitingAccept) {
        logs.push({
          atMs: STATUS_AT_MS.dispatched,
          text: `${assigned.name} dispatched (${assigned.distanceKm.toFixed(1)} km away).`,
        });
      }
      if (elapsed >= STATUS_AT_MS.en_route && !awaitingAccept) {
        logs.push({ atMs: STATUS_AT_MS.en_route, text: `${assigned.name} is on the way.` });
      }
      if (elapsed >= STATUS_AT_MS.arrived && !awaitingAccept) {
        logs.push({ atMs: STATUS_AT_MS.arrived, text: `${assigned.name} has arrived.` });
      }
      if (elapsed >= STATUS_AT_MS.assisting && !awaitingAccept) {
        logs.push({ atMs: STATUS_AT_MS.assisting, text: `${assigned.name} is assisting.` });
      }
      if (elapsed >= STATUS_AT_MS.resolved && !awaitingAccept) {
        logs.push({ atMs: STATUS_AT_MS.resolved, text: 'Alert resolved.' });
      }
    }
    logs.push(...extraLogs);
    if (phase === 'cancelled') {
      logs.push({ atMs: elapsed, text: 'Alert cancelled.' });
    }
  }
  const sortedLogs = logs
    .map((entry, seq) => ({ entry, seq }))
    .sort((a, b) => a.entry.atMs - b.entry.atMs || a.seq - b.seq)
    .map((item) => item.entry);
  logs.length = 0;
  logs.push(...sortedLogs);

  const sender = toMap(origin);
  const activeVolunteerPos = toMap(assigned);
  const radarSweepAngle = (elapsed / 2400) * 360;
  const pulseRadius = 14 + ((elapsed % 1800) / 1800) * 44;
  const pulseOpacity = Math.max(0, 0.7 - ((elapsed % 1800) / 1800) * 0.7);

  const content = (
    <>
      {embedded ? (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center rounded-full border border-accent/60 bg-white/5 px-2.5 py-0.5 font-label text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
              Used in · SafeHer
            </span>
            <p className="font-sans text-xs leading-snug text-[#c6c6c6] sm:text-sm">
              Tap the map to move your pin, then hold to send.{' '}
              <span className="font-semibold text-white">
                Demo only. Nothing is sent. In a real emergency, call 112.
              </span>
            </p>
          </div>
          <a
            href="https://github.com/sipra32/Women-Safety"
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-1 font-label text-[11px] font-semibold uppercase tracking-[0.18em] text-white underline-offset-4 hover:underline"
          >
            Source code ↗
          </a>
        </div>
      ) : (
        <header className="mb-8 max-w-2xl">
          <p className="font-label text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            From SafeHer
          </p>
          <h2 className="mt-3 font-display text-[clamp(36px,5vw,64px)] font-bold uppercase leading-[0.95] tracking-[-0.02em]">
            SOS Simulator
          </h2>
          <p className="mt-4 font-sans text-base leading-[1.75] text-[#c6c6c6]">
            Tap the map to move your pin, hold the button, and watch an alert reach the nearest
            volunteer.
          </p>
          <p className="mt-2 font-sans text-sm font-semibold text-white">
            Demo only. Nothing is sent. In a real emergency, call 112.
          </p>
        </header>
      )}

      <div className={`grid lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] ${embedded ? 'gap-3' : 'gap-4'}`}>
        {/* Left: Tactical Radar Map + Controls */}
        <div className={`min-w-0 rounded-2xl border border-[#4d4d4d] bg-[#0a0a0a] ${embedded ? 'p-3' : 'p-4'}`}>
          <div className="relative overflow-hidden rounded-xl border border-[#333] bg-black">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${MAP_W} ${MAP_H}`}
              role="img"
              aria-label="Interactive radar map showing you, volunteers, and nearby safe zones"
              onClick={handleMapClick}
              className={`w-full select-none ${live ? 'cursor-default' : 'cursor-crosshair'} ${embedded ? 'max-h-[268px]' : ''}`}
            >
              <defs>
                <pattern id="sos-street-grid" width="32" height="32" patternUnits="userSpaceOnUse">
                  <path
                    d="M 32 0 L 0 0 0 32"
                    fill="none"
                    stroke="rgba(255,255,255,0.06)"
                    strokeWidth="0.7"
                  />
                </pattern>
                <linearGradient id="sos-sweep-grad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="rgba(244,63,94,0.34)" />
                  <stop offset="100%" stopColor="rgba(244,63,94,0)" />
                </linearGradient>
              </defs>

              <rect width={MAP_W} height={MAP_H} fill="url(#sos-street-grid)" />

              {[48, 88, 128].map((r) => (
                <circle
                  key={r}
                  cx={sender.x}
                  cy={sender.y}
                  r={r}
                  fill="none"
                  stroke={live ? 'rgba(244,63,94,0.18)' : 'rgba(255,255,255,0.09)'}
                  strokeDasharray={r === 128 ? '2 5' : undefined}
                />
              ))}

              {live && !prefersReducedMotion && (
                <g transform={`translate(${sender.x}, ${sender.y}) rotate(${radarSweepAngle})`}>
                  <path
                    d="M 0 0 L 122 -34 A 126 126 0 0 1 122 34 Z"
                    fill="url(#sos-sweep-grad)"
                  />
                </g>
              )}

              {live && !prefersReducedMotion && (
                <circle
                  cx={sender.x}
                  cy={sender.y}
                  r={pulseRadius}
                  fill="none"
                  stroke="rgba(244,63,94,0.9)"
                  strokeWidth="1.5"
                  opacity={pulseOpacity}
                />
              )}

              {showSafeZones &&
                SAFE_ZONES.map((sz) => {
                  const pt = toMap(sz);
                  return (
                    <g key={sz.id}>
                      <rect
                        x={pt.x - 7}
                        y={pt.y - 7}
                        width={14}
                        height={14}
                        rx={3}
                        fill="#0f172a"
                        stroke="#38bdf8"
                        strokeWidth={1}
                        opacity={0.9}
                      />
                      <text
                        x={pt.x}
                        y={pt.y + 3.5}
                        textAnchor="middle"
                        fontSize={8.5}
                        fontWeight="700"
                        fill="#7dd3fc"
                      >
                        {sz.short}
                      </text>
                      <text
                        x={pt.x}
                        y={pt.y + 16}
                        textAnchor="middle"
                        fontSize={7.5}
                        fill="#7dd3fc"
                        opacity={0.75}
                      >
                        {sz.label}
                      </text>
                    </g>
                  );
                })}

              {started && phase === 'running' && !awaitingAccept && (
                <line
                  x1={activeVolunteerPos.x}
                  y1={activeVolunteerPos.y}
                  x2={sender.x}
                  y2={sender.y}
                  stroke="var(--accent-primary)"
                  strokeWidth={1.8}
                  strokeDasharray="5 5"
                  strokeDashoffset={prefersReducedMotion ? 0 : -(elapsed / 60)}
                />
              )}

              {ranked.map((v, i) => {
                const from = toMap(v);
                const isAssigned = started && phase === 'running' && !awaitingAccept && i === assignedIdx;
                const isOffered = live && awaitingAccept && i === candidateIdx;
                const t = isAssigned ? frame.progress : 0;
                const x = from.x + (sender.x - from.x) * t * 0.9;
                const y = from.y + (sender.y - from.y) * t * 0.9;
                const dotFill = isAssigned
                  ? 'var(--accent-primary)'
                  : isOffered
                    ? '#fb7185'
                    : i === 0
                      ? '#e4e4e7'
                      : '#71717a';
                return (
                  <g key={v.id}>
                    {(isAssigned || isOffered) && (
                      <circle
                        cx={x}
                        cy={y}
                        r={10}
                        fill="none"
                        stroke={dotFill}
                        strokeOpacity={0.45}
                        strokeWidth={1.5}
                      />
                    )}
                    <circle cx={x} cy={y} r={5.5} fill={dotFill} />
                    <text
                      x={x}
                      y={y - 11}
                      textAnchor="middle"
                      fontSize={9}
                      fill={isAssigned || isOffered || i === 0 ? '#ffffff' : '#a1a1aa'}
                    >
                      {v.name.slice(-1)} · {v.distanceKm.toFixed(1)} km
                    </text>
                  </g>
                );
              })}

              <circle cx={sender.x} cy={sender.y} r={7.5} fill={live ? '#f43f5e' : '#ffffff'} />
              <circle cx={sender.x} cy={sender.y} r={3} fill="#09090b" />
              <text
                x={sender.x}
                y={sender.y + 19}
                textAnchor="middle"
                fontSize={9.5}
                fontWeight="700"
                fill="#ffffff"
              >
                You
              </text>
            </svg>

            {!live && (
              <span className="pointer-events-none absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/75 px-2 py-0.5 font-label text-[9px] uppercase tracking-[0.16em] text-[#c6c6c6]">
                <MapPin className="h-2.5 w-2.5 text-accent" aria-hidden="true" />
                Click map to move pin
              </span>
            )}
          </div>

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
            onClick={(e) => {
              if (e.detail === 0 && !live) send();
            }}
            onContextMenu={(e) => e.preventDefault()}
            className={`relative w-full touch-none select-none overflow-hidden rounded-full border border-rose-400/90 bg-rose-950/30 px-5 font-label text-sm font-bold uppercase tracking-[0.18em] text-white transition-colors hover:border-rose-300 disabled:opacity-55 ${embedded ? 'mt-2.5 py-2.5' : 'mt-4 py-3.5'}`}
          >
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-rose-600 to-rose-500"
              style={{
                width: holding ? '100%' : '0%',
                transition: holding ? `width ${HOLD_MS}ms linear` : 'none',
              }}
            />
            <span className="relative inline-flex items-center justify-center gap-2">
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
              {live ? 'Alert active' : 'Hold to send SOS'}
            </span>
          </button>

          <div className={`flex flex-wrap items-center justify-between gap-2 ${embedded ? 'mt-2.5' : 'mt-3.5'}`}>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-pressed={silent}
                disabled={live}
                onClick={() => setSilent((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#4d4d4d] px-3 py-1 font-label text-[10px] font-semibold uppercase tracking-[0.16em] text-[#c6c6c6] transition-colors aria-pressed:border-accent aria-pressed:bg-white/10 aria-pressed:text-white disabled:opacity-50"
              >
                {silent ? (
                  <VolumeX className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-3 w-3" aria-hidden="true" />
                )}
                Silent {silent ? 'on' : 'off'}
              </button>
              <button
                type="button"
                aria-pressed={showSafeZones}
                onClick={() => setShowSafeZones((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#4d4d4d] px-3 py-1 font-label text-[10px] font-semibold uppercase tracking-[0.16em] text-[#c6c6c6] transition-colors aria-pressed:border-sky-400/70 aria-pressed:bg-sky-500/10 aria-pressed:text-sky-200"
              >
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                Safe zones
              </button>
            </div>

            {live ? (
              <button
                type="button"
                onClick={() => {
                  window.clearTimeout(holdTimer.current);
                  setHolding(false);
                  setAwaitingAccept(false);
                  setPhase('cancelled');
                }}
                className="rounded-full border border-rose-400/50 px-3 py-1 font-label text-[10px] font-semibold uppercase tracking-[0.16em] text-rose-200 hover:bg-rose-500/15"
              >
                Cancel alert
              </button>
            ) : started ? (
              <button
                type="button"
                onClick={reset}
                className="rounded-full border border-[#4d4d4d] px-3 py-1 font-label text-[10px] font-semibold uppercase tracking-[0.16em] text-[#c6c6c6] hover:text-white"
              >
                Reset
              </button>
            ) : null}
          </div>
        </div>

        {/* Right: Dispatch Panel (Sender/Volunteer View + Stepper + ETA + Timestamped Log) */}
        <div className={`flex min-w-0 flex-col rounded-2xl border border-[#4d4d4d] bg-[#0a0a0a] ${embedded ? 'p-3' : 'p-4'}`}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#333] pb-2.5">
            <div className="inline-flex rounded-full border border-[#4d4d4d] bg-black p-0.5">
              {(['sender', 'volunteer'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={view === mode}
                  onClick={() => setView(mode)}
                  className="rounded-full px-3 py-1 font-label text-[10px] font-semibold uppercase tracking-[0.16em] text-[#a1a1aa] transition-colors aria-pressed:bg-white aria-pressed:text-black"
                >
                  {mode === 'sender' ? 'Sender view' : 'Volunteer view'}
                </button>
              ))}
            </div>
            <span className="font-mono text-xs text-[#a1a1aa] tabular-nums">
              {started ? formatSec(elapsed) : '+0.0s'}
            </span>
          </div>

          <div className="mt-3">
            <p className={LABEL}>Dispatch status</p>
            <ol className="mt-2 grid grid-cols-6 gap-1">
              {STATUSES.map((status, idx) => {
                const done = activeStatusIdx > idx || (phase === 'running' && frame.status === 'resolved');
                const current = phase === 'running' && frame.status === status && !done;
                return (
                  <li key={status} className="flex flex-col gap-1">
                    <span
                      className={`h-1.5 rounded-full transition-colors ${
                        done
                          ? 'bg-emerald-400'
                          : current
                            ? 'bg-rose-400'
                            : 'bg-[#262626]'
                      }`}
                    />
                    <span
                      aria-current={current ? 'step' : undefined}
                      className={`truncate font-mono text-[9px] uppercase tracking-tight ${
                        done || current ? 'text-white' : 'text-[#71717a]'
                      }`}
                    >
                      {STATUS_LABELS[status]}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>

          {live && awaitingAccept ? (
            <div className="mt-3 rounded-xl border border-rose-400/60 bg-rose-950/25 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="font-label text-[10px] font-semibold uppercase tracking-[0.18em] text-rose-300">
                  Incoming dispatch · {offered.name}
                </p>
                <span className="font-mono text-xs font-semibold text-white tabular-nums">
                  {Math.ceil(offerRemainingMs / 1000)}s
                </span>
              </div>
              <p className="mt-1 font-sans text-xs text-[#e4e4e7]">
                {offered.distanceKm.toFixed(1)} km away · {silent ? 'Silent alert' : 'Standard SOS'}
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleAccept}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-white px-3 py-1.5 font-label text-xs font-bold uppercase tracking-[0.16em] text-black hover:bg-zinc-200"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Accept
                </button>
                <button
                  type="button"
                  onClick={handleDecline}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#4d4d4d] px-3 py-1.5 font-label text-xs font-semibold uppercase tracking-[0.16em] text-[#e4e4e7] hover:border-rose-400/70"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  Decline
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-[#2f2f2f] bg-black/70 px-3 py-2.5">
              <div className="min-w-0">
                <p className={LABEL}>
                  {live ? (awaitingAccept ? 'Awaiting response' : 'Assigned responder') : 'Nearest volunteer'}
                </p>
                <p className="mt-0.5 truncate font-sans text-sm font-semibold text-white">
                  {awaitingAccept ? offered.name : assigned.name}{' '}
                  <span className="font-normal text-[#a1a1aa]">
                    · {(awaitingAccept ? offered : assigned).distanceKm.toFixed(1)} km
                  </span>
                </p>
              </div>
              <div className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#3f3f46] bg-[#141416] px-2.5 py-1 font-mono text-xs text-white tabular-nums">
                <Navigation className="h-3 w-3 text-accent" aria-hidden="true" />
                {live && frame.etaMinutes > 0
                  ? `${frame.etaMinutes} min ETA`
                  : phase === 'running' && frame.status === 'resolved'
                    ? 'Arrived'
                    : 'Ready'}
              </div>
            </div>
          )}

          <div className="mt-3 flex min-h-0 flex-1 flex-col">
            <p className={LABEL}>Timeline</p>
            <ul
              aria-live="polite"
              className={`mt-2 space-y-1.5 overflow-y-auto pr-1 font-sans text-xs text-[#d4d4d8] sm:text-sm ${embedded ? 'max-h-[175px]' : 'max-h-[260px]'}`}
            >
              {logs.length ? (
                logs.map((entry, i) => (
                  <li key={`${i}-${entry.text}`} className="flex items-baseline gap-2.5">
                    <span className="shrink-0 font-mono text-[10px] text-[#71717a] tabular-nums">
                      {formatSec(entry.atMs)}
                    </span>
                    <span>{entry.text}</span>
                  </li>
                ))
              ) : (
                <li className="text-[#a1a1aa]">No alert yet.</li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </>
  );

  if (embedded) {
    return <div>{content}</div>;
  }

  return (
    <section
      id="sos-simulator"
      aria-label="SOS Simulator"
      className="relative mx-auto max-w-[1440px] px-5 py-12 text-white md:px-10 md:py-16 lg:px-14"
    >
      {content}
    </section>
  );
}
