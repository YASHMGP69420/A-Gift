import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SilkBackground, hexToRgbNormalized } from '../components/chrome/SilkBackground';
import { ThemeProvider } from '../context/ThemeContext';

function mockMatchMedia({
  reducedMotion = false,
}: {
  reducedMotion?: boolean;
}) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)' ? reducedMotion : false,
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

describe('SilkBackground (CSS Ambient + Birthday Collage Backdrop)', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('renders pure CSS gradient backdrop with zero WebGL <canvas>', () => {
    mockMatchMedia({ reducedMotion: false });
    const getContextSpy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext');

    const { container } = render(
      <ThemeProvider>
        <SilkBackground />
      </ThemeProvider>,
    );

    const wrapper = screen.getByTestId('silk-background');
    const silkLayer = wrapper.firstElementChild as HTMLElement;
    expect(container.querySelector('canvas')).toBeNull();
    expect(getContextSpy).not.toHaveBeenCalled();
    expect(silkLayer.style.background).toContain('radial-gradient');
    expect(Number(silkLayer.style.opacity)).toBeCloseTo(0.44, 2);
  });

  it('hexToRgbNormalized converts 6-digit and 3-digit hex codes', () => {
    expect(hexToRgbNormalized('#FF0000')).toEqual([1, 0, 0]);
    expect(hexToRgbNormalized('#0f0')).toEqual([0, 1, 0]);
    expect(hexToRgbNormalized('invalid')).toEqual([0.5, 0.5, 0.5]);
  });

  it('uses reduced opacity under prefers-reduced-motion: reduce', () => {
    mockMatchMedia({ reducedMotion: true });

    render(
      <ThemeProvider>
        <SilkBackground />
      </ThemeProvider>,
    );

    const wrapper = screen.getByTestId('silk-background');
    const silkLayer = wrapper.firstElementChild as HTMLElement;
    expect(Number(silkLayer.style.opacity)).toBeCloseTo(0.36, 2);
  });

  it('mounts the tilted Birthday collage backdrop only in Birthday Mode', () => {
    mockMatchMedia({ reducedMotion: false });

    const { rerender } = render(
      <ThemeProvider>
        <SilkBackground isBirthdayMode={false} />
      </ThemeProvider>,
    );
    expect(screen.queryByTestId('birthday-collage-backdrop')).toBeNull();

    rerender(
      <ThemeProvider>
        <SilkBackground isBirthdayMode />
      </ThemeProvider>,
    );
    expect(screen.getByTestId('birthday-collage-backdrop')).toBeInTheDocument();
  });
});
