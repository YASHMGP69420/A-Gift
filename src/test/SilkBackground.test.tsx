import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const oglMocks = vi.hoisted(() => {
  const rendererRender = vi.fn();
  const rendererSetSize = vi.fn();
  const loseContext = vi.fn();
  const glGetExtension = vi.fn(() => ({ loseContext }));
  const rendererCtorSpy = vi.fn();
  const programUniformsRef: { current: Record<string, { value: unknown }> | null } = {
    current: null,
  };

  class MockRenderer {
    gl: {
      canvas: HTMLCanvasElement;
      getExtension: typeof glGetExtension;
    };
    dpr: number;

    constructor(options: Record<string, unknown>) {
      rendererCtorSpy(options);
      this.dpr = Number(options.dpr ?? 1);
      this.gl = {
        canvas: options.canvas as HTMLCanvasElement,
        getExtension: glGetExtension,
      };
    }

    setSize = rendererSetSize;
    render = rendererRender;
  }

  class MockTriangle {
    constructor(_gl: unknown) {}
  }

  class MockProgram {
    uniforms: Record<string, { value: unknown }>;
    constructor(_gl: unknown, options: { uniforms: Record<string, { value: unknown }> }) {
      this.uniforms = options.uniforms;
      programUniformsRef.current = options.uniforms;
    }
  }

  class MockMesh {
    constructor(_gl: unknown, _options: unknown) {}
  }

  return {
    MockRenderer,
    MockTriangle,
    MockProgram,
    MockMesh,
    rendererRender,
    rendererSetSize,
    loseContext,
    glGetExtension,
    rendererCtorSpy,
    programUniformsRef,
  };
});

vi.mock('ogl', () => ({
  Renderer: vi.fn(function (options: Record<string, unknown>) {
    return new oglMocks.MockRenderer(options);
  }),
  Triangle: oglMocks.MockTriangle,
  Program: oglMocks.MockProgram,
  Mesh: oglMocks.MockMesh,
}));

import { Renderer } from 'ogl';
import { ThemeProvider, useTheme } from '../context/ThemeContext';
import { SilkBackground, hexToRgbNormalized } from '../components/chrome/SilkBackground';

function mockEnvironment({
  finePointer,
  reducedMotion,
  dpr = 2,
}: {
  finePointer: boolean;
  reducedMotion: boolean;
  dpr?: number;
}) {
  Object.defineProperty(window, 'devicePixelRatio', {
    writable: true,
    configurable: true,
    value: dpr,
  });

  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches:
        query === '(pointer: fine)'
          ? finePointer
          : query === '(prefers-reduced-motion: reduce)'
            ? reducedMotion
            : false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
}

function LookSwitcher() {
  const { selectLook } = useTheme();
  return (
    <button type="button" onClick={() => selectLook(1)}>
      switch-look
    </button>
  );
}

describe('SilkBackground', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    oglMocks.programUniformsRef.current = null;
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      get: () => false,
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('mounts cleanly in jsdom when WebGL2 is unavailable and renders 22% opacity container', () => {
    mockEnvironment({ finePointer: true, reducedMotion: false });
    vi.mocked(Renderer).mockImplementationOnce(function () {
      throw new Error('unable to create webgl context');
    });

    const { container } = render(
      <ThemeProvider>
        <SilkBackground />
      </ThemeProvider>,
    );

    const wrapper = container.firstElementChild as HTMLElement;
    expect(wrapper).toBeInTheDocument();
    expect(wrapper).toHaveAttribute('aria-hidden', 'true');
    expect(wrapper.className).toContain('pointer-events-none');
    expect(wrapper.className).toContain('opacity-[0.22]');
    expect(wrapper.querySelector('canvas')).toBeInTheDocument();
  });

  it('hexToRgbNormalized converts 6-digit and 3-digit hex codes to normalized [0..1] RGB tuples', () => {
    const [r1, g1, b1] = hexToRgbNormalized('#E11D48');
    expect(r1).toBeCloseTo(225 / 255, 4);
    expect(g1).toBeCloseTo(29 / 255, 4);
    expect(b1).toBeCloseTo(72 / 255, 4);

    const [r2, g2, b2] = hexToRgbNormalized('#FFF');
    expect(r2).toBeCloseTo(1, 4);
    expect(g2).toBeCloseTo(1, 4);
    expect(b2).toBeCloseTo(1, 4);
  });

  it('caps DPR at 1.5 on desktop and 1.0 on mobile with low-power preference', () => {
    mockEnvironment({ finePointer: true, reducedMotion: false, dpr: 3 });

    const { unmount } = render(
      <ThemeProvider>
        <SilkBackground />
      </ThemeProvider>,
    );

    expect(oglMocks.rendererCtorSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        powerPreference: 'low-power',
        dpr: 1.5,
      }),
    );

    unmount();
    vi.clearAllMocks();

    mockEnvironment({ finePointer: false, reducedMotion: false, dpr: 3 });
    render(
      <ThemeProvider>
        <SilkBackground />
      </ThemeProvider>,
    );

    expect(oglMocks.rendererCtorSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        powerPreference: 'low-power',
        dpr: 1,
      }),
    );
  });

  it('pauses RAF on visibilitychange when document.hidden is true and resumes when visible', () => {
    mockEnvironment({ finePointer: true, reducedMotion: false });
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 101);
    const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

    render(
      <ThemeProvider>
        <SilkBackground />
      </ThemeProvider>,
    );

    expect(rafSpy).toHaveBeenCalled();
    const initialCalls = rafSpy.mock.calls.length;

    Object.defineProperty(document, 'hidden', {
      configurable: true,
      get: () => true,
    });
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(cancelSpy).toHaveBeenCalledWith(101);

    Object.defineProperty(document, 'hidden', {
      configurable: true,
      get: () => false,
    });
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(rafSpy.mock.calls.length).toBeGreaterThan(initialCalls);
  });

  it('renders a single static frame without scheduling RAF under prefers-reduced-motion: reduce', () => {
    mockEnvironment({ finePointer: true, reducedMotion: true });
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 202);

    render(
      <ThemeProvider>
        <SilkBackground />
      </ThemeProvider>,
    );

    expect(oglMocks.rendererRender).toHaveBeenCalledTimes(1);
    expect(rafSpy).not.toHaveBeenCalled();
  });

  it('lerps uColorPrimary and uColorSecondary toward new activeLook palette on look switch', () => {
    mockEnvironment({ finePointer: true, reducedMotion: false });
    let rafCallback: FrameRequestCallback | null = null;
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      rafCallback = cb;
      return 303;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

    render(
      <ThemeProvider intervalMs={60000}>
        <SilkBackground />
        <LookSwitcher />
      </ThemeProvider>,
    );

    const uniforms = oglMocks.programUniformsRef.current!;
    const initialPrimary = [...(uniforms.uColorPrimary.value as number[])];

    act(() => {
      screen.getByText('switch-look').click();
    });

    // Advance two animation frames (~16ms and ~400ms later) so lerp moves uniforms
    act(() => {
      rafCallback?.(100);
      rafCallback?.(500);
    });

    const updatedPrimary = uniforms.uColorPrimary.value as number[];
    expect(updatedPrimary).not.toEqual(initialPrimary);
  });
});
