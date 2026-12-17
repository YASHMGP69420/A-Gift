import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SilkBackground, hexToRgbNormalized } from '../components/chrome/SilkBackground';
import { ThemeProvider } from '../context/ThemeContext';

function createMockWebGLContext() {
  const uniform3f = vi.fn();
  const drawArrays = vi.fn();
  const viewport = vi.fn();

  return {
    VERTEX_SHADER: 35633,
    FRAGMENT_SHADER: 35632,
    COMPILE_STATUS: 35713,
    LINK_STATUS: 35714,
    ARRAY_BUFFER: 34962,
    STATIC_DRAW: 35044,
    FLOAT: 5126,
    TRIANGLES: 4,
    createShader: vi.fn(() => ({})),
    shaderSource: vi.fn(),
    compileShader: vi.fn(),
    getShaderParameter: vi.fn(() => true),
    deleteShader: vi.fn(),
    createProgram: vi.fn(() => ({})),
    attachShader: vi.fn(),
    linkProgram: vi.fn(),
    getProgramParameter: vi.fn(() => true),
    deleteProgram: vi.fn(),
    createBuffer: vi.fn(() => ({})),
    bindBuffer: vi.fn(),
    bufferData: vi.fn(),
    deleteBuffer: vi.fn(),
    getAttribLocation: vi.fn(() => 0),
    getUniformLocation: vi.fn(() => ({})),
    enableVertexAttribArray: vi.fn(),
    vertexAttribPointer: vi.fn(),
    useProgram: vi.fn(),
    uniform1f: vi.fn(),
    uniform2f: vi.fn(),
    uniform3f,
    viewport,
    drawArrays,
    isContextLost: vi.fn(() => false),
  };
}

function mockMatchMedia({
  finePointer,
  reducedMotion,
  mobileViewport = false,
}: {
  finePointer: boolean;
  reducedMotion: boolean;
  mobileViewport?: boolean;
}) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches:
        query === '(pointer: fine)'
          ? finePointer
          : query === '(prefers-reduced-motion: reduce)'
            ? reducedMotion
            : query === '(max-width: 767px)'
              ? mobileViewport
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

describe('SilkBackground (Pure WebGL2 Silk Shader)', () => {
  let hiddenValue = false;

  beforeEach(() => {
    hiddenValue = false;
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      get: () => hiddenValue,
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('falls back cleanly to CSS gradient when WebGL is unavailable in jsdom', () => {
    mockMatchMedia({ finePointer: true, reducedMotion: false });
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);

    const { container } = render(
      <ThemeProvider>
        <SilkBackground />
      </ThemeProvider>,
    );

    const wrapper = screen.getByTestId('silk-background');
    const silkLayer = wrapper.firstElementChild as HTMLElement;
    expect(silkLayer.style.filter).toBe('');
    expect(Number(silkLayer.style.opacity)).toBeCloseTo(0.44, 2);
    expect(container.querySelector('canvas')).toBeInTheDocument();
  });

  it('hexToRgbNormalized converts 6-digit and 3-digit hex codes', () => {
    expect(hexToRgbNormalized('#FF0000')).toEqual([1, 0, 0]);
    expect(hexToRgbNormalized('#0f0')).toEqual([0, 1, 0]);
    expect(hexToRgbNormalized('invalid')).toEqual([0.5, 0.5, 0.5]);
  });

  it('uses low-DPR blurred buffer (0.35 on desktop, 0.25 on mobile) for fast 24px global blur', () => {
    const gl = createMockWebGLContext();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      gl as unknown as RenderingContext,
    );
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 1);
    Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: 3 });
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1000 });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 800 });

    mockMatchMedia({ finePointer: true, reducedMotion: false });
    const { unmount } = render(
      <ThemeProvider>
        <SilkBackground />
      </ThemeProvider>,
    );
    expect(gl.viewport).toHaveBeenCalledWith(0, 0, 350, 280);
    unmount();

    mockMatchMedia({ finePointer: false, reducedMotion: false });
    render(
      <ThemeProvider>
        <SilkBackground />
      </ThemeProvider>,
    );
    expect(gl.viewport).toHaveBeenCalledWith(0, 0, 250, 200);
  });

  it('pauses RAF on visibilitychange when document.hidden is true and resumes when visible', () => {
    const gl = createMockWebGLContext();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      gl as unknown as RenderingContext,
    );
    mockMatchMedia({ finePointer: true, reducedMotion: false });

    const rafCallbacks: FrameRequestCallback[] = [];
    const rafSpy = vi
      .spyOn(window, 'requestAnimationFrame')
      .mockImplementation((cb) => {
        rafCallbacks.push(cb);
        return rafCallbacks.length;
      });
    const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

    render(
      <ThemeProvider>
        <SilkBackground />
      </ThemeProvider>,
    );

    expect(rafSpy).toHaveBeenCalled();

    hiddenValue = true;
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(cancelSpy).toHaveBeenCalled();

    const beforeResume = rafSpy.mock.calls.length;
    hiddenValue = false;
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(rafSpy.mock.calls.length).toBeGreaterThan(beforeResume);
  });

  it('renders a single static frame without scheduling RAF under prefers-reduced-motion: reduce', () => {
    const gl = createMockWebGLContext();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      gl as unknown as RenderingContext,
    );
    mockMatchMedia({ finePointer: true, reducedMotion: true });
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame');

    render(
      <ThemeProvider>
        <SilkBackground />
      </ThemeProvider>,
    );

    expect(gl.drawArrays).toHaveBeenCalledTimes(1);
    expect(rafSpy).not.toHaveBeenCalled();
  });

  it('skips WebGL context creation and omits <canvas> on < 768px mobile viewports', () => {
    mockMatchMedia({ finePointer: false, reducedMotion: false, mobileViewport: true });
    const getContextSpy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext');
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame');

    const { container } = render(
      <ThemeProvider>
        <SilkBackground />
      </ThemeProvider>,
    );

    expect(container.querySelector('canvas')).toBeNull();
    expect(getContextSpy).not.toHaveBeenCalled();
    expect(rafSpy).not.toHaveBeenCalled();
    const wrapper = screen.getByTestId('silk-background');
    const silkLayer = wrapper.firstElementChild as HTMLElement;
    expect(silkLayer.style.background).toContain('radial-gradient');
  });
});
