import { cleanup, render, screen, act } from '@testing-library/react';
import { StrictMode, type ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => {
  const lenisInstance = {
    on: vi.fn(),
    off: vi.fn(),
    raf: vi.fn(),
    stop: vi.fn(),
    start: vi.fn(),
  };
  const tickerAdd = vi.fn();
  const tickerRemove = vi.fn();
  const tickerLagSmoothing = vi.fn();
  const scrollTriggerUpdate = vi.fn();
  const scrollTriggerRefresh = vi.fn();
  const reactLenisPropsSpy = vi.fn();

  return {
    lenisInstance,
    tickerAdd,
    tickerRemove,
    tickerLagSmoothing,
    scrollTriggerUpdate,
    scrollTriggerRefresh,
    reactLenisPropsSpy,
  };
});

vi.mock('gsap', () => ({
  default: {
    registerPlugin: vi.fn(),
    ticker: {
      add: mocks.tickerAdd,
      remove: mocks.tickerRemove,
      lagSmoothing: mocks.tickerLagSmoothing,
    },
  },
}));

vi.mock('gsap/ScrollTrigger', () => ({
  ScrollTrigger: {
    update: mocks.scrollTriggerUpdate,
    refresh: mocks.scrollTriggerRefresh,
    config: vi.fn(),
  },
}));

vi.mock('lenis/react', async () => {
  const React = await import('react');
  const ReactLenis = React.forwardRef(function MockReactLenis(
    props: { children?: ReactNode; root?: boolean; options?: Record<string, unknown> },
    ref: React.ForwardedRef<{ lenis?: typeof mocks.lenisInstance; wrapper: null; content: null }>,
  ) {
    mocks.reactLenisPropsSpy({ root: props.root, options: props.options });
    React.useImperativeHandle(ref, () => ({
      wrapper: null,
      content: null,
      lenis: mocks.lenisInstance,
    }));
    return <div data-testid="react-lenis">{props.children}</div>;
  });
  return { ReactLenis };
});

import { ThemeProvider } from '../context/ThemeContext';
import { MotionProvider, useMotion } from '../context/MotionContext';

function MotionProbe() {
  const { isSmoothScrollEnabled, stopScroll, startScroll } = useMotion();
  return (
    <div>
      <span data-testid="smooth-flag">{String(isSmoothScrollEnabled)}</span>
      <button type="button" onClick={stopScroll}>
        stop
      </button>
      <button type="button" onClick={startScroll}>
        start
      </button>
    </div>
  );
}

function mockMatchMedia(options: { finePointer: boolean; reducedMotion: boolean }) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches:
        query === '(pointer: fine)'
          ? options.finePointer
          : query === '(prefers-reduced-motion: reduce)'
            ? options.reducedMotion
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

describe('MotionContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('mounts ReactLenis with autoRaf=false and lerp=0.08 on fine-pointer desktops when reduced motion is off', () => {
    mockMatchMedia({ finePointer: true, reducedMotion: false });

    render(
      <ThemeProvider>
        <MotionProvider>
          <MotionProbe />
        </MotionProvider>
      </ThemeProvider>,
    );

    expect(screen.getByTestId('react-lenis')).toBeInTheDocument();
    expect(screen.getByTestId('smooth-flag')).toHaveTextContent('true');
    expect(mocks.reactLenisPropsSpy).toHaveBeenCalledWith({
      root: true,
      options: {
        autoRaf: false,
        lerp: 0.085,
        wheelMultiplier: 1,
        smoothWheel: true,
      },
    });
    expect(mocks.tickerLagSmoothing).toHaveBeenCalledWith(0);
    expect(mocks.lenisInstance.on).toHaveBeenCalledWith(
      'scroll',
      mocks.scrollTriggerUpdate,
    );

    // stopScroll / startScroll forward to Lenis instance
    act(() => {
      screen.getByText('stop').click();
      screen.getByText('start').click();
    });
    expect(mocks.lenisInstance.stop).toHaveBeenCalledTimes(1);
    expect(mocks.lenisInstance.start).toHaveBeenCalledTimes(1);
  });

  it('skips ReactLenis on coarse pointers while keeping stopScroll and startScroll no-op safe', () => {
    mockMatchMedia({ finePointer: false, reducedMotion: false });

    render(
      <ThemeProvider>
        <MotionProvider>
          <MotionProbe />
        </MotionProvider>
      </ThemeProvider>,
    );

    expect(screen.queryByTestId('react-lenis')).not.toBeInTheDocument();
    expect(screen.getByTestId('smooth-flag')).toHaveTextContent('false');
    expect(mocks.tickerAdd).not.toHaveBeenCalled();

    expect(() => {
      screen.getByText('stop').click();
      screen.getByText('start').click();
    }).not.toThrow();
  });

  it('skips ReactLenis when prefers-reduced-motion: reduce is active', () => {
    mockMatchMedia({ finePointer: true, reducedMotion: true });

    render(
      <ThemeProvider>
        <MotionProvider>
          <MotionProbe />
        </MotionProvider>
      </ThemeProvider>,
    );

    expect(screen.queryByTestId('react-lenis')).not.toBeInTheDocument();
    expect(screen.getByTestId('smooth-flag')).toHaveTextContent('false');
    expect(mocks.tickerAdd).not.toHaveBeenCalled();
  });

  it('removes the exact gsap.ticker callback and lenis scroll listener on unmount in StrictMode', () => {
    mockMatchMedia({ finePointer: true, reducedMotion: false });

    const { unmount } = render(
      <StrictMode>
        <ThemeProvider>
          <MotionProvider>
            <MotionProbe />
          </MotionProvider>
        </ThemeProvider>
      </StrictMode>,
    );

    unmount();

    expect(mocks.tickerAdd.mock.calls.length).toBeGreaterThanOrEqual(1);
    expect(mocks.tickerRemove.mock.calls.length).toBe(mocks.tickerAdd.mock.calls.length);
    for (let i = 0; i < mocks.tickerAdd.mock.calls.length; i += 1) {
      expect(mocks.tickerRemove.mock.calls[i][0]).toBe(
        mocks.tickerAdd.mock.calls[i][0],
      );
    }
    expect(mocks.lenisInstance.off).toHaveBeenCalledWith(
      'scroll',
      mocks.scrollTriggerUpdate,
    );
  });
});
