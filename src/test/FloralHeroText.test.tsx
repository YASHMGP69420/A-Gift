import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FloralHeroText } from '../components/birthday/FloralHeroText';
import { HERO_LOOKS } from '../data/looks';
import {
  resolveGardenPalette,
  type Butterfly,
  type GardenScene,
  type InteractiveBloom,
} from '../services/typeGardenEngine';

const { layoutSpy, updateRenderSpy } = vi.hoisted(() => ({
  layoutSpy: vi.fn(),
  updateRenderSpy: vi.fn(),
}));

vi.mock('../services/typeGardenEngine', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../services/typeGardenEngine')>();
  return {
    ...actual,
    layoutGardenFromChars: (...args: Parameters<typeof actual.layoutGardenFromChars>) => {
      const scene = actual.layoutGardenFromChars(...args);
      layoutSpy(...args);
      return scene;
    },
    updateAndRenderGarden: (...args: Parameters<typeof actual.updateAndRenderGarden>) => {
      updateRenderSpy(...args);
    },
  };
});

function createMockButterfly(overrides: Partial<Butterfly> = {}): Butterfly {
  return {
    x: 120,
    y: 80,
    vx: 1.2,
    vy: -0.5,
    st: 'sit',
    pid: 1,
    hx: 120,
    hy: 80,
    ex: 160,
    ey: 60,
    t0: 100,
    ph: 0.4,
    sz: 10,
    seed: 7,
    ang: 0.2,
    open: 0.8,
    ...overrides,
  };
}

function createMockInteractiveBloom(id = 1): InteractiveBloom {
  return {
    id,
    x: 200,
    y: 140,
    R: 16,
    rot: 0.3,
    kind: 'rose',
    ph1: 0.1,
    ph2: 0.2,
    turns: 2,
    petalCount: 6,
    t0: 500,
    stemPts: [
      [200, 180],
      [200, 140],
    ],
    leafA: 0.5,
  };
}

describe('FloralHeroText', () => {
  let latestScenes: GardenScene[];
  let originalFonts: FontFaceSet | undefined;
  let rafQueue: FrameRequestCallback[];

  beforeEach(() => {
    latestScenes = [];
    rafQueue = [];
    layoutSpy.mockClear();
    updateRenderSpy.mockClear();

    // Capture the exact GardenScene instances produced by layoutGardenFromChars
    // via updateAndRenderGarden or by wrapping the spy? Note: layoutSpy sees args,
    // while updateRenderSpy sees (ctx, scene, opts). We also hook getContext & DOM rects.
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      setTransform: vi.fn(),
      clearRect: vi.fn(),
    } as unknown as CanvasRenderingContext2D);

    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: HTMLElement,
    ) {
      if (this.tagName === 'CANVAS') {
        return {
          x: 0,
          y: 0,
          left: 0,
          top: 0,
          right: 800,
          bottom: 240,
          width: 800,
          height: 240,
          toJSON: () => ({}),
        } as DOMRect;
      }
      return {
        x: 20,
        y: 40,
        left: 20,
        top: 40,
        right: 48,
        bottom: 128,
        width: 28,
        height: 88,
        toJSON: () => ({}),
      } as DOMRect;
    });

    originalFonts = document.fonts;
    Object.defineProperty(document, 'fonts', {
      configurable: true,
      value: {
        load: vi.fn().mockResolvedValue([]),
        ready: Promise.resolve(),
      },
    });

    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb: FrameRequestCallback) => {
      rafQueue.push(cb);
      return rafQueue.length;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    if (originalFonts !== undefined) {
      Object.defineProperty(document, 'fonts', {
        configurable: true,
        value: originalFonts,
      });
    }
  });

  async function flushInitAndFrame() {
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
  }

  function runNextFrame(now = 2000) {
    const cb = rafQueue.shift();
    if (cb) {
      act(() => {
        cb(now);
      });
    }
  }

  it('preserves garden scene and bloomStartTime across activeLook.id changes by default and snaps palette immediately', async () => {
    const { rerender } = render(
      <FloralHeroText
        text="Sipra"
        activeLook={HERO_LOOKS[0]}
        introActive={false}
        prefersReducedMotion={false}
      />,
    );

    await flushInitAndFrame();
    expect(layoutSpy).toHaveBeenCalledTimes(1);

    const firstSeed = layoutSpy.mock.calls[0][1].seed as number;
    expect(firstSeed).toBeGreaterThanOrEqual(1);
    expect(firstSeed).toBeLessThanOrEqual(1e9);

    // Trigger one animation frame so updateRenderSpy receives the initial scene
    runNextFrame(2000);
    expect(updateRenderSpy).toHaveBeenCalled();
    const initialScene = updateRenderSpy.mock.calls[0][1] as GardenScene;
    initialScene.bloomStartTime = 1500;

    // Rerender with same look id -> should NOT rebuild
    rerender(
      <FloralHeroText
        text="Sipra"
        activeLook={HERO_LOOKS[0]}
        introActive={false}
        prefersReducedMotion={false}
      />,
    );
    expect(layoutSpy).toHaveBeenCalledTimes(1);

    // Rerender with new activeLook.id -> preserves scene & bloomStartTime, snaps palette immediately
    updateRenderSpy.mockClear();
    rerender(
      <FloralHeroText
        text="Sipra"
        activeLook={HERO_LOOKS[1]}
        introActive={false}
        prefersReducedMotion={false}
      />,
    );

    expect(layoutSpy).toHaveBeenCalledTimes(1);

    runNextFrame(4000);
    expect(updateRenderSpy).toHaveBeenCalled();
    const [, nextScene, renderOptions] = updateRenderSpy.mock.calls[0] as [
      CanvasRenderingContext2D,
      GardenScene,
      { palette: ReturnType<typeof resolveGardenPalette>; paletteSettled: boolean },
    ];
    latestScenes.push(nextScene);
    expect(nextScene).toBe(initialScene);
    expect(nextScene.bloomStartTime).toBe(1500);
    expect(renderOptions.palette).toEqual(resolveGardenPalette(HERO_LOOKS[1]));
    expect(renderOptions.paletteSettled).toBe(true);
  });

  it('preserves flies (transitioning sit/fly to wander) and interactiveBlooms across look-change rebuilds when regrowOnLookChange is true', async () => {
    const { rerender } = render(
      <FloralHeroText
        text="Sipra"
        activeLook={HERO_LOOKS[0]}
        introActive={false}
        prefersReducedMotion={false}
        regrowOnLookChange={true}
      />,
    );

    await flushInitAndFrame();
    runNextFrame(2000);

    const initialScene = updateRenderSpy.mock.calls[0][1] as GardenScene;
    const sittingFly = createMockButterfly({ st: 'sit', pid: 42, x: 110, y: 75 });
    const wanderingFly = createMockButterfly({ st: 'wander', pid: null, x: 250, y: 95 });
    const bloom = createMockInteractiveBloom(7);

    initialScene.flies = [sittingFly, wanderingFly];
    initialScene.interactiveBlooms = [bloom];
    initialScene.nextInteractiveId = 8;

    updateRenderSpy.mockClear();
    rerender(
      <FloralHeroText
        text="Sipra"
        activeLook={HERO_LOOKS[1]}
        introActive={false}
        prefersReducedMotion={false}
        regrowOnLookChange={true}
      />,
    );

    runNextFrame(4000);
    const rebuiltScene = updateRenderSpy.mock.calls[0][1] as GardenScene;

    expect(rebuiltScene.interactiveBlooms).toEqual([bloom]);
    expect(rebuiltScene.nextInteractiveId).toBe(8);
    expect(rebuiltScene.flies).toHaveLength(2);
    expect(rebuiltScene.flies[0]).toMatchObject({
      st: 'wander',
      pid: null,
      hx: 110,
      hy: 75,
    });
    expect(rebuiltScene.flies[1]).toEqual(wanderingFly);
  });

  it('immediately renders static settled garden under prefersReducedMotion and preserves introActive gating', async () => {
    const { rerender } = render(
      <FloralHeroText
        text="Sipra"
        activeLook={HERO_LOOKS[0]}
        introActive={true}
        prefersReducedMotion={true}
      />,
    );

    await flushInitAndFrame();
    expect(updateRenderSpy).toHaveBeenCalled();
    updateRenderSpy.mockClear();

    rerender(
      <FloralHeroText
        text="Sipra"
        activeLook={HERO_LOOKS[1]}
        introActive={true}
        prefersReducedMotion={true}
      />,
    );

    expect(layoutSpy).toHaveBeenCalledTimes(1);
    expect(updateRenderSpy).toHaveBeenCalled();

    const [, rebuiltScene, options] = updateRenderSpy.mock.calls[0] as [
      CanvasRenderingContext2D,
      GardenScene,
      {
        introActive: boolean;
        reducedMotion: boolean;
        palette: ReturnType<typeof resolveGardenPalette>;
      },
    ];
    expect(options.reducedMotion).toBe(true);
    expect(options.introActive).toBe(true);
    expect(options.palette).toEqual(resolveGardenPalette(HERO_LOOKS[1]));
    expect(rebuiltScene.bloomStartTime).toBeNull();
  });
});
