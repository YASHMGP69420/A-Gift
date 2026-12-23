import { useCallback, useEffect, useId, useRef, useState } from 'react';
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import './GooeyPreloader.css';

export const INTRO_STORAGE_KEY = 'sip_piven_intro_seen';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(CustomEase);
  CustomEase.create('annnimate', 'M0,0 C0.3,0.9 0.1,1 1,1');
  CustomEase.create('annnimateInOut', 'M0,0 C0.7,0 0.16,1 1,1');
}

const SVG_NS = 'http://www.w3.org/2000/svg';

// Per blob: size and resting distance as shares of the mark disc, and an angle nudge.
const SIZE = [0.34, 0.26, 0.4, 0.22, 0.3, 0.28, 0.36, 0.24];
const DIST = [2.1, 1.7, 2.4, 1.9, 2.25, 1.8, 2.0, 2.3];
const JITTER = [0.2, -0.15, 0.1, -0.25, 0.05, 0.18, -0.1, 0.22];
const SWIRL = 1.1;

const STEPS = 4;
const STEP_AT = [0.12, 0.4, 0.68, 0.96];
const STEP_DUR = 0.55;
const FINISH_AT = 0.985;
const FLOW_EASE = 6;
const STEP_HOLD = 0.1;
const LOWER = 0.45;
const MARK_SHARE = 0.48;
const MARK_FROM = 0.8;
const MARK_REVEAL = 0.95;
const RING_GAP = 32;

export interface GooeyPreloaderProps {
  minDuration?: number;
  goo?: number;
  blobs?: number;
  revealDuration?: number;
  forceReplay?: boolean;
  getWarmupProgress?: () => number;
  onDeveloping?: () => void;
  onComplete?: () => void;
}

function shouldSkipIntro(): boolean {
  if (typeof window === 'undefined') {
    return true;
  }

  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('intro') === 'replay') {
      return false;
    }
  } catch {
    // ignore URL parsing errors
  }

  if (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return true;
  }

  try {
    return window.sessionStorage.getItem(INTRO_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function persistIntroSeen() {
  try {
    window.sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
  } catch {
    // ignore storage errors
  }
}

function smoothstep(a: number, b: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

function digitsOf(n: number): [number, number, number] {
  return n >= 100 ? [1, 10, 10] : [0, Math.floor(n / 10), n % 10];
}

export function GooeyPreloader({
  minDuration = 2.0,
  goo = 14,
  blobs = 5,
  revealDuration = 1.1,
  forceReplay = false,
  getWarmupProgress,
  onDeveloping,
  onComplete,
}: GooeyPreloaderProps) {
  const [visible, setVisible] = useState<boolean>(() => {
    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return false;
    }
    return forceReplay || !shouldSkipIntro();
  });
  const filterUid = useId().replace(/:/g, '-');

  const containerRef = useRef<HTMLDivElement | null>(null);
  const loaderRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const blobGroupRef = useRef<SVGGElement | null>(null);
  const blobBlurRef = useRef<SVGFEGaussianBlurElement | null>(null);
  const markRef = useRef<SVGSVGElement | null>(null);
  const countRef = useRef<HTMLParagraphElement | null>(null);

  const getWarmupProgressRef = useRef(getWarmupProgress);
  const onDevelopingRef = useRef(onDeveloping);
  const onCompleteRef = useRef(onComplete);
  const hasCompletedRef = useRef(false);
  getWarmupProgressRef.current = getWarmupProgress;
  onDevelopingRef.current = onDeveloping;
  onCompleteRef.current = onComplete;

  const finishImmediatelyRef = useRef<() => void>(() => {});

  const handleSkip = useCallback(() => {
    finishImmediatelyRef.current();
  }, []);

  useEffect(() => {
    if (!visible) {
      if (!hasCompletedRef.current) {
        hasCompletedRef.current = true;
        onDevelopingRef.current?.();
        onCompleteRef.current?.();
      }
      return undefined;
    }

    const container = containerRef.current;
    const loader = loaderRef.current;
    const svg = svgRef.current;
    const blobGroup = blobGroupRef.current;
    const blobBlur = blobBlurRef.current;
    const mark = markRef.current;
    const count = countRef.current;
    if (!container || !loader || !svg || !blobGroup || !blobBlur) {
      persistIntroSeen();
      onDevelopingRef.current?.();
      onCompleteRef.current?.();
      setVisible(false);
      return undefined;
    }

    const cfgMinDuration = Math.min(6, Math.max(0.8, minDuration));
    const cfgGoo = Math.min(24, Math.max(6, goo));
    const cfgBlobs = Math.round(Math.min(8, Math.max(3, blobs)));
    const cfgReveal = Math.min(2, Math.max(0.5, revealDuration));

    const prog = { v: 0 };
    const flow = { v: 0, t: 0 };
    const gooState = { blobs: 0 };
    const clip = { r: 0 };

    let w = 1;
    let h = 1;
    let disc = 120;
    let blobItems: Array<{
      el: SVGCircleElement;
      angle: number;
      spin: number;
      size: number;
      dist: number;
    }> = [];
    let mass: SVGCircleElement | null = null;
    let digits: HTMLSpanElement[] = [];
    let countFrom = 0;
    let countTo = 0;
    let ringScale = 1;
    let landedAt = 0;
    let target = 0;
    let startedAt = performance.now();
    let running = true;
    let finished = false;
    let follow: gsap.core.Tween | null = null;
    let exitTl: gsap.core.Timeline | null = null;
    let resizeTimer = 0;

    function assetProgress(elapsedSec: number): number {
      if (elapsedSec >= cfgMinDuration * 1.8) return 1;
      const warmupProgress = getWarmupProgressRef.current?.() ?? 1;
      if (typeof document === 'undefined') return warmupProgress;
      const imgs = Array.from(document.images).filter(
        (img) => !container?.contains(img) && img.loading !== 'lazy',
      );
      const domProgress = imgs.length
        ? imgs.filter((img) => img.complete).length / imgs.length
        : 1;
      return Math.min(domProgress, warmupProgress);
    }

    function applyBlur() {
      blobBlur?.setAttribute('stdDeviation', gooState.blobs.toFixed(2));
    }

    function applyClip() {
      loader?.style.setProperty('--gp-r', `${clip.r.toFixed(2)}px`);
    }

    function makeCircle(parent: SVGGElement): SVGCircleElement {
      const el = document.createElementNS(SVG_NS, 'circle');
      el.setAttribute('cx', String(w / 2));
      el.setAttribute('cy', String(h / 2));
      el.setAttribute('r', '0');
      parent.appendChild(el);
      return el;
    }

    function measure() {
      w = Math.max(1, container?.clientWidth || window.innerWidth || 1024);
      h = Math.max(1, container?.clientHeight || window.innerHeight || 768);
      disc = Math.min(210, Math.max(120, w * 0.12));
      svg?.setAttribute('viewBox', `0 0 ${w} ${h}`);
      container?.style.setProperty('--gp-mark', `${Math.round(disc * MARK_SHARE)}px`);
    }

    function buildBlobs() {
      if (!blobGroup) return;
      blobGroup.textContent = '';
      mass = makeCircle(blobGroup);
      blobItems = [];
      for (let i = 0; i < cfgBlobs; i++) {
        blobItems.push({
          el: makeCircle(blobGroup),
          angle: (i / cfgBlobs) * Math.PI * 2 + JITTER[i] - Math.PI / 2,
          spin: i % 2 ? -1 : 1,
          size: SIZE[i],
          dist: DIST[i],
        });
      }
    }

    function buildCounter() {
      if (!count) return;
      count.textContent = '';
      digits = [['', '1'], '01234567890'.split(''), '01234567890'.split('')].map(
        (cells) => {
          const col = document.createElement('span');
          col.className = 'gp_digit';
          const strip = document.createElement('span');
          strip.className = 'gp_strip';
          cells.forEach((c) => {
            const cell = document.createElement('span');
            cell.className = 'gp_cell';
            cell.textContent = c;
            strip.appendChild(cell);
          });
          col.appendChild(strip);
          count.appendChild(col);
          return strip;
        },
      );
    }

    function measureCount() {
      if (!count || !digits.length) return;
      const width = count.offsetWidth;
      const margin = parseFloat(getComputedStyle(count).left) || 0;
      countFrom = -width / 3;
      countTo = w - margin * 2 - width;
      const lane = margin + count.offsetHeight + RING_GAP;
      ringScale = Math.min(
        1,
        Math.max(
          0.4,
          (h / 2 - lane) / (Math.max(...DIST) * disc * LOWER + disc / 4),
        ),
      );
    }

    function counterEnd(): number {
      return (
        Math.max(
          cfgMinDuration * STEP_AT[STEPS - 1],
          cfgMinDuration * STEP_AT[0] + (STEPS - 1) * (STEP_DUR + STEP_HOLD),
        ) + STEP_DUR
      );
    }

    function paintCounter(v: number) {
      if (!digits.length || !count) return;
      const n = v * 100;
      const k = Math.min(STEPS - 1, Math.floor(n / 25));
      const t = Math.min(1, Math.max(0, (n - k * 25) / 25));
      const a = digitsOf(k * 25);
      const b = digitsOf((k + 1) * 25);
      if (b[2] < a[2]) b[2] += 10;
      [0, 1, 2].forEach((i) => {
        const pos = a[i] + (b[i] - a[i]) * t;
        digits[i].style.transform = `translateY(${(-pos).toFixed(3)}em)`;
      });
      count.style.transform = `translateX(${(
        countFrom +
        (countTo - countFrom) * v
      ).toFixed(2)}px)`;
    }

    function paint() {
      const v = flow.v;
      const s = smoothstep(0, 0.8, v);
      const cx = w / 2;
      const cy = h / 2;
      const radius = disc / 2;
      mass?.setAttribute('r', (radius * (0.45 + 0.55 * v)).toFixed(2));
      blobItems.forEach((b) => {
        const a = b.angle + b.spin * v * SWIRL;
        const d = b.dist * disc * ringScale * (1 - s);
        b.el.setAttribute('cx', (cx + Math.cos(a) * d).toFixed(2));
        b.el.setAttribute(
          'cy',
          (cy + Math.sin(a) * d * (Math.sin(a) > 0 ? LOWER : 1)).toFixed(2),
        );
        b.el.setAttribute('r', (b.size * radius).toFixed(2));
      });
      gooState.blobs = cfgGoo * smoothstep(0.25, 0.7, v);
      applyBlur();
      if (mark) {
        gsap.set(mark, { autoAlpha: smoothstep(MARK_FROM, 1, v) });
      }
      paintCounter(prog.v);
      loader?.setAttribute('aria-valuenow', String(Math.round(prog.v * 100)));
    }

    function done() {
      if (finished || hasCompletedRef.current) return;
      finished = true;
      hasCompletedRef.current = true;
      running = false;
      persistIntroSeen();
      loader?.setAttribute('aria-valuenow', '100');
      onDevelopingRef.current?.();
      onCompleteRef.current?.();
      setVisible(false);
    }

    function buildExit() {
      if (exitTl) exitTl.kill();
      onDevelopingRef.current?.();
      const full = Math.hypot(w, h) / 2 + 2;
      const startRadius = parseFloat(mass?.getAttribute('r') || '') || disc / 2;
      const tl = gsap.timeline({ onComplete: done });
      tl.to(
        gooState,
        { blobs: 0, duration: 0.45, ease: 'annnimate', onUpdate: applyBlur },
        0,
      );
      if (digits.length) {
        tl.to(
          digits,
          { yPercent: '-=110', duration: 0.55, ease: 'annnimateInOut' },
          0,
        );
      }
      if (mark) {
        tl.to(mark, { autoAlpha: 1, duration: 0.35, ease: 'annnimate' }, 0);
        tl.to(mark, { autoAlpha: 0, duration: 0.3, ease: 'annnimate' }, 0.28);
      }
      tl.fromTo(
        clip,
        { r: startRadius },
        {
          r: full,
          duration: cfgReveal,
          ease: 'annnimateInOut',
          onUpdate: applyClip,
        },
        0.1,
      );
      exitTl = tl;
    }

    function finish() {
      if (!running || finished) return;
      running = false;
      buildExit();
    }

    finishImmediatelyRef.current = () => {
      if (finished) return;
      running = false;
      if (follow) follow.kill();
      if (exitTl) exitTl.kill();
      gsap.killTweensOf([gooState, clip]);
      done();
    };

    function tick() {
      if (!running) return;
      const now = performance.now();
      const dt = flow.t ? Math.min(0.05, (now - flow.t) / 1000) : 0;
      flow.t = now;
      const elapsedSec = (now - startedAt) / 1000;
      const assets = assetProgress(elapsedSec);
      const raw = Math.min(
        1,
        elapsedSec / (counterEnd() - 1 / FLOW_EASE),
        assets,
      );
      flow.v = flow.v + (raw - flow.v) * (1 - Math.exp(-dt * FLOW_EASE));
      const frac = elapsedSec / cfgMinDuration;
      const due = STEP_AT.filter((at) => frac >= at).length;
      const step = Math.min(due, Math.floor(assets * STEPS + 1e-6));
      const want = step / STEPS;
      const settled = !follow || !follow.isActive();
      if (
        want > target + 0.001 &&
        settled &&
        now - landedAt >= STEP_HOLD * 1000
      ) {
        target = Math.min(want, target + 1 / STEPS);
        follow = gsap.to(prog, {
          v: target,
          duration: STEP_DUR,
          ease: 'annnimateInOut',
          onComplete: () => {
            landedAt = performance.now();
          },
        });
      }
      paint();
      if (
        target >= 1 &&
        prog.v >= FINISH_AT &&
        smoothstep(MARK_FROM, 1, flow.v) >= MARK_REVEAL
      ) {
        finish();
      }
    }

    function handleResize() {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        measure();
        measureCount();
        if (running) {
          buildBlobs();
          paint();
        }
      }, 150);
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        finishImmediatelyRef.current();
      }
    }

    function handleVisibility() {
      if (document.hidden) gsap.globalTimeline.pause();
      else gsap.globalTimeline.resume();
    }

    measure();
    buildBlobs();
    buildCounter();
    measureCount();
    applyClip();
    paint();

    gsap.ticker.add(tick);
    window.addEventListener('resize', handleResize);
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('visibilitychange', handleVisibility);
    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (running) measureCount();
      });
    }

    return () => {
      running = false;
      gsap.ticker.remove(tick);
      if (exitTl) exitTl.kill();
      if (follow) follow.kill();
      gsap.killTweensOf([gooState, clip]);
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [blobs, goo, minDuration, revealDuration, visible]);

  if (!visible) {
    return null;
  }

  const filterId = `gp-blobs-${filterUid}`;

  return (
    <div
      ref={containerRef}
      data-testid="gooey-preloader"
      className="gp_overlay"
    >
      <div
        ref={loaderRef}
        className="gp_loader"
        role="progressbar"
        aria-label="Loading the page"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
      >
        <svg
          ref={svgRef}
          className="gp_goo"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <filter
              id={filterId}
              x="-50%"
              y="-50%"
              width="200%"
              height="200%"
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur
                ref={blobBlurRef}
                in="SourceGraphic"
                stdDeviation="0"
              />
              <feColorMatrix
                mode="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9"
              />
            </filter>
          </defs>
          <g
            ref={blobGroupRef}
            className="gp_blobs"
            filter={`url(#${filterId})`}
          />
        </svg>
        <p ref={countRef} className="gp_count" aria-hidden="true" />
      </div>

      <svg
        ref={markRef}
        data-testid="gooey-mark"
        className="gp_mark"
        viewBox="0 0 64 64"
        aria-hidden="true"
        focusable="false"
      >
        {/* Crisp geometric SM monogram */}
        <path
          d="M25 22c-2-2.2-6.5-2.5-8.5-.3-2 2.2-.8 5 2.5 6.4l3.6 1.5c3.2 1.3 4.4 4.2 2.2 6.8-2.3 2.7-7.4 2.6-9.8-.2"
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M32 38V21l7.5 10.5L47 21v17"
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <button
        type="button"
        onClick={handleSkip}
        className="gp_skip font-label"
        aria-label="Skip intro preloader"
      >
        Skip<span className="hidden md:inline"> · Esc</span>
      </button>
    </div>
  );
}

export default GooeyPreloader;
