import type { HeroLook } from '../data/types';

export const MAX_BUTTERFLIES = 2;
export const MAX_INTERACTIVE_BLOOMS = 8;
export const STATIC_BLOOM_AGE_MS = 10_000;

export type Point2D = [number, number];
export type FlowerKind = 'rose' | 'blossom' | 'daisy';

export interface GardenPalette {
  stem: string;
  leaf: string;
  vein: string;
  rose: string;
  blossom: string;
  blossomStamen: string;
  daisy: string;
  daisyCenter: string;
  line: string;
  text: string;
  butterflyWing: string;
  butterflySpot: string;
  butterflyBody: string;
}

export interface MeasuredCharBox {
  ch: string;
  tx: number;
  ty: number;
  tw: number;
  fontSize: number;
  lineIndex?: number;
  lineCount?: number;
}

export interface GardenLayoutOptions {
  width: number;
  height: number;
  density?: number;
  seed?: number;
  fontFamily?: string;
}

export interface WeaveSegment {
  u0: number;
  u1: number;
  layer: 0 | 1;
}

export interface ThornSpec {
  u: number;
  s: -1 | 1;
}

export interface StemElement {
  t: 'stem';
  id: number;
  kind: 'vine' | 'curl';
  pts: Point2D[];
  segs: WeaveSegment[];
  d0: number;
  dur: number;
  w: number;
  thorns: ThornSpec[];
}

export interface LeafElement {
  t: 'leaf';
  id: number;
  x: number;
  y: number;
  a: number;
  L: number;
  bend: number;
  layer: 0 | 1;
  d0: number;
}

export interface FlowerElement {
  t: FlowerKind;
  id: number;
  x: number;
  y: number;
  R: number;
  rot: number;
  ph1: number;
  ph2: number;
  turns: number;
  petalCount: number;
  layer: 0 | 1;
  d0: number;
}

export type GardenElement = StemElement | LeafElement | FlowerElement;

export interface GardenLetter {
  ch: string;
  id: number;
  tx: number;
  ty: number;
  tw: number;
  fontSize: number;
  ws: number;
  wi: number;
  birthOffset: number;
  lean: [number, number];
  els: GardenElement[];
  endEls: GardenElement[] | null;
}

export interface PerchPoint {
  id: number;
  x: number;
  y: number;
  R: number;
}

export interface Butterfly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  st: 'fly' | 'sit' | 'wander' | 'leave';
  pid: number | null;
  hx: number;
  hy: number;
  ex: number;
  ey: number;
  t0: number;
  ph: number;
  sz: number;
  seed: number;
  ang: number;
  open: number;
}

export interface InteractiveBloom {
  id: number;
  x: number;
  y: number;
  R: number;
  rot: number;
  kind: FlowerKind;
  ph1: number;
  ph2: number;
  turns: number;
  petalCount: number;
  t0: number;
  stemPts: Point2D[];
  leafA: number;
}

export interface SettledGardenCache {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  dpr: number;
  palette: GardenPalette;
}

export interface GardenScene {
  width: number;
  height: number;
  density: number;
  fontFamily: string;
  baseFontSize: number;
  letters: GardenLetter[];
  flies: Butterfly[];
  interactiveBlooms: InteractiveBloom[];
  perches: PerchPoint[];
  pointer: { x: number | null; y: number | null };
  faceAngles: Record<number, [number, number]>;
  bloomStartTime: number | null;
  lastFrameTime: number;
  lastFlyTime: number;
  nextInteractiveId: number;
  settledCache?: SettledGardenCache | null;
}

const LOOK_GARDEN_PALETTES: Record<string, GardenPalette> = {
  'crimson-couture': {
    stem: '#34D399',
    leaf: '#10B981',
    vein: 'rgba(0, 0, 0, 0.42)',
    rose: '#E11D48',
    blossom: '#FF9EB5',
    blossomStamen: '#FEF08A',
    daisy: '#FFFFFF',
    daisyCenter: '#FBBF24',
    line: '#FDA4AF',
    text: '#FFFFFF',
    butterflyWing: '#FFFFFF',
    butterflySpot: '#E11D48',
    butterflyBody: '#34D399',
  },
  'midnight-emerald': {
    stem: '#6EE7B7',
    leaf: '#1FA463',
    vein: 'rgba(0, 0, 0, 0.42)',
    rose: '#FB7185',
    blossom: '#D0FA3F',
    blossomStamen: '#ECFCCB',
    daisy: '#FFFFFF',
    daisyCenter: '#D0FA3F',
    line: '#ECFCCB',
    text: '#FFFFFF',
    butterflyWing: '#FFFFFF',
    butterflySpot: '#D0FA3F',
    butterflyBody: '#6EE7B7',
  },
  'electric-cobalt': {
    stem: '#38BDF8',
    leaf: '#2563EB',
    vein: 'rgba(0, 0, 0, 0.42)',
    rose: '#60A5FA',
    blossom: '#BAE6FD',
    blossomStamen: '#FEF9C3',
    daisy: '#FFFFFF',
    daisyCenter: '#FDE047',
    line: '#DBEAFE',
    text: '#FFFFFF',
    butterflyWing: '#FFFFFF',
    butterflySpot: '#3B82F6',
    butterflyBody: '#60A5FA',
  },
  'periwinkle-couture': {
    stem: '#2DD4BF',
    leaf: '#14B8A6',
    vein: 'rgba(0, 0, 0, 0.42)',
    rose: '#818CF8',
    blossom: '#F472B6',
    blossomStamen: '#FDE68A',
    daisy: '#FFFFFF',
    daisyCenter: '#F9A8D4',
    line: '#FBCFE8',
    text: '#FFFFFF',
    butterflyWing: '#FFFFFF',
    butterflySpot: '#818CF8',
    butterflyBody: '#2FB8A6',
  },
};

export function resolveGardenPalette(look: HeroLook): GardenPalette {
  const curated = LOOK_GARDEN_PALETTES[look.id];
  if (curated) return { ...curated };

  return {
    stem: look.palette.accentSecondary,
    leaf: look.palette.accentPrimary,
    vein: 'rgba(0, 0, 0, 0.42)',
    rose: look.palette.accentPrimary,
    blossom: look.palette.accentSecondary,
    blossomStamen: '#FDE68A',
    daisy: '#FFFFFF',
    daisyCenter: look.palette.accentSecondary,
    line: look.palette.accentSecondary,
    text: '#FFFFFF',
    butterflyWing: '#FFFFFF',
    butterflySpot: look.palette.accentPrimary,
    butterflyBody: look.palette.accentSecondary,
  };
}

const HEX_CACHE = new Map<string, [number, number, number] | null>();

function parseHex(hex: string): [number, number, number] | null {
  const cached = HEX_CACHE.get(hex);
  if (cached !== undefined) return cached;

  const clean = hex.trim();
  let parsed: [number, number, number] | null = null;
  const six = /^#([0-9a-fA-F]{6})$/.exec(clean);
  if (six) {
    const n = parseInt(six[1], 16);
    parsed = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  } else {
    const three = /^#([0-9a-fA-F]{3})$/.exec(clean);
    if (three) {
      const s = three[1];
      parsed = [
        parseInt(s[0] + s[0], 16),
        parseInt(s[1] + s[1], 16),
        parseInt(s[2] + s[2], 16),
      ];
    }
  }
  HEX_CACHE.set(hex, parsed);
  return parsed;
}

export function lerpHex(a: string, b: string, t: number): string {
  const clamped = Math.max(0, Math.min(1, t));
  const pa = parseHex(a);
  const pb = parseHex(b);
  if (!pa || !pb) return clamped < 0.5 ? a : b;

  const r = Math.round(pa[0] + (pb[0] - pa[0]) * clamped);
  const g = Math.round(pa[1] + (pb[1] - pa[1]) * clamped);
  const bl = Math.round(pa[2] + (pb[2] - pa[2]) * clamped);
  return `#${((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1)}`;
}

function palettesEqual(a: GardenPalette, b: GardenPalette): boolean {
  return (
    a === b ||
    (a.stem === b.stem &&
      a.leaf === b.leaf &&
      a.vein === b.vein &&
      a.rose === b.rose &&
      a.blossom === b.blossom &&
      a.blossomStamen === b.blossomStamen &&
      a.daisy === b.daisy &&
      a.daisyCenter === b.daisyCenter &&
      a.line === b.line &&
      a.text === b.text &&
      a.butterflyWing === b.butterflyWing &&
      a.butterflySpot === b.butterflySpot &&
      a.butterflyBody === b.butterflyBody)
  );
}

export function lerpGardenPalette(
  current: GardenPalette,
  target: GardenPalette,
  t: number,
): GardenPalette {
  if (t >= 1 || palettesEqual(current, target)) return target;
  return {
    stem: lerpHex(current.stem, target.stem, t),
    leaf: lerpHex(current.leaf, target.leaf, t),
    vein: target.vein,
    rose: lerpHex(current.rose, target.rose, t),
    blossom: lerpHex(current.blossom, target.blossom, t),
    blossomStamen: lerpHex(current.blossomStamen, target.blossomStamen, t),
    daisy: lerpHex(current.daisy, target.daisy, t),
    daisyCenter: lerpHex(current.daisyCenter, target.daisyCenter, t),
    line: lerpHex(current.line, target.line, t),
    text: lerpHex(current.text, target.text, t),
    butterflyWing: lerpHex(current.butterflyWing, target.butterflyWing, t),
    butterflySpot: lerpHex(current.butterflySpot, target.butterflySpot, t),
    butterflyBody: lerpHex(current.butterflyBody, target.butterflyBody, t),
  };
}

// ---------- deterministic PRNG & math ----------

function hashFloat(n: number): number {
  const x = Math.sin(n) * 43758.5453;
  return x - Math.floor(x);
}

function createRng(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function springEase(t: number, k = 7, w = 16): number {
  if (t <= 0) return 0;
  return 1 - Math.exp(-t * k) * Math.cos(t * w);
}

function easeOutCubic(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return 1 - Math.pow(1 - t, 3);
}

function cubicBezier(
  a: Point2D,
  b: Point2D,
  c: Point2D,
  d: Point2D,
  n: number,
): Point2D[] {
  const pts: Point2D[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    pts.push([
      u * u * u * a[0] +
        3 * u * u * t * b[0] +
        3 * u * t * t * c[0] +
        t * t * t * d[0],
      u * u * u * a[1] +
        3 * u * u * t * b[1] +
        3 * u * t * t * c[1] +
        t * t * t * d[1],
    ]);
  }
  return pts;
}

function pointAndAngleAt(pts: Point2D[], u: number): [Point2D, number] {
  const n = pts.length;
  const i = Math.min(n - 2, Math.max(1, Math.round(u * (n - 1))));
  return [
    pts[i],
    Math.atan2(pts[i + 1][1] - pts[i - 1][1], pts[i + 1][0] - pts[i - 1][0]),
  ];
}

function jitterX(id: number, f: number, amp: number): number {
  return amp ? (hashFloat(id * 1.37 + f * 7.13) * 2 - 1) * amp : 0;
}

function jitterY(id: number, f: number, amp: number): number {
  return amp ? (hashFloat(id * 2.71 + f * 3.11) * 2 - 1) * amp : 0;
}

function jitterA(id: number, f: number, amp: number): number {
  return amp ? (hashFloat(id * 5.3 + f * 1.7) * 2 - 1) * 0.035 : 0;
}

function vinePoints(
  base: Point2D,
  dir: number,
  len: number,
  amp: number,
  waves: number,
  ph: number,
  bend: number,
  n = 36,
): Point2D[] {
  const pts: Point2D[] = [[base[0], base[1]]];
  const step = len / n;
  let x = base[0];
  let y = base[1];
  for (let i = 1; i <= n; i++) {
    const u = i / n;
    const a =
      dir + bend * u + amp * Math.sin(u * Math.PI * waves + ph) * Math.min(1, u * 3);
    x += Math.cos(a) * step;
    y += Math.sin(a) * step;
    pts.push([x, y]);
  }
  return pts;
}

function curlTip(pts: Point2D[], sign: number, rad: number): Point2D[] {
  const n = pts.length;
  const e = pts[n - 1];
  const a = Math.atan2(e[1] - pts[n - 2][1], e[0] - pts[n - 2][0]);
  const c: Point2D = [e[0] - Math.sin(a) * sign * rad, e[1] + Math.cos(a) * sign * rad];
  const a0 = Math.atan2(e[1] - c[1], e[0] - c[0]);
  for (let i = 1; i <= 14; i++) {
    const u = i / 14;
    const t = a0 + sign * u * Math.PI * 1.6;
    const rr = rad * (1 - 0.5 * u);
    pts.push([c[0] + Math.cos(t) * rr, c[1] + Math.sin(t) * rr]);
  }
  return pts;
}

function buildWeave(r: () => number, startLayer: 0 | 1): WeaveSegment[] {
  const cuts: number[] = [];
  const nc = 1 + Math.floor(r() * 3);
  for (let i = 0; i < nc; i++) cuts.push(0.15 + r() * 0.7);
  cuts.sort((a, b) => a - b);

  const segs: WeaveSegment[] = [];
  let u0 = 0;
  let layer: 0 | 1 = startLayer;
  for (const c of cuts) {
    if (c <= u0) continue;
    segs.push({ u0, u1: c, layer });
    if (r() < 0.3) {
      const gap = 0.02 + r() * 0.03;
      u0 = Math.min(0.98, c + gap);
    } else {
      u0 = c;
    }
    layer = layer === 0 ? 1 : 0;
  }
  segs.push({ u0, u1: 1, layer });
  return segs;
}

function layerAt(segs: WeaveSegment[], u: number): 0 | 1 {
  for (const s of segs) {
    if (u >= s.u0 && u <= s.u1) return s.layer;
  }
  return segs[segs.length - 1].layer;
}

// ---------- procedural growth ----------

interface WordParams {
  flowerP: number;
  leafy: number;
  dens: number;
  lean: number;
  big: number;
  curvy: number;
  bridgeP: number;
  w: number;
}

interface GrowOptions {
  base?: Point2D;
  dir?: number;
  len?: number;
  pts?: Point2D[];
  d0: number;
  depth?: number;
  layer0?: 0 | 1;
  tip?: FlowerKind | 'flower' | 'fan' | 'leaf' | 'curl' | null;
  preferredFlower?: FlowerKind;
}

function wordParams(ws: number, density: number): WordParams {
  const r = createRng(ws * 7 + 13);
  return {
    flowerP: (0.54 + r() * 0.18) * Math.min(1.22, 0.48 + density * 0.96),
    leafy: (0.6 + r() * 0.8) * density,
    dens: density,
    lean: (r() - 0.5) * 0.6,
    big: 0.85 + r() * 0.4,
    curvy: 0.8 + r() * 0.6,
    bridgeP: Math.min(0.75, (0.34 + r() * 0.24) * density),
    w: 0.5,
  };
}

function pickFlowerKind(r: () => number, preferred?: FlowerKind): FlowerKind {
  if (preferred) return preferred;
  const roll = r();
  if (roll < 0.42) return 'rose';
  if (roll < 0.72) return 'blossom';
  return 'daisy';
}

function growBranch(
  r: () => number,
  elements: GardenElement[],
  nextId: () => number,
  p: WordParams,
  o: GrowOptions,
): Point2D[] {
  const rawTip =
    o.tip ||
    (r() < p.flowerP ? 'flower' : r() < 0.45 ? 'fan' : r() < 0.6 ? 'leaf' : 'curl');
  const isFlowerTip =
    rawTip === 'flower' ||
    rawTip === 'rose' ||
    rawTip === 'blossom' ||
    rawTip === 'daisy';

  let pts =
    o.pts ||
    vinePoints(
      o.base ?? [0, 0],
      o.dir ?? -Math.PI / 2,
      o.len ?? 0.7,
      (0.35 + r() * 0.45) * p.curvy,
      1 + r() * 1.6,
      r() * 6.28,
      (r() - 0.5) * 1.2,
      36,
    );

  if (rawTip === 'curl') {
    pts = curlTip(pts, r() < 0.5 ? -1 : 1, 0.05 + r() * 0.05);
  }

  const segs = buildWeave(r, o.layer0 != null ? o.layer0 : r() < 0.5 ? 0 : 1);
  const dur = Math.max(320, (o.len || 0.8) * 620);
  const thorns: ThornSpec[] = [];
  const nt = Math.floor(r() * 2.4);
  for (let i = 0; i < nt; i++) {
    thorns.push({ u: 0.15 + r() * 0.65, s: r() < 0.5 ? -1 : 1 });
  }

  elements.push({
    t: 'stem',
    id: nextId(),
    kind: rawTip === 'curl' ? 'curl' : 'vine',
    pts,
    segs,
    d0: o.d0,
    dur,
    w: o.depth ? 0.82 : 1,
    thorns,
  });

  let nl = Math.floor(r() * 2.6 * p.leafy);
  if (nl === 0 && p.leafy >= 0.35) {
    nl = 1;
  }
  let sd: -1 | 1 = r() < 0.5 ? -1 : 1;
  for (let i = 0; i < nl; i++) {
    const u = 0.25 + r() * 0.6;
    const [q, a] = pointAndAngleAt(pts, u);
    sd = sd === 1 ? -1 : 1;
    elements.push({
      t: 'leaf',
      id: nextId(),
      x: q[0],
      y: q[1],
      a: a + sd * (0.55 + r() * 0.5),
      L: (0.14 + r() * 0.2) * (o.depth ? 0.8 : 1),
      bend: (r() - 0.5) * 1.2,
      layer: layerAt(segs, u),
      d0: o.d0 + dur * u,
    });
  }

  const [tp, ta] = pointAndAngleAt(pts, 1);
  const td = o.d0 + dur * 0.8;
  const tl = layerAt(segs, 1);

  if (isFlowerTip) {
    const flowerType: FlowerKind =
      rawTip === 'flower'
        ? pickFlowerKind(r, o.preferredFlower)
        : rawTip;
    const R = (0.095 + r() * 0.155) * p.big * (o.depth ? 0.78 : 1);
    const over = tp[1] > -0.82 && tp[1] < 0.08 && Math.abs(tp[0]) < p.w * 0.52;
    const layer: 0 | 1 = over ? 0 : r() < 0.62 ? 1 : tl;

    elements.push({
      t: flowerType,
      id: nextId(),
      x: tp[0],
      y: tp[1],
      R,
      rot: (r() - 0.5) * 1.0,
      ph1: r() * 6.28,
      ph2: r() * 6.28,
      turns: 1.8 + r() * 1,
      petalCount: flowerType === 'blossom' ? 5 : 8 + Math.floor(r() * 3),
      layer,
      d0: td,
    });

    if (r() < 0.22 * p.dens) {
      const oo = ta + (r() < 0.5 ? 1 : -1) * 1.3;
      const companionKind = pickFlowerKind(r);
      const cx = tp[0] + Math.cos(oo) * R * 1.35;
      const cy = tp[1] + Math.sin(oo) * R * 1.35;
      const companionOver = cy > -0.82 && cy < 0.08 && Math.abs(cx) < p.w * 0.52;
      const companionLayer: 0 | 1 = companionOver ? 0 : layer;
      elements.push({
        t: companionKind,
        id: nextId(),
        x: cx,
        y: cy,
        R: R * (0.62 + r() * 0.28),
        rot: (r() - 0.5) * 1.2,
        ph1: r() * 6.28,
        ph2: r() * 6.28,
        turns: 1.8 + r(),
        petalCount: companionKind === 'blossom' ? 5 : 8 + Math.floor(r() * 3),
        layer: companionLayer,
        d0: td + 120,
      });
    }
  } else if (rawTip === 'fan') {
    const spread = 0.6 + r() * 0.3;
    for (let j = 0; j < 2; j++) {
      elements.push({
        t: 'leaf',
        id: nextId(),
        x: tp[0],
        y: tp[1],
        a: ta + (j - 0.5) * spread,
        L: 0.2 + r() * 0.18,
        bend: (j - 0.5) * 0.8,
        layer: tl,
        d0: td + j * 60,
      });
    }
  } else if (rawTip === 'leaf') {
    elements.push({
      t: 'leaf',
      id: nextId(),
      x: tp[0],
      y: tp[1],
      a: ta + (r() - 0.5) * 0.3,
      L: 0.16 + r() * 0.16,
      bend: r() - 0.5,
      layer: tl,
      d0: td,
    });
  }

  if (!o.depth && r() < 0.22 * p.dens) {
    const u = 0.35 + r() * 0.35;
    const [q, a] = pointAndAngleAt(pts, u);
    growBranch(r, elements, nextId, p, {
      base: q,
      dir: a + (r() < 0.5 ? -1 : 1) * (0.7 + r() * 0.4),
      len: (o.len || 0.8) * (0.35 + r() * 0.2),
      d0: o.d0 + dur * u,
      depth: 1,
      layer0: layerAt(segs, u),
    });
  }

  return pts;
}

const FLOWER_CYCLE: FlowerKind[] = ['rose', 'blossom', 'daisy'];

export function layoutGardenFromChars(
  chars: MeasuredCharBox[],
  options: GardenLayoutOptions,
): GardenScene {
  const density = options.density ?? 0.95;
  const seed = options.seed ?? 1337;
  const masterRand = createRng(seed * 7919 + 1);

  const letters: GardenLetter[] = [];
  let prev: GardenLetter | null = null;
  let prevLineIndex: number | null = null;
  let uid = 1;

  for (let idx = 0; idx < chars.length; idx++) {
    const box = chars[idx];
    const lineIndex = box.lineIndex ?? 0;
    const lineCount = Math.max(1, box.lineCount ?? 1);
    const allowUp = lineCount === 1 || lineIndex === 0;
    const allowDown = lineCount === 1 || lineIndex === lineCount - 1;
    const id = 9000 + uid++;
    if (box.ch === ' ') {
      const spaceLetter: GardenLetter = {
        ch: ' ',
        id,
        tx: box.tx,
        ty: box.ty,
        tw: box.tw,
        fontSize: box.fontSize,
        ws: 0,
        wi: 0,
        birthOffset: idx * 35,
        lean: [0, 0],
        els: [],
        endEls: null,
      };
      letters.push(spaceLetter);
      prev = spaceLetter;
      prevLineIndex = lineIndex;
      continue;
    }

    const sameWord = prev !== null && prev.ch !== ' ' && prevLineIndex === lineIndex;
    const ws = sameWord && prev ? prev.ws : Math.floor(masterRand() * 1e9);
    const wi = sameWord && prev ? prev.wi + 1 : 0;

    const r = createRng(
      (ws ^ Math.imul(wi + 1, 2654435761)) + Math.floor(masterRand() * 1e6),
    );
    const p = wordParams(ws, density);
    const wNorm = box.fontSize > 0 ? box.tw / box.fontSize : 0.5;
    p.w = wNorm;

    const els: GardenElement[] = [];
    let k0 = 0;
    const nextId = () => id * 100 + k0++;
    const inX = () => (r() - 0.5) * wNorm * 0.7;

    const nextBox = chars[idx + 1];
    const isWordEnd =
      !nextBox || nextBox.ch === ' ' || (nextBox.lineIndex ?? 0) !== lineIndex;
    const isOuterEdge = wi === 0 || isWordEnd;

    let endEls: GardenElement[] | null = null;

    if (allowUp) {
      // Organic asymmetrical clustering: outer word edges get lush 1-3 stem clusters,
      // interior letters leave ~42% clean breathing room with occasional 1-3 stem clusters
      let nUp = 0;
      if (isOuterEdge) {
        const densScale = Math.min(1.15, Math.max(0.25, p.dens / 0.72));
        if (r() < Math.min(0.92, 0.88 * densScale)) {
          const c = r();
          if (c < 0.34) nUp = 1;
          else if (c < 0.75) nUp = p.dens < 0.45 && r() < 0.5 ? 1 : 2;
          else nUp = p.dens < 0.45 ? 2 : 3;
        }
      } else {
        const activeProb = Math.min(0.62, 0.58 * (p.dens / 0.72));
        if (r() < activeProb) {
          const c = r();
          if (c < 0.52) nUp = 1;
          else if (c < 0.83) nUp = p.dens < 0.45 && r() < 0.5 ? 1 : 2;
          else nUp = p.dens < 0.45 ? 2 : 3;
        }
      }

      for (let i = 0; i < nUp; i++) {
        const base: Point2D =
          wi === 0
            ? [-wNorm * (0.36 + r() * 0.16), -0.25 - r() * 0.58]
            : isWordEnd
              ? [wNorm * (0.36 + r() * 0.16), -0.25 - r() * 0.58]
              : [inX(), -0.74 - r() * 0.16];

        const lenRoll = r();
        const len =
          lenRoll < 0.32
            ? 0.16 + r() * 0.14
            : lenRoll < 0.72
              ? 0.32 + r() * 0.22
              : 0.56 + r() * 0.34;

        const edgeBias =
          wi === 0
            ? -0.18 - r() * 0.25
            : isWordEnd
              ? 0.18 + r() * 0.25
              : 0;
        const fanOffset = nUp > 1 ? (i - (nUp - 1) / 2) * (0.45 + r() * 0.3) : 0;
        const dir =
          -Math.PI / 2 + p.lean * 0.5 + edgeBias + fanOffset + (r() - 0.5) * 1.55;

        growBranch(r, els, nextId, p, {
          base,
          dir,
          len,
          d0: 40 + i * 130,
        });
      }

      if (sameWord && prev && (nUp > 0 || r() < 0.35) && r() < p.bridgeP) {
        const prevWNorm = prev.fontSize > 0 ? prev.tw / prev.fontSize : 0.5;
        const px = -(prevWNorm + wNorm) / 2;
        const a: Point2D = [inX(), -0.55 - r() * 0.2];
        const b: Point2D = [px + (r() - 0.5) * 0.25, -0.55 - r() * 0.2];
        const bulge = -(0.24 + r() * 0.16);
        const dx = b[0] - a[0];
        let bridgePts = cubicBezier(
          a,
          [a[0] + dx * 0.15, a[1] + bulge],
          [b[0] - dx * 0.15, b[1] + bulge * 0.9],
          b,
          36,
        );
        if (r() < 0.45) {
          bridgePts = bridgePts.slice(0, Math.floor(bridgePts.length * (0.7 + r() * 0.2)));
        }
        growBranch(r, els, nextId, p, {
          pts: bridgePts,
          len: Math.abs(dx) + Math.abs(bulge),
          d0: 90,
          tip: r() < 0.45 ? 'curl' : r() < 0.78 ? 'leaf' : 'flower',
        });
      }

      // Word-ending upward flourish on last letter before space or end
      if (isWordEnd && r() < Math.min(0.9, p.dens * 1.15)) {
        const er = createRng(ws + wi * 31 + Math.floor(masterRand() * 1e6));
        let ek0 = 50;
        const eNextId = () => id * 100 + ek0++;
        const endCount = r() < p.dens * 0.65 ? 2 : 1;
        endEls = [];
        for (let i = 0; i < endCount; i++) {
          const dir = -Math.PI / 2 + 0.32 + (i - (endCount - 1) / 2) * 0.85 + (er() - 0.5) * 0.4;
          growBranch(er, endEls, eNextId, p, {
            base: [(er() - 0.15) * wNorm * 0.6, -0.48 - er() * 0.25],
            dir,
            len: 0.26 + er() * 0.26,
            d0: 110 + i * 90,
            depth: 1,
            tip: i === 0 ? 'flower' : 'fan',
          });
        }
      }
    }

    if (wi === 0 && r() < Math.min(0.9, p.dens * 1.15)) {
      growBranch(r, els, nextId, p, {
        base: [-wNorm * 0.36, -0.18 - r() * 0.42],
        dir: -Math.PI * 0.72 + (r() - 0.5) * 0.45,
        len: 0.26 + r() * 0.18,
        d0: 120,
        tip: 'curl',
      });
    }

    if (allowDown) {
      let nDown = 0;
      if (isOuterEdge) {
        const densScale = Math.min(1.15, Math.max(0.25, p.dens / 0.72));
        if (r() < Math.min(0.88, 0.82 * densScale)) {
          const c = r();
          if (c < 0.42) nDown = 1;
          else if (c < 0.82) nDown = p.dens < 0.45 && r() < 0.5 ? 1 : 2;
          else nDown = p.dens < 0.45 ? 2 : 3;
        }
      } else {
        const activeProb = Math.min(0.54, 0.48 * (p.dens / 0.72));
        if (r() < activeProb) {
          const c = r();
          if (c < 0.6) nDown = 1;
          else nDown = p.dens < 0.45 ? 1 : 2;
        }
      }

      for (let i = 0; i < nDown; i++) {
        const base: Point2D =
          wi === 0
            ? [-wNorm * (0.36 + r() * 0.16), -0.02 + r() * 0.1]
            : isWordEnd
              ? [wNorm * (0.36 + r() * 0.16), -0.02 + r() * 0.1]
              : [inX(), 0.02 + r() * 0.08];

        const lenRoll = r();
        const len =
          lenRoll < 0.35
            ? 0.16 + r() * 0.1
            : lenRoll < 0.78
              ? 0.26 + r() * 0.14
              : 0.4 + r() * 0.12;

        const downEdgeBias =
          wi === 0
            ? 0.18 + r() * 0.22
            : isWordEnd
              ? -0.18 - r() * 0.22
              : 0;
        const fanOffset = nDown > 1 ? (i - (nDown - 1) / 2) * (0.42 + r() * 0.25) : 0;
        const dir =
          Math.PI / 2 + p.lean * 0.3 + downEdgeBias + fanOffset + (r() - 0.5) * 1.05;

        growBranch(r, els, nextId, p, {
          base,
          dir,
          len,
          d0: 60 + i * 120,
        });
      }

      if (sameWord && prev && (nDown > 0 || r() < 0.35) && r() < p.bridgeP * 0.65) {
        const prevWNorm = prev.fontSize > 0 ? prev.tw / prev.fontSize : 0.5;
        const px = -(prevWNorm + wNorm) / 2;
        const a: Point2D = [inX(), 0.02 + r() * 0.04];
        const b: Point2D = [px + (r() - 0.5) * 0.2, 0.02 + r() * 0.04];
        const bulge = 0.15 + r() * 0.12;
        const dx = b[0] - a[0];
        let bridgePts = cubicBezier(
          a,
          [a[0] + dx * 0.15, a[1] + bulge],
          [b[0] - dx * 0.15, b[1] + bulge * 0.9],
          b,
          36,
        );
        if (r() < 0.45) {
          bridgePts = bridgePts.slice(0, Math.floor(bridgePts.length * (0.7 + r() * 0.2)));
        }
        growBranch(r, els, nextId, p, {
          pts: bridgePts,
          len: Math.abs(dx) + Math.abs(bulge),
          d0: 90,
          tip: r() < 0.45 ? 'curl' : r() < 0.78 ? 'leaf' : 'flower',
        });
      }

      if (isWordEnd && r() < Math.min(0.85, p.dens * 1.05)) {
        const er = createRng(ws + wi * 37 + Math.floor(masterRand() * 1e6));
        let ek0 = 70;
        const eNextId = () => id * 100 + ek0++;
        const endCount = r() < p.dens * 0.6 ? 2 : 1;
        endEls ??= [];
        for (let i = 0; i < endCount; i++) {
          const dir =
            Math.PI / 2 - 0.45 + (i - (endCount - 1) / 2) * 0.75 + (er() - 0.5) * 0.4;
          growBranch(er, endEls, eNextId, p, {
            base: [(er() - 0.15) * wNorm * 0.6, 0.02 + er() * 0.08],
            dir,
            len: 0.22 + er() * 0.2,
            d0: 120 + i * 90,
            depth: 1,
            tip: i === 0 ? 'flower' : 'fan',
          });
        }
      }
    }

    const letter: GardenLetter = {
      ch: box.ch,
      id,
      tx: box.tx,
      ty: box.ty,
      tw: box.tw,
      fontSize: box.fontSize,
      ws,
      wi,
      birthOffset: idx * 38,
      lean: [0, 0],
      els,
      endEls,
    };
    letters.push(letter);
    prev = letter;
    prevLineIndex = lineIndex;
  }

  const baseFontSize =
    letters.find((l) => l.ch !== ' ')?.fontSize || Math.max(44, options.height * 0.32);

  const pad = Math.max(18, baseFontSize * 0.22);
  if (options.width > pad * 2 && options.height > pad * 2) {
    const maxX = options.width - pad;
    const maxY = options.height - pad;
    for (const letter of letters) {
      if (letter.fontSize <= 0) continue;
      const invS = 1 / letter.fontSize;
      const clampX = (nx: number) => {
        const px = letter.tx + nx * letter.fontSize;
        return (Math.min(maxX, Math.max(pad, px)) - letter.tx) * invS;
      };
      const clampY = (ny: number) => {
        const py = letter.ty + ny * letter.fontSize;
        return (Math.min(maxY, Math.max(pad, py)) - letter.ty) * invS;
      };
      const groups = letter.endEls ? [letter.els, letter.endEls] : [letter.els];
      for (const group of groups) {
        for (const el of group) {
          if (el.t === 'stem') {
            for (const pt of el.pts) {
              pt[0] = clampX(pt[0]);
              pt[1] = clampY(pt[1]);
            }
          } else {
            el.x = clampX(el.x);
            el.y = clampY(el.y);
          }
        }
      }
    }
  }

  return {
    width: options.width,
    height: options.height,
    density,
    fontFamily: options.fontFamily ?? '"Big Shoulders Display", sans-serif',
    baseFontSize,
    letters,
    flies: [],
    interactiveBlooms: [],
    perches: [],
    pointer: { x: null, y: null },
    faceAngles: {},
    bloomStartTime: null,
    lastFrameTime: 0,
    lastFlyTime: 0,
    nextInteractiveId: 1,
  };
}

// ---------- interactive spawning ----------

export function spawnInteractiveBloom(
  scene: GardenScene,
  x: number,
  y: number,
  now: number,
): void {
  const id = scene.nextInteractiveId++;
  const r = createRng(id * 997 + Math.floor(now));
  const kind = FLOWER_CYCLE[id % FLOWER_CYCLE.length];
  const R = Math.max(12, scene.baseFontSize * (0.2 + r() * 0.08));
  const dir = -Math.PI / 2 + (r() - 0.5) * 0.8;
  const stemPts = vinePoints([x, y + R * 1.4], dir, R * 1.5, 0.35, 1.2, r() * 6.28, (r() - 0.5) * 0.7, 14);

  scene.interactiveBlooms.push({
    id,
    x,
    y,
    R,
    rot: (r() - 0.5) * 0.8,
    kind,
    ph1: r() * 6.283,
    ph2: r() * 6.283,
    turns: 1.5 + r() * 0.6,
    petalCount: kind === 'blossom' ? 5 : 8 + Math.floor(r() * 3),
    t0: now,
    stemPts,
    leafA: dir + (r() < 0.5 ? 0.6 : -0.6),
  });

  if (scene.interactiveBlooms.length > MAX_INTERACTIVE_BLOOMS) {
    scene.interactiveBlooms.shift();
  }
}

export function spawnButterfly(
  scene: GardenScene,
  x: number,
  y: number,
  now: number,
): void {
  if (scene.flies.length >= MAX_BUTTERFLIES) return;

  const taken = new Set(scene.flies.map((f) => f.pid).filter((id): id is number => id !== null));
  let best: PerchPoint | null = null;
  let bestDist = Infinity;
  for (const p of scene.perches) {
    if (taken.has(p.id)) continue;
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < bestDist) {
      bestDist = d;
      best = p;
    }
  }

  const fromLeft = x < scene.width / 2;
  const sz = Math.max(9, scene.baseFontSize * 0.11);
  scene.flies.push({
    x: fromLeft ? -36 : scene.width + 36,
    y: y + (Math.random() - 0.5) * scene.height * 0.35,
    vx: 0,
    vy: 0,
    st: best ? 'fly' : 'wander',
    pid: best ? best.id : null,
    hx: x,
    hy: y,
    ex: fromLeft ? -60 : scene.width + 60,
    ey: y - scene.height * 0.3,
    t0: now,
    ph: Math.random() * 6,
    sz,
    seed: Math.random() * 100,
    ang: 0,
    open: 0.6,
  });
}

// ---------- Precomputed shape LUTs & reusable scratch buffers ----------

const SCRATCH_PTS = new Float64Array(512);
const RANGE_PTS = new Float64Array(512);

let WARPED_PTS = new Float64Array(8192);
let STEM_OFFSETS = new Int32Array(512);
let STEM_LENS = new Int32Array(512);

const PERCH_BY_ID = new Map<number, PerchPoint>();

// Leaf LUT (N = 10)
const LEAF_N = 10;
const LEAF_SIN_PI_U = new Float64Array(LEAF_N + 1);
const LEAF_HW_FACTOR = new Float64Array(LEAF_N + 1);
for (let i = 0; i <= LEAF_N; i++) {
  const u = i / LEAF_N;
  LEAF_SIN_PI_U[i] = Math.sin(Math.PI * u);
  LEAF_HW_FACTOR[i] = 0.19 * Math.sin(Math.PI * Math.pow(u, 0.8));
}
const LEAF_VEIN_U = new Float64Array(7);
const LEAF_VEIN_SIN = new Float64Array(7);
for (let i = 0; i <= 6; i++) {
  const u = 0.08 + (0.72 * i) / 6;
  LEAF_VEIN_U[i] = u;
  LEAF_VEIN_SIN[i] = Math.sin(Math.PI * u);
}

// Cherry blossom LUT (steps = 16, disc = 10)
const BLOSSOM_STEPS = 16;
const BLOSSOM_LX = new Float64Array(BLOSSOM_STEPS + 1);
const BLOSSOM_LY = new Float64Array(BLOSSOM_STEPS + 1);
for (let k = 0; k <= BLOSSOM_STEPS; k++) {
  const th = (k / BLOSSOM_STEPS) * Math.PI * 2;
  const c = Math.cos(th);
  const notch = 1 - 0.18 * Math.pow(Math.max(0, c), 6);
  BLOSSOM_LX[k] = 0.58 + c * 0.52 * notch;
  BLOSSOM_LY[k] = Math.sin(th) * 0.42;
}
const BLOSSOM_DISC_COS = new Float64Array(10);
const BLOSSOM_DISC_SIN = new Float64Array(10);
for (let k = 0; k < 10; k++) {
  const th = (k / 10) * Math.PI * 2;
  BLOSSOM_DISC_COS[k] = Math.cos(th) * 0.16;
  BLOSSOM_DISC_SIN[k] = Math.sin(th) * 0.16;
}

// Daisy LUT (steps = 12, disc = 14)
const DAISY_STEPS = 12;
const DAISY_LX = new Float64Array(DAISY_STEPS);
const DAISY_LY = new Float64Array(DAISY_STEPS);
for (let k = 0; k < DAISY_STEPS; k++) {
  const th = (k / DAISY_STEPS) * Math.PI * 2;
  DAISY_LX[k] = 0.56 + Math.cos(th) * 0.5;
  DAISY_LY[k] = Math.sin(th) * 0.22;
}
const DAISY_DISC_COS = new Float64Array(14);
const DAISY_DISC_SIN = new Float64Array(14);
for (let k = 0; k < 14; k++) {
  const th = (k / 14) * Math.PI * 2;
  DAISY_DISC_COS[k] = Math.cos(th) * 0.3;
  DAISY_DISC_SIN[k] = Math.sin(th) * 0.3;
}

// Butterfly LUT (wing = 18, body = 14)
const BF_WING_COS = new Float64Array(18);
const BF_WING_SIN = new Float64Array(18);
for (let k = 0; k < 18; k++) {
  const th = (k / 18) * Math.PI * 2;
  const r = 1 + 0.08 * Math.sin(th * 3);
  BF_WING_COS[k] = Math.cos(th) * r;
  BF_WING_SIN[k] = Math.sin(th) * r;
}
const BF_BODY_COS = new Float64Array(14);
const BF_BODY_SIN = new Float64Array(14);
for (let k = 0; k < 14; k++) {
  const th = (k / 14) * Math.PI * 2;
  BF_BODY_COS[k] = Math.cos(th) * 0.08;
  BF_BODY_SIN[k] = Math.sin(th) * 0.48;
}

const ROSE_PETALS: readonly [number, number, number, number, number, number, number][] = [
  [0, -0.36, 0.56, 0.54, 0, 0, 0],
  [-0.5, -0.06, 0.6, 0.6, -0.35, 0, 0],
  [0.52, -0.06, 0.6, 0.6, 0.35, 0, 0],
  [-0.42, 0.3, 0.62, 0.48, 0.2, 0.12, 1],
  [0.47, 0.3, 0.62, 0.48, -0.2, 0.12, 1],
  [0.05, 0.42, 0.56, 0.38, 0, 0.14, 0],
];

// ---------- Canvas 2D rendering primitives ----------

function traceFlatPath(
  ctx: CanvasRenderingContext2D,
  buf: Float64Array,
  offset: number,
  count: number,
  closed: boolean,
): void {
  if (count < 2) return;
  if (closed) {
    const lastIdx = offset + (count - 1) * 2;
    const startX = (buf[lastIdx] + buf[offset]) * 0.5;
    const startY = (buf[lastIdx + 1] + buf[offset + 1]) * 0.5;
    ctx.moveTo(startX, startY);
    for (let i = 0; i < count; i++) {
      const cur = offset + i * 2;
      const nxt = offset + ((i + 1) % count) * 2;
      ctx.quadraticCurveTo(
        buf[cur],
        buf[cur + 1],
        (buf[cur] + buf[nxt]) * 0.5,
        (buf[cur + 1] + buf[nxt + 1]) * 0.5,
      );
    }
    ctx.closePath();
  } else {
    ctx.moveTo(buf[offset], buf[offset + 1]);
    for (let i = 1; i < count - 1; i++) {
      const cur = offset + i * 2;
      ctx.quadraticCurveTo(
        buf[cur],
        buf[cur + 1],
        (buf[cur] + buf[cur + 2]) * 0.5,
        (buf[cur + 1] + buf[cur + 3]) * 0.5,
      );
    }
    const endIdx = offset + (count - 1) * 2;
    ctx.lineTo(buf[endIdx], buf[endIdx + 1]);
  }
}

function fillFlat(
  ctx: CanvasRenderingContext2D,
  buf: Float64Array,
  count: number,
  col: string,
): void {
  ctx.beginPath();
  traceFlatPath(ctx, buf, 0, count, true);
  ctx.fillStyle = col;
  ctx.fill();
}

function strokeFlat(
  ctx: CanvasRenderingContext2D,
  buf: Float64Array,
  count: number,
  col: string,
  w: number,
): void {
  ctx.beginPath();
  traceFlatPath(ctx, buf, 0, count, false);
  ctx.strokeStyle = col;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function strokeRangeFlat(
  ctx: CanvasRenderingContext2D,
  buf: Float64Array,
  offset: number,
  ptCount: number,
  a: number,
  b: number,
  col: string,
  w: number,
): void {
  const n = ptCount - 1;
  if (n < 1) return;
  const ia = a * n;
  const ib = b * n;

  const i0 = Math.min(n - 1, Math.max(0, Math.floor(ia)));
  const f0 = ia - i0;
  const idx0 = offset + i0 * 2;
  RANGE_PTS[0] = buf[idx0] + (buf[idx0 + 2] - buf[idx0]) * f0;
  RANGE_PTS[1] = buf[idx0 + 1] + (buf[idx0 + 3] - buf[idx0 + 1]) * f0;
  let out = 1;

  for (let i = Math.floor(ia) + 1; i < ib; i++) {
    const idx = offset + i * 2;
    RANGE_PTS[out * 2] = buf[idx];
    RANGE_PTS[out * 2 + 1] = buf[idx + 1];
    out++;
  }

  const i1 = Math.min(n - 1, Math.max(0, Math.floor(ib)));
  const f1 = ib - i1;
  const idx1 = offset + i1 * 2;
  RANGE_PTS[out * 2] = buf[idx1] + (buf[idx1 + 2] - buf[idx1]) * f1;
  RANGE_PTS[out * 2 + 1] = buf[idx1 + 1] + (buf[idx1 + 3] - buf[idx1 + 1]) * f1;
  out++;

  if (out >= 2) {
    strokeFlat(ctx, RANGE_PTS, out, col, w);
  }
}

function strokePoint2DRange(
  ctx: CanvasRenderingContext2D,
  P: Point2D[],
  a: number,
  b: number,
  col: string,
  w: number,
): void {
  const n = P.length - 1;
  if (n < 1) return;
  const ia = a * n;
  const ib = b * n;

  const i0 = Math.min(n - 1, Math.max(0, Math.floor(ia)));
  const f0 = ia - i0;
  RANGE_PTS[0] = P[i0][0] + (P[i0 + 1][0] - P[i0][0]) * f0;
  RANGE_PTS[1] = P[i0][1] + (P[i0 + 1][1] - P[i0][1]) * f0;
  let out = 1;

  for (let i = Math.floor(ia) + 1; i < ib; i++) {
    RANGE_PTS[out * 2] = P[i][0];
    RANGE_PTS[out * 2 + 1] = P[i][1];
    out++;
  }

  const i1 = Math.min(n - 1, Math.max(0, Math.floor(ib)));
  const f1 = ib - i1;
  RANGE_PTS[out * 2] = P[i1][0] + (P[i1 + 1][0] - P[i1][0]) * f1;
  RANGE_PTS[out * 2 + 1] = P[i1][1] + (P[i1 + 1][1] - P[i1][1]) * f1;
  out++;

  if (out >= 2) {
    strokeFlat(ctx, RANGE_PTS, out, col, w);
  }
}

function drawThornFlat(
  ctx: CanvasRenderingContext2D,
  buf: Float64Array,
  offset: number,
  ptCount: number,
  u: number,
  s: -1 | 1,
  S: number,
  col: string,
): void {
  const i = Math.min(ptCount - 2, Math.max(1, Math.round(u * (ptCount - 1))));
  const idx = offset + i * 2;
  const px = buf[idx];
  const py = buf[idx + 1];
  const a = Math.atan2(buf[idx + 3] - buf[idx - 1], buf[idx + 2] - buf[idx - 2]);
  const d = a + s * 2.3;
  const L = S * 0.045;
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(px + Math.cos(d) * L, py + Math.sin(d) * L);
  ctx.strokeStyle = col;
  ctx.lineWidth = S * 0.02;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function drawLeaf(
  ctx: CanvasRenderingContext2D,
  bx: number,
  by: number,
  a: number,
  L: number,
  bend: number,
  pal: GardenPalette,
): void {
  if (L < 0.5) return;
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  const px = -sa;
  const py = ca;
  const bendScale = bend * 0.15 * L;

  // Index 0: base (u = 0, b = 0, w = 0)
  SCRATCH_PTS[0] = bx;
  SCRATCH_PTS[1] = by;

  // Index 1..9: s1[1..9], and Index 12..20: s2[9..1]
  for (let i = 1; i < LEAF_N; i++) {
    const u = i / LEAF_N;
    const b = LEAF_SIN_PI_U[i] * bendScale;
    const cx = bx + ca * u * L + px * b;
    const cy = by + sa * u * L + py * b;
    const w = L * LEAF_HW_FACTOR[i];
    SCRATCH_PTS[i * 2] = cx + px * w;
    SCRATCH_PTS[i * 2 + 1] = cy + py * w;
    const revIdx = (21 - i) * 2;
    SCRATCH_PTS[revIdx] = cx - px * w;
    SCRATCH_PTS[revIdx + 1] = cy - py * w;
  }

  // Index 10 & 11: tip (u = 1)
  const tipX = bx + ca * L;
  const tipY = by + sa * L;
  SCRATCH_PTS[20] = tipX;
  SCRATCH_PTS[21] = tipY;
  SCRATCH_PTS[22] = tipX;
  SCRATCH_PTS[23] = tipY;

  // Index 21: base
  SCRATCH_PTS[42] = bx;
  SCRATCH_PTS[43] = by;

  fillFlat(ctx, SCRATCH_PTS, 22, pal.leaf);

  if (L > 6) {
    for (let i = 0; i <= 6; i++) {
      const u = LEAF_VEIN_U[i];
      const b = LEAF_VEIN_SIN[i] * bendScale;
      SCRATCH_PTS[i * 2] = bx + ca * u * L + px * b;
      SCRATCH_PTS[i * 2 + 1] = by + sa * u * L + py * b;
    }
    strokeFlat(ctx, SCRATCH_PTS, 7, pal.vein, Math.max(0.8, L * 0.03));
  }
}

function drawRose(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  R: number,
  rot: number,
  e: Pick<FlowerElement, 'ph1' | 'ph2' | 'turns'>,
  age: number,
  tlX: number,
  tlY: number,
  hasTl: boolean,
  pal: GardenPalette,
): void {
  const cr = Math.cos(rot);
  const sr = Math.sin(rot);
  const tm = hasTl ? Math.hypot(tlX, tlY) : 0;
  const ux = tm ? tlX / tm : 0;
  const uy = tm ? tlY / tm : 0;
  const sq = -0.28 * tm;
  const ax0 = 0;
  const ay0 = 0.5;
  const lw = Math.max(0.8, R * 0.045);
  const st = 85;

  for (let i = 0; i < ROSE_PETALS.length; i++) {
    const q = ROSE_PETALS[i];
    const s = springEase((age - i * st) / 1000, 8, 14);
    if (s <= 0.001) continue;
    const open = (1 - Math.min(1, s)) * (q[0] < 0 ? 0.5 : -0.5);
    const ang = q[4] + open;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const z = q[5];

    for (let k = 0; k < 22; k++) {
      const th = (k / 22) * Math.PI * 2;
      const rr = 1 + 0.08 * Math.sin(3 * th + e.ph1 + i) + 0.04 * Math.sin(5 * th + e.ph2);
      const lx = Math.cos(th) * q[2] * rr;
      const ly = Math.sin(th) * q[3] * rr;
      const px = q[0] + lx * ca - ly * sa;
      const py = q[1] + lx * sa + ly * ca;
      const tx0 = (ax0 + (px - ax0) * s) * R;
      const ty0 = (ay0 + (py - ay0) * s) * R;
      let dx = tx0 * cr - ty0 * sr;
      let dy = tx0 * sr + ty0 * cr;
      if (tm) {
        const kk = (dx * ux + dy * uy) * sq;
        dx += kk * ux + tlX * R * z;
        dy += kk * uy + tlY * R * z;
      }
      SCRATCH_PTS[k * 2] = cx + dx;
      SCRATCH_PTS[k * 2 + 1] = cy + dy;
    }
    fillFlat(ctx, SCRATCH_PTS, 22, pal.rose);

    if (q[6] && R >= 12 && s > 0.4) {
      for (let k = 0; k <= 12; k++) {
        const th = Math.PI * (1.18 + (0.64 * k) / 12);
        const rr = 1 + 0.08 * Math.sin(3 * th + e.ph1 + i) + 0.04 * Math.sin(5 * th + e.ph2);
        const lx = Math.cos(th) * q[2] * rr;
        const ly = Math.sin(th) * q[3] * rr;
        const px = q[0] + lx * ca - ly * sa;
        const py = q[1] + lx * sa + ly * ca;
        const tx0 = (ax0 + (px - ax0) * s) * R;
        const ty0 = (ay0 + (py - ay0) * s) * R;
        let dx = tx0 * cr - ty0 * sr;
        let dy = tx0 * sr + ty0 * cr;
        if (tm) {
          const kk = (dx * ux + dy * uy) * sq;
          dx += kk * ux + tlX * R * z;
          dy += kk * uy + tlY * R * z;
        }
        SCRATCH_PTS[k * 2] = cx + dx;
        SCRATCH_PTS[k * 2 + 1] = cy + dy;
      }
      strokeRangeFlat(ctx, SCRATCH_PTS, 0, 13, 0, Math.min(1, (s - 0.4) / 0.5), pal.line, lw * 0.8);
    }
  }

  const fr = easeOutCubic((age - ROSE_PETALS.length * st - 80) / 520);
  if (fr > 0 && R > 3) {
    const turns = R < 20 ? Math.min(e.turns, 1.3) : R < 32 ? e.turns * 0.8 : e.turns;
    for (let i = 0; i <= 54; i++) {
      const u = i / 54;
      const th = e.ph1 + u * turns * Math.PI * 2;
      const rr = R * (0.08 + 0.57 * u);
      const tx0 = Math.cos(th) * rr * 1.05;
      const ty0 = Math.sin(th) * rr * 0.72 - 0.12 * R;
      const z = 0.34 - 0.24 * u;
      let dx = tx0 * cr - ty0 * sr;
      let dy = tx0 * sr + ty0 * cr;
      if (tm) {
        const kk = (dx * ux + dy * uy) * sq;
        dx += kk * ux + tlX * R * z;
        dy += kk * uy + tlY * R * z;
      }
      SCRATCH_PTS[i * 2] = cx + dx;
      SCRATCH_PTS[i * 2 + 1] = cy + dy;
    }
    strokeRangeFlat(ctx, SCRATCH_PTS, 0, 55, 0, fr, pal.line, lw);
  }
}

function drawCherryBlossom(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  R: number,
  rot: number,
  e: Pick<FlowerElement, 'ph1'>,
  age: number,
  tlX: number,
  tlY: number,
  hasTl: boolean,
  pal: GardenPalette,
): void {
  const sc = springEase(age / 1000, 8, 13);
  if (sc <= 0.01) return;
  const r = R * Math.min(1.12, sc);
  const ox = cx + (hasTl ? tlX * R * 0.18 : 0);
  const oy = cy + (hasTl ? tlY * R * 0.18 : 0);
  const petals = 5;

  for (let i = 0; i < petals; i++) {
    const a = rot + (i * Math.PI * 2) / petals + e.ph1 * 0.15;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    for (let k = 0; k <= BLOSSOM_STEPS; k++) {
      const lx = BLOSSOM_LX[k] * r;
      const ly = BLOSSOM_LY[k] * r;
      SCRATCH_PTS[k * 2] = ox + lx * ca - ly * sa;
      SCRATCH_PTS[k * 2 + 1] = oy + lx * sa + ly * ca;
    }
    fillFlat(ctx, SCRATCH_PTS, BLOSSOM_STEPS + 1, pal.blossom);
  }

  // Delicate stamen filaments + center glow
  const stCount = 6;
  const lw = Math.max(0.7, r * 0.06);
  const len = r * 0.36 * Math.min(1, sc);
  ctx.beginPath();
  for (let i = 0; i < stCount; i++) {
    const a = rot + (i * Math.PI * 2) / stCount + 0.3;
    ctx.moveTo(ox, oy);
    ctx.lineTo(ox + Math.cos(a) * len, oy + Math.sin(a) * len);
  }
  ctx.strokeStyle = pal.blossomStamen;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();

  for (let k = 0; k < 10; k++) {
    SCRATCH_PTS[k * 2] = ox + BLOSSOM_DISC_COS[k] * r;
    SCRATCH_PTS[k * 2 + 1] = oy + BLOSSOM_DISC_SIN[k] * r;
  }
  fillFlat(ctx, SCRATCH_PTS, 10, pal.blossomStamen);
}

function drawDaisy(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  R: number,
  rot: number,
  e: Pick<FlowerElement, 'petalCount'>,
  age: number,
  tlX: number,
  tlY: number,
  hasTl: boolean,
  pal: GardenPalette,
): void {
  const sc = springEase(age / 1000, 8, 14);
  if (sc <= 0.01) return;
  const r = R * Math.min(1.1, sc);
  const ox = cx + (hasTl ? tlX * R * 0.16 : 0);
  const oy = cy + (hasTl ? tlY * R * 0.16 : 0);
  const count = Math.max(8, Math.min(10, e.petalCount || 9));

  for (let i = 0; i < count; i++) {
    const a = rot + (i * Math.PI * 2) / count;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    for (let k = 0; k < DAISY_STEPS; k++) {
      const lx = DAISY_LX[k] * r;
      const ly = DAISY_LY[k] * r;
      SCRATCH_PTS[k * 2] = ox + lx * ca - ly * sa;
      SCRATCH_PTS[k * 2 + 1] = oy + lx * sa + ly * ca;
    }
    fillFlat(ctx, SCRATCH_PTS, DAISY_STEPS, pal.daisy);
  }

  for (let k = 0; k < 14; k++) {
    SCRATCH_PTS[k * 2] = ox + DAISY_DISC_COS[k] * r;
    SCRATCH_PTS[k * 2 + 1] = oy + DAISY_DISC_SIN[k] * r;
  }
  fillFlat(ctx, SCRATCH_PTS, 14, pal.daisyCenter);
}

function fillButterflyWing(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  ca: number,
  sa: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  a: number,
  side: -1 | 1,
  openScale: number,
  col: string,
): void {
  const c = Math.cos(a);
  const sn = Math.sin(a);
  for (let k = 0; k < 18; k++) {
    const lx = BF_WING_COS[k] * rx;
    const ly = BF_WING_SIN[k] * ry;
    const px = side * (cx + lx * c - ly * sn) * openScale;
    const py = cy + lx * sn + ly * c;
    SCRATCH_PTS[k * 2] = x + (px * ca - py * sa) * s;
    SCRATCH_PTS[k * 2 + 1] = y + (px * sa + py * ca) * s;
  }
  fillFlat(ctx, SCRATCH_PTS, 18, col);
}

function drawButterfly(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  ang: number,
  open: number,
  pal: GardenPalette,
): void {
  const ca = Math.cos(ang);
  const sa = Math.sin(ang);
  const openScale = 0.12 + 0.88 * open;

  for (const sd of [-1, 1] as const) {
    fillButterflyWing(ctx, x, y, s, ca, sa, 0.46, 0.28, 0.36, 0.3, 0.5, sd, openScale, pal.butterflyWing);
    fillButterflyWing(ctx, x, y, s, ca, sa, 0.55, -0.32, 0.55, 0.36, -0.55, sd, openScale, pal.butterflyWing);
    if (open > 0.35) {
      fillButterflyWing(ctx, x, y, s, ca, sa, 0.66, -0.4, 0.13, 0.11, 0, sd, openScale, pal.butterflySpot);
    }
  }

  for (let k = 0; k < 14; k++) {
    const px = BF_BODY_COS[k];
    const py = BF_BODY_SIN[k];
    SCRATCH_PTS[k * 2] = x + (px * ca - py * sa) * s;
    SCRATCH_PTS[k * 2 + 1] = y + (px * sa + py * ca) * s;
  }
  fillFlat(ctx, SCRATCH_PTS, 14, pal.butterflyBody);

  const lw = Math.max(0.8, s * 0.05);
  for (const side of [-1, 1] as const) {
    SCRATCH_PTS[0] = x + (0 * ca - -0.42 * sa) * s;
    SCRATCH_PTS[1] = y + (0 * sa + -0.42 * ca) * s;
    SCRATCH_PTS[2] = x + (side * 0.14 * ca - -0.72 * sa) * s;
    SCRATCH_PTS[3] = y + (side * 0.14 * sa + -0.72 * ca) * s;
    SCRATCH_PTS[4] = x + (side * 0.24 * ca - -0.86 * sa) * s;
    SCRATCH_PTS[5] = y + (side * 0.24 * sa + -0.86 * ca) * s;
    strokeFlat(ctx, SCRATCH_PTS, 3, pal.butterflyBody, lw);
  }
}

// ---------- physics & frame update ----------

function faceTurn(
  scene: GardenScene,
  elementId: number,
  x: number,
  y: number,
): [number, number] {
  let wx = 0;
  let wy = 0;
  const px = scene.pointer.x;
  const py = scene.pointer.y;
  if (px != null && py != null) {
    const dx = px - x;
    const dy = py - y;
    const d = Math.hypot(dx, dy);
    const reach = 300;
    if (d < reach && d > 0.001) {
      const w = 1 - d / reach;
      const s = w * w * (3 - 2 * w) * Math.min(1, d / 40);
      wx = (dx / d) * s;
      wy = (dy / d) * s;
    }
  }
  let c = scene.faceAngles[elementId];
  if (!c) {
    c = [0, 0];
    scene.faceAngles[elementId] = c;
  }
  c[0] += (wx - c[0]) * 0.09;
  c[1] += (wy - c[1]) * 0.09;
  return c;
}

function ensureWarpedCapacity(neededFloats: number, neededStems: number): void {
  if (neededFloats > WARPED_PTS.length) {
    const next = new Float64Array(Math.max(neededFloats, WARPED_PTS.length * 2));
    next.set(WARPED_PTS);
    WARPED_PTS = next;
  }
  if (neededStems > STEM_OFFSETS.length) {
    const nextCap = Math.max(neededStems, STEM_OFFSETS.length * 2);
    const nextOff = new Int32Array(nextCap);
    nextOff.set(STEM_OFFSETS);
    STEM_OFFSETS = nextOff;
    const nextLen = new Int32Array(nextCap);
    nextLen.set(STEM_LENS);
    STEM_LENS = nextLen;
  }
}

export interface RenderGardenOptions {
  now: number;
  introActive: boolean;
  reducedMotion: boolean;
  palette: GardenPalette;
  paletteSettled?: boolean;
}

export function updateAndRenderGarden(
  ctx: CanvasRenderingContext2D,
  scene: GardenScene,
  options: RenderGardenOptions,
): void {
  const { now, introActive, reducedMotion, palette, paletteSettled = true } = options;

  ctx.clearRect(0, 0, scene.width, scene.height);

  if (introActive) {
    scene.settledCache = null;
    return;
  }

  if (!paletteSettled) {
    scene.settledCache = null;
  }

  if (scene.bloomStartTime === null) {
    scene.bloomStartTime = now;
  }

  const dt = Math.min(48, Math.max(0, now - (scene.lastFrameTime || now)));
  scene.lastFrameTime = now;

  const elapsedSinceBloom = reducedMotion
    ? STATIC_BLOOM_AGE_MS
    : Math.max(0, now - scene.bloomStartTime);

  // Update pointer lean per letter
  if (!reducedMotion) {
    const px = scene.pointer.x;
    const py = scene.pointer.y;
    const hasPtr = px != null && py != null;
    for (const l of scene.letters) {
      let tx = 0;
      let ty = 0;
      if (l.ch !== ' ' && hasPtr) {
        const dx = px - l.tx;
        const dy = py - (l.ty - l.fontSize * 0.6);
        const d = Math.hypot(dx, dy);
        const reach = Math.max(240, l.fontSize * 3.0);
        if (d < reach && d > 1) {
          const w = 1 - d / reach;
          const s = w * w * (3 - 2 * w);
          tx = (dx / d) * s;
          ty = (dy / d) * s;
        }
      }
      l.lean[0] += (tx - l.lean[0]) * 0.07;
      l.lean[1] += (ty - l.lean[1]) * 0.07;
    }
  }

  let cacheEligible =
    !reducedMotion &&
    paletteSettled &&
    elapsedSinceBloom > 4200 &&
    scene.pointer.x == null &&
    scene.pointer.y == null;

  if (cacheEligible) {
    for (let i = 0; i < scene.letters.length; i++) {
      const l = scene.letters[i];
      if (l.ch === ' ') continue;
      if (Math.abs(l.lean[0]) >= 0.002 || Math.abs(l.lean[1]) >= 0.002) {
        cacheEligible = false;
        break;
      }
    }
  }

  const dpr = ctx.getTransform().a || 1;
  const cacheHit =
    cacheEligible &&
    scene.settledCache != null &&
    scene.settledCache.width === scene.width &&
    scene.settledCache.height === scene.height &&
    scene.settledCache.dpr === dpr &&
    palettesEqual(scene.settledCache.palette, palette);

  if (cacheHit && scene.settledCache) {
    ctx.drawImage(scene.settledCache.canvas, 0, 0, scene.width, scene.height);
  } else {
    scene.perches.length = 0;

    const frameTick = reducedMotion ? 0 : Math.floor(now / 120);
    const boilAmp = reducedMotion ? 0 : Math.max(0.6, scene.baseFontSize * 0.008);

    // Pre-warp all active stems once per frame into flat WARPED_PTS buffer
    let totalStems = 0;
    let totalFloats = 0;

    const warpStemList = (
      l: GardenLetter,
      els: GardenElement[],
      age: number,
      windSin: number,
      windCos: number,
      dampX: number,
      dampY: number,
      leanX: number,
      leanY: number,
    ) => {
      const S = l.fontSize;
      const invS = 1 / S;
      for (let i = 0; i < els.length; i++) {
        const e = els[i];
        if (e.t !== 'stem') continue;
        const fr = easeOutCubic((age - e.d0) / e.dur);
        if (fr <= 0) continue;

        const pts = e.pts;
        const len = pts.length;
        ensureWarpedCapacity(totalFloats + len * 2, totalStems + 1);
        STEM_OFFSETS[totalStems] = totalFloats;
        STEM_LENS[totalStems] = len;
        totalStems++;

        const jx = jitterX(e.id, frameTick, boilAmp);
        const jy = jitterY(e.id, frameTick, boilAmp);

        for (let k = 0; k < len; k++) {
          const pt = pts[k];
          const x = l.tx + pt[0] * S + jx;
          const y = l.ty + pt[1] * S + jy;
          if (reducedMotion) {
            WARPED_PTS[totalFloats++] = x;
            WARPED_PTS[totalFloats++] = y;
          } else {
            const hhRaw = Math.max(0, (l.ty - y) * invS);
            const hh = Math.min(2.2, hhRaw);
            const f = hh * hh * 0.5 + hh * 0.5;
            WARPED_PTS[totalFloats++] = x + dampX * hhRaw + windSin * hh + leanX * f;
            WARPED_PTS[totalFloats++] = y + dampY * hhRaw + windCos * hh + leanY * f;
          }
        }
      }
    };

    for (let li = 0; li < scene.letters.length; li++) {
      const l = scene.letters[li];
      if (l.ch === ' ' || !l.els.length) continue;
      const age = elapsedSinceBloom - l.birthOffset;
      if (age <= 0) continue;

      const S = l.fontSize;
      let windSin = 0;
      let windCos = 0;
      let dampX = 0;
      let dampY = 0;
      let leanX = 0;
      let leanY = 0;
      if (!reducedMotion) {
        const windPhase = now * 0.0014 + l.tx * 0.012;
        windSin = Math.sin(windPhase) * S * 0.025;
        windCos = Math.cos(windPhase * 0.7) * S * 0.008;
        const t = Math.max(0, (elapsedSinceBloom - l.birthOffset) / 1000);
        if (t > 0 && t < 2.5) {
          const dmp = Math.exp(-t * 3.2);
          const dir = l.id % 2 ? 1 : -1;
          dampX = S * 0.06 * dmp * Math.sin(t * 11) * dir;
          dampY = S * 0.03 * dmp * Math.sin(t * 11 + 1.2);
        }
        leanX = l.lean[0] * S * 0.1;
        leanY = l.lean[1] * S * 0.05;
      }

      warpStemList(l, l.els, age, windSin, windCos, dampX, dampY, leanX, leanY);
      if (l.endEls) {
        warpStemList(l, l.endEls, age, windSin, windCos, dampX, dampY, leanX, leanY);
      }
    }

    const drawLayer = (targetCtx: CanvasRenderingContext2D, layer: 0 | 1) => {
      targetCtx.save();

      let stemIdx = 0;

      const drawEls = (
        l: GardenLetter,
        els: GardenElement[],
        age: number,
        windSin: number,
        windCos: number,
        dampX: number,
        dampY: number,
        leanX: number,
        leanY: number,
      ) => {
        const S = l.fontSize;
        const invS = 1 / S;

        for (let i = 0; i < els.length; i++) {
          const e = els[i];
          if (e.t === 'stem') {
            const fr = easeOutCubic((age - e.d0) / e.dur);
            if (fr <= 0) continue;
            const off = STEM_OFFSETS[stemIdx];
            const ptLen = STEM_LENS[stemIdx];
            stemIdx++;

            const segs = e.segs;
            for (let si = 0; si < segs.length; si++) {
              const sg = segs[si];
              if (sg.layer !== layer) continue;
              const b = Math.min(sg.u1, fr);
              if (b <= sg.u0) continue;
              strokeRangeFlat(targetCtx, WARPED_PTS, off, ptLen, sg.u0, b, palette.stem, Math.max(1.8, S * 0.028 * e.w));
            }
            const thorns = e.thorns;
            for (let ti = 0; ti < thorns.length; ti++) {
              const th = thorns[ti];
              if (fr > th.u && layerAt(segs, th.u) === layer) {
                drawThornFlat(targetCtx, WARPED_PTS, off, ptLen, th.u, th.s, S, palette.stem);
              }
            }
          } else if (e.layer === layer) {
            const x = l.tx + e.x * S + jitterX(e.id, frameTick, boilAmp);
            const y = l.ty + e.y * S + jitterY(e.id, frameTick, boilAmp);
            let px = x;
            let py = y;
            if (!reducedMotion) {
              const hhRaw = Math.max(0, (l.ty - y) * invS);
              const hh = Math.min(2.2, hhRaw);
              const f = hh * hh * 0.5 + hh * 0.5;
              px = x + dampX * hhRaw + windSin * hh + leanX * f;
              py = y + dampY * hhRaw + windCos * hh + leanY * f;
            }

            const windRot = reducedMotion
              ? 0
              : Math.sin(now * 0.0018 + e.id * 0.4) * 0.06;
            const ja = jitterA(e.id, frameTick, boilAmp);

            if (e.t === 'leaf') {
              const sc = springEase((age - e.d0) / 1000, 7, 15);
              if (sc <= 0) continue;
              drawLeaf(targetCtx, px, py, e.a + ja + windRot, e.L * S * sc, e.bend, palette);
            } else {
              const flowerAge = age - e.d0;
              if (flowerAge < 0) continue;
              const tl = reducedMotion ? null : faceTurn(scene, e.id, px, py);
              const tlX = tl ? tl[0] : 0;
              const tlY = tl ? tl[1] : 0;
              const hasTl = tl !== null;
              const R = e.R * S;
              if (!reducedMotion && flowerAge > 700) {
                scene.perches.push({ id: e.id, x: px, y: py, R });
              }
              const rot = e.rot + ja + windRot + (hasTl ? tlX * 0.22 : 0);
              if (e.t === 'rose') {
                drawRose(targetCtx, px, py, R, rot, e, flowerAge, tlX, tlY, hasTl, palette);
              } else if (e.t === 'blossom') {
                drawCherryBlossom(targetCtx, px, py, R, rot, e, flowerAge, tlX, tlY, hasTl, palette);
              } else {
                drawDaisy(targetCtx, px, py, R, rot, e, flowerAge, tlX, tlY, hasTl, palette);
              }
            }
          }
        }
      };

      for (let li = 0; li < scene.letters.length; li++) {
        const l = scene.letters[li];
        if (l.ch === ' ' || !l.els.length) continue;
        const age = elapsedSinceBloom - l.birthOffset;
        if (age <= 0) continue;

        const S = l.fontSize;
        let windSin = 0;
        let windCos = 0;
        let dampX = 0;
        let dampY = 0;
        let leanX = 0;
        let leanY = 0;
        if (!reducedMotion) {
          const windPhase = now * 0.0014 + l.tx * 0.012;
          windSin = Math.sin(windPhase) * S * 0.025;
          windCos = Math.cos(windPhase * 0.7) * S * 0.008;
          const t = Math.max(0, (elapsedSinceBloom - l.birthOffset) / 1000);
          if (t > 0 && t < 2.5) {
            const dmp = Math.exp(-t * 3.2);
            const dir = l.id % 2 ? 1 : -1;
            dampX = S * 0.06 * dmp * Math.sin(t * 11) * dir;
            dampY = S * 0.03 * dmp * Math.sin(t * 11 + 1.2);
          }
          leanX = l.lean[0] * S * 0.1;
          leanY = l.lean[1] * S * 0.05;
        }

        drawEls(l, l.els, age, windSin, windCos, dampX, dampY, leanX, leanY);
        if (l.endEls) {
          drawEls(l, l.endEls, age, windSin, windCos, dampX, dampY, leanX, leanY);
        }
      }

      targetCtx.restore();
    };

    let baked = false;
    if (cacheEligible && typeof document !== 'undefined') {
      const offscreen = document.createElement('canvas');
      offscreen.width = Math.max(1, Math.round(scene.width * dpr));
      offscreen.height = Math.max(1, Math.round(scene.height * dpr));
      const offCtx = offscreen.getContext('2d', { willReadFrequently: true });
      if (offCtx) {
        offCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        drawLayer(offCtx, 0);
        drawLayer(offCtx, 1);
        scene.settledCache = {
          canvas: offscreen,
          width: scene.width,
          height: scene.height,
          dpr,
          palette: { ...palette },
        };
        ctx.drawImage(offscreen, 0, 0, scene.width, scene.height);
        baked = true;
      }
    }

    if (!baked) {
      // 2-pass botanical weave: behind -> in front (crisp DOM h1 renders separately)
      drawLayer(ctx, 0);
      drawLayer(ctx, 1);
    }
  }

  // Interactive celebratory blooms spawned on click
  const BLOOM_LIFE = 45_000;
  let bloomWrite = 0;
  for (let i = 0; i < scene.interactiveBlooms.length; i++) {
    const b = scene.interactiveBlooms[i];
    if (now - b.t0 < BLOOM_LIFE) {
      scene.interactiveBlooms[bloomWrite++] = b;
    }
  }
  scene.interactiveBlooms.length = bloomWrite;

  for (let i = 0; i < scene.interactiveBlooms.length; i++) {
    const b = scene.interactiveBlooms[i];
    const age = reducedMotion ? 2000 : now - b.t0;
    const fade = 1 - easeOutCubic((age - (BLOOM_LIFE - 2000)) / 2000);
    if (fade <= 0) continue;
    ctx.save();
    ctx.globalAlpha = Math.max(0, fade);
    const stemFr = easeOutCubic(age / 320);
    strokePoint2DRange(ctx, b.stemPts, 0, stemFr, palette.stem, Math.max(1.5, b.R * 0.1));
    const midPt = b.stemPts[Math.floor(b.stemPts.length * 0.5)];
    drawLeaf(
      ctx,
      midPt[0],
      midPt[1],
      b.leafA,
      b.R * 0.9 * stemFr,
      0.4,
      palette,
    );
    if (b.kind === 'rose') {
      drawRose(ctx, b.x, b.y, b.R, b.rot, b, age, 0, 0, false, palette);
    } else if (b.kind === 'blossom') {
      drawCherryBlossom(ctx, b.x, b.y, b.R, b.rot, b, age, 0, 0, false, palette);
    } else {
      drawDaisy(ctx, b.x, b.y, b.R, b.rot, b, age, 0, 0, false, palette);
    }
    ctx.restore();
  }

  // Butterflies (skipped under reducedMotion)
  if (!reducedMotion && scene.flies.length > 0) {
    PERCH_BY_ID.clear();
    for (let i = 0; i < scene.perches.length; i++) {
      const p = scene.perches[i];
      PERCH_BY_ID.set(p.id, p);
    }

    let flyWrite = 0;
    for (let i = 0; i < scene.flies.length; i++) {
      const f = scene.flies[i];
      const t = (now - f.t0) / 1000;
      let tx = f.hx;
      let ty = f.hy;

      if (f.st === 'sit' || f.st === 'fly') {
        const p = f.pid != null ? PERCH_BY_ID.get(f.pid) : undefined;
        if (!p) {
          f.st = 'leave';
          f.pid = null;
          f.ex = f.x < scene.width / 2 ? -60 : scene.width + 60;
          f.ey = f.y - scene.height * 0.3;
        } else {
          tx = p.x + p.R * 0.05;
          ty = p.y - p.R * 0.55;
        }
      }

      if (f.st === 'wander') {
        tx = f.hx + Math.sin(t * 1.3 + f.seed) * 70;
        ty = f.hy + Math.sin(t * 2.1 + f.seed) * 40;
        if (t > 3.5) {
          f.st = 'leave';
          f.pid = null;
          f.ex = f.x < scene.width / 2 ? -60 : scene.width + 60;
          f.ey = f.y - scene.height * 0.3;
        }
      }

      if (f.st === 'leave') {
        tx = f.ex;
        ty = f.ey;
      }

      let keep = true;
      if (f.st === 'sit') {
        f.x += (tx - f.x) * 0.35;
        f.y += (ty - f.y) * 0.35;
        f.ang *= 0.85;
        f.ph += dt * 0.004;
        const burst = Math.sin((now / 1000) * 0.9 + f.seed) > 0.75;
        f.open = burst
          ? 0.2 + 0.8 * Math.abs(Math.cos((now / 1000) * 9 + f.seed))
          : 0.25 + 0.15 * Math.sin(f.ph);
        if (t > 12) {
          f.st = 'leave';
          f.pid = null;
          f.ex = f.x < scene.width / 2 ? -60 : scene.width + 60;
          f.ey = f.y - scene.height * 0.3;
        }
      } else {
        const dx = tx - f.x;
        const dy = ty - f.y;
        const d = Math.hypot(dx, dy) || 1;
        const sp = f.st === 'leave' ? 0.42 : Math.min(0.34, 0.06 + d * 0.0016);
        const flut = Math.sin(t * 7 + f.seed) * 0.12;
        const wob = Math.cos(t * 4.3 + f.seed) * 0.1;
        const ax = (dx / d) * sp + wob - f.vx;
        const ay = (dy / d) * sp + flut - f.vy;
        const stepK = (0.06 * dt) / 16;
        f.vx += ax * stepK;
        f.vy += ay * stepK;
        f.x += f.vx * dt;
        f.y += f.vy * dt + Math.sin(t * 13 + f.seed) * 0.6;
        f.ang += (Math.max(-0.5, Math.min(0.5, f.vx * 1.4)) - f.ang) * 0.1;
        f.open = Math.abs(Math.cos(t * 17 + f.seed));
        if (f.st === 'fly' && d < 6) {
          f.st = 'sit';
          f.ph = 0;
        }
        if (
          f.st === 'leave' &&
          (f.x < -70 || f.x > scene.width + 70 || f.y < -70)
        ) {
          keep = false;
        }
      }

      if (keep) {
        drawButterfly(ctx, f.x, f.y, f.sz, f.ang, f.open, palette);
        scene.flies[flyWrite++] = f;
      }
    }
    scene.flies.length = flyWrite;
  }
}
