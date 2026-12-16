import { describe, expect, it } from 'vitest';
import { HERO_LOOKS } from '../data/looks';
import type { HeroLook } from '../data/types';
import {
  MAX_BUTTERFLIES,
  MAX_INTERACTIVE_BLOOMS,
  layoutGardenFromChars,
  lerpGardenPalette,
  lerpHex,
  resolveGardenPalette,
  spawnButterfly,
  spawnInteractiveBloom,
  type MeasuredCharBox,
} from '../services/typeGardenEngine';

const SAMPLE_CHARS: MeasuredCharBox[] = 'Happy Birthday, Sipra Mohanty!'
  .split('')
  .map((ch, idx) => ({
    ch,
    tx: 40 + (idx % 15) * 42,
    ty: idx < 15 ? 90 : 185,
    tw: ch === ' ' ? 18 : 36,
    fontSize: 88,
  }));

describe('typeGardenEngine', () => {
  it('resolves distinct curated palettes for all 4 HERO_LOOKS and provides a valid fallback for unknown looks', () => {
    const palettes = HERO_LOOKS.map((look) => resolveGardenPalette(look));

    // All 4 looks produce distinct rose and stem colors
    const roseColors = new Set(palettes.map((p) => p.rose));
    const stemColors = new Set(palettes.map((p) => p.stem));
    expect(roseColors.size).toBe(4);
    expect(stemColors.size).toBe(4);

    for (const p of palettes) {
      expect(p.text).toBe('#FFFFFF');
      expect(p.stem).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(p.leaf).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(p.rose).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(p.blossom).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(p.daisy).toMatch(/^#[0-9A-Fa-f]{6}$/);
    }

    const customLook: HeroLook = {
      id: 'custom-runway',
      index: '05',
      title: 'Custom Look',
      subtitle: 'Test',
      dressColorName: 'Gold Silk',
      imageUrl: '/test.jpg',
      imageAlt: 'Test',
      palette: {
        surfaceTint: '#101010',
        surfaceGlass: '#181818',
        accentPrimary: '#F59E0B',
        accentSecondary: '#FDE68A',
        accentFg: '#FFFFFF',
      },
    };

    const fallback = resolveGardenPalette(customLook);
    expect(fallback.rose).toBe('#F59E0B');
    expect(fallback.blossom).toBe('#FDE68A');
    expect(fallback.stem).toBe('#FDE68A');
    expect(fallback.leaf).toBe('#F59E0B');
    expect(fallback.text).toBe('#FFFFFF');
  });

  it('generates deterministic botanical elements with mixed flowers (rose, blossom, daisy), vines, and leaves respecting density', () => {
    const sceneA = layoutGardenFromChars(SAMPLE_CHARS, {
      width: 900,
      height: 260,
      density: 0.64,
      seed: 42,
    });
    const sceneB = layoutGardenFromChars(SAMPLE_CHARS, {
      width: 900,
      height: 260,
      density: 0.64,
      seed: 42,
    });

    // Deterministic output for identical seed + layout
    expect(sceneA.letters.length).toBe(SAMPLE_CHARS.length);
    expect(sceneA.letters[0].els).toEqual(sceneB.letters[0].els);

    const allEls = sceneA.letters.flatMap((l) => [...l.els, ...(l.endEls ?? [])]);
    const types = new Set(allEls.map((e) => e.t));

    expect(types.has('stem')).toBe(true);
    expect(types.has('leaf')).toBe(true);
    expect(types.has('rose')).toBe(true);
    expect(types.has('blossom')).toBe(true);
    expect(types.has('daisy')).toBe(true);

    const lowDensity = layoutGardenFromChars(SAMPLE_CHARS, {
      width: 900,
      height: 260,
      density: 0.4,
      seed: 42,
    });
    const lowCount = lowDensity.letters.reduce(
      (sum, l) => sum + l.els.length + (l.endEls?.length ?? 0),
      0,
    );
    const highCount = allEls.length;
    expect(lowCount).toBeLessThan(highCount);

    const sparseScene = layoutGardenFromChars(SAMPLE_CHARS, {
      width: 900,
      height: 260,
      density: 0.34,
      seed: 42,
    });
    const sparseEls = sparseScene.letters.flatMap((l) => [...l.els, ...(l.endEls ?? [])]);
    const sparseTypes = new Set(sparseEls.map((e) => e.t));
    expect(sparseEls.length).toBeLessThanOrEqual(highCount * 0.6);
    expect(sparseTypes.has('stem')).toBe(true);
    expect(sparseTypes.has('leaf')).toBe(true);
    expect(sparseTypes.has('rose')).toBe(true);
    expect(sparseTypes.has('blossom')).toBe(true);
    expect(sparseTypes.has('daisy')).toBe(true);
  });

  it('produces organic asymmetrical clusters (0-stem and multi-stem letters), avoids letter interiors for layer 1, and varies layouts across seeds', () => {
    const lushScene = layoutGardenFromChars(SAMPLE_CHARS, {
      width: 900,
      height: 260,
      density: 0.72,
      seed: 261216,
    });

    const nonSpaceLetters = lushScene.letters.filter((l) => l.ch !== ' ');
    const flowerTypes = new Set(['rose', 'blossom', 'daisy']);

    let zeroStemLetters = 0;
    let multiStemLetters = 0;

    for (const l of nonSpaceLetters) {
      const all = [...l.els, ...(l.endEls ?? [])];
      const stems = all.filter((el) => el.t === 'stem');
      const flowers = all.filter((el) => flowerTypes.has(el.t));

      if (stems.length === 0) zeroStemLetters++;
      if (stems.length >= 2 || flowers.length >= 2) multiStemLetters++;

      const wNorm = l.fontSize > 0 ? l.tw / l.fontSize : 0.5;
      for (const fl of flowers) {
        if (fl.t === 'rose' || fl.t === 'blossom' || fl.t === 'daisy') {
          const inInterior =
            fl.y > -0.76 && fl.y < 0.04 && Math.abs(fl.x) < wNorm * 0.48;
          if (inInterior) {
            expect(fl.layer).toBe(0);
          }
        }
      }
    }

    expect(zeroStemLetters).toBeGreaterThanOrEqual(1);
    expect(multiStemLetters).toBeGreaterThanOrEqual(1);

    const allEls = nonSpaceLetters.flatMap((l) => [...l.els, ...(l.endEls ?? [])]);
    const presentFlowers = new Set(
      allEls.filter((el) => flowerTypes.has(el.t)).map((el) => el.t),
    );
    expect(presentFlowers.has('rose')).toBe(true);
    expect(presentFlowers.has('blossom')).toBe(true);
    expect(presentFlowers.has('daisy')).toBe(true);

    // Different seeds produce distinct layouts
    const altSeedA = layoutGardenFromChars(SAMPLE_CHARS, {
      width: 900,
      height: 260,
      density: 0.72,
      seed: 42,
    });
    const altSeedB = layoutGardenFromChars(SAMPLE_CHARS, {
      width: 900,
      height: 260,
      density: 0.72,
      seed: 999,
    });
    const sigA = altSeedA.letters.map((l) => l.els.length).join(',');
    const sigB = altSeedB.letters.map((l) => l.els.length).join(',');
    expect(sigA).not.toBe(sigB);
  });

  it('spawns interactive blooms without resetting existing letters and caps blooms at MAX_INTERACTIVE_BLOOMS (8) and butterflies at MAX_BUTTERFLIES (2)', () => {
    const scene = layoutGardenFromChars(SAMPLE_CHARS, {
      width: 900,
      height: 260,
      density: 0.64,
      seed: 7,
    });
    const initialLetterCount = scene.letters.length;
    const initialFirstLetterEls = scene.letters[0].els.length;

    spawnInteractiveBloom(scene, 240, 120, 1000);
    expect(scene.interactiveBlooms.length).toBe(1);
    expect(scene.interactiveBlooms[0].x).toBe(240);
    expect(scene.interactiveBlooms[0].y).toBe(120);
    expect(scene.letters.length).toBe(initialLetterCount);
    expect(scene.letters[0].els.length).toBe(initialFirstLetterEls);

    for (let i = 1; i < 12; i++) {
      spawnInteractiveBloom(scene, 100 + i * 20, 140, 1000 + i * 50);
    }
    expect(MAX_INTERACTIVE_BLOOMS).toBe(8);
    expect(scene.interactiveBlooms.length).toBe(8);

    for (let i = 0; i < 8; i++) {
      spawnButterfly(scene, 100 + i * 20, 100, 1000 + i * 50);
    }
    expect(MAX_BUTTERFLIES).toBe(2);
    expect(scene.flies.length).toBe(2);
  });

  it('interpolates hex colors smoothly with lerpHex and lerpGardenPalette', () => {
    expect(lerpHex('#000000', '#FFFFFF', 0)).toBe('#000000');
    expect(lerpHex('#000000', '#FFFFFF', 1)).toBe('#ffffff');
    expect(lerpHex('#000000', '#FFFFFF', 0.5)).toBe('#808080');

    const p1 = resolveGardenPalette(HERO_LOOKS[0]);
    const p2 = resolveGardenPalette(HERO_LOOKS[1]);
    const mid = lerpGardenPalette(p1, p2, 0.5);
    expect(mid.rose).toBe(lerpHex(p1.rose, p2.rose, 0.5));
    expect(mid.stem).toBe(lerpHex(p1.stem, p2.stem, 0.5));
    expect(mid.text).toBe('#ffffff');
  });

  it('grows both upward crowns and downward trailing vines, leaves, and blooms on single-line text', () => {
    const singleLineChars: MeasuredCharBox[] = 'Sipra Mohanty'
      .split('')
      .map((ch, idx) => ({
        ch,
        tx: 40 + idx * 42,
        ty: 140,
        tw: ch === ' ' ? 18 : 36,
        fontSize: 96,
        lineIndex: 0,
        lineCount: 1,
      }));

    const scene = layoutGardenFromChars(singleLineChars, {
      width: 900,
      height: 280,
      density: 0.72,
      seed: 101,
    });

    const flowerTypes = new Set(['rose', 'blossom', 'daisy']);
    const allEls = scene.letters.flatMap((l) => [...l.els, ...(l.endEls ?? [])]);

    const hasUpwardStem = allEls.some(
      (el) => el.t === 'stem' && el.pts.some(([, y]) => y < -0.15),
    );
    const hasDownwardStem = allEls.some(
      (el) => el.t === 'stem' && el.pts.some(([, y]) => y > 0.15),
    );
    const hasUpwardLeaf = allEls.some((el) => el.t === 'leaf' && el.y < -0.15);
    const hasDownwardLeaf = allEls.some((el) => el.t === 'leaf' && el.y > 0.15);
    const hasUpwardFlower = allEls.some(
      (el) => el.t !== 'stem' && flowerTypes.has(el.t) && el.y < -0.15,
    );
    const hasDownwardFlower = allEls.some(
      (el) => el.t !== 'stem' && flowerTypes.has(el.t) && el.y > 0.15,
    );

    expect(hasUpwardStem).toBe(true);
    expect(hasDownwardStem).toBe(true);
    expect(hasUpwardLeaf).toBe(true);
    expect(hasDownwardLeaf).toBe(true);
    expect(hasUpwardFlower).toBe(true);
    expect(hasDownwardFlower).toBe(true);
  });

  it('prevents inter-line overlap on two-line text (line 0 upward/outward only, line 1 downward/outward only, no cross-line word bridge)', () => {
    const line0 = 'Happy Birthday,';
    const line1 = 'Sipra Mohanty!';
    const twoLineChars: MeasuredCharBox[] = [
      ...line0.split('').map((ch, idx) => ({
        ch,
        tx: 40 + idx * 42,
        ty: 90,
        tw: ch === ' ' ? 18 : 36,
        fontSize: 88,
        lineIndex: 0,
        lineCount: 2,
      })),
      ...line1.split('').map((ch, idx) => ({
        ch,
        tx: 40 + idx * 42,
        ty: 195,
        tw: ch === ' ' ? 18 : 36,
        fontSize: 88,
        lineIndex: 1,
        lineCount: 2,
      })),
    ];

    const scene = layoutGardenFromChars(twoLineChars, {
      width: 900,
      height: 300,
      density: 0.72,
      seed: 202,
    });

    const line0Letters = scene.letters.slice(0, line0.length);
    const line1Letters = scene.letters.slice(line0.length);

    // Line 0 must have zero downward elements (y > 0.15)
    for (const l of line0Letters) {
      const els = [...l.els, ...(l.endEls ?? [])];
      for (const el of els) {
        if (el.t === 'stem') {
          expect(el.pts.some(([, y]) => y > 0.15)).toBe(false);
        } else {
          expect(el.y).toBeLessThanOrEqual(0.15);
        }
      }
    }

    // Line 1 must have zero upward elements (y < -0.85)
    for (const l of line1Letters) {
      const els = [...l.els, ...(l.endEls ?? [])];
      for (const el of els) {
        if (el.t === 'stem') {
          expect(el.pts.some(([, y]) => y < -0.85)).toBe(false);
        } else {
          expect(el.y).toBeGreaterThanOrEqual(-0.85);
        }
      }
    }

    // Line 0's last char (',') and Line 1's first char ('S') must be separate words
    const line0Last = line0Letters[line0Letters.length - 1];
    const line1First = line1Letters[0];
    expect(line1First.wi).toBe(0);
    expect(line1First.ws).not.toBe(line0Last.ws);
  });

  it('clamps all stem points and flower/leaf coordinates within [pad, width - pad] x [pad, height - pad]', () => {
    const width = 760;
    const height = 240;
    const fontSize = 96;
    const pad = Math.max(18, fontSize * 0.22);

    const chars: MeasuredCharBox[] = 'Sipra Mohanty'
      .split('')
      .map((ch, idx) => ({
        ch,
        tx: 32 + idx * 54,
        ty: 130,
        tw: ch === ' ' ? 22 : 44,
        fontSize,
        lineIndex: 0,
        lineCount: 1,
      }));

    const scene = layoutGardenFromChars(chars, {
      width,
      height,
      density: 0.85,
      seed: 261216,
    });

    for (const letter of scene.letters) {
      const els = [...letter.els, ...(letter.endEls ?? [])];
      for (const el of els) {
        if (el.t === 'stem') {
          for (const [nx, ny] of el.pts) {
            const px = letter.tx + nx * letter.fontSize;
            const py = letter.ty + ny * letter.fontSize;
            expect(px).toBeGreaterThanOrEqual(pad - 1e-6);
            expect(px).toBeLessThanOrEqual(width - pad + 1e-6);
            expect(py).toBeGreaterThanOrEqual(pad - 1e-6);
            expect(py).toBeLessThanOrEqual(height - pad + 1e-6);
          }
        } else {
          const px = letter.tx + el.x * letter.fontSize;
          const py = letter.ty + el.y * letter.fontSize;
          expect(px).toBeGreaterThanOrEqual(pad - 1e-6);
          expect(px).toBeLessThanOrEqual(width - pad + 1e-6);
          expect(py).toBeGreaterThanOrEqual(pad - 1e-6);
          expect(py).toBeLessThanOrEqual(height - pad + 1e-6);
        }
      }
    }
  });
});
