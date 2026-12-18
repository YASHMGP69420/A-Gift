import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  GooeyPreloader,
  INTRO_STORAGE_KEY,
} from '../components/chrome/GooeyPreloader';

function mockReducedMotion(matches: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query.includes('prefers-reduced-motion') ? matches : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

describe('GooeyPreloader', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    window.sessionStorage.clear();
    mockReducedMotion(false);
    window.history.replaceState(null, '', '/');
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    window.sessionStorage.clear();
  });

  it('renders SVG goo filter, rolling counter, and SM mark on first session visit', () => {
    const onComplete = vi.fn();
    render(<GooeyPreloader onComplete={onComplete} />);

    expect(screen.getByTestId('gooey-preloader')).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'Loading the page' })).toBeInTheDocument();
    expect(screen.getByTestId('gooey-mark')).toBeInTheDocument();
    expect(onComplete).not.toHaveBeenCalled();
  });

  it('skips immediately when sessionStorage already marks the intro as seen', () => {
    window.sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
    const onComplete = vi.fn();

    render(<GooeyPreloader onComplete={onComplete} />);

    expect(screen.queryByTestId('gooey-preloader')).not.toBeInTheDocument();
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('skips immediately when prefers-reduced-motion is reduce', () => {
    mockReducedMotion(true);
    const onComplete = vi.fn();

    render(<GooeyPreloader onComplete={onComplete} />);

    expect(screen.queryByTestId('gooey-preloader')).not.toBeInTheDocument();
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('skips on Escape key or Skip button and persists sessionStorage flag', () => {
    const onComplete = vi.fn();
    render(<GooeyPreloader onComplete={onComplete} />);

    act(() => {
      fireEvent.keyDown(window, { key: 'Escape' });
    });

    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(window.sessionStorage.getItem(INTRO_STORAGE_KEY)).toBe('1');
    expect(screen.queryByTestId('gooey-preloader')).not.toBeInTheDocument();
  });

  it('accepts getWarmupProgress callback without stalling skip or render', async () => {
    const { warmShowcaseAssets } = await import('../services/preloadWarmup');
    const warmup = warmShowcaseAssets({
      preloadBirthday: () => Promise.resolve(),
      maxWaitMs: 50,
    });
    expect(warmup.getProgress()).toBeGreaterThanOrEqual(0);
    expect(warmup.getProgress()).toBeLessThanOrEqual(1);

    const onComplete = vi.fn();

    render(
      <GooeyPreloader
        getWarmupProgress={warmup.getProgress}
        onComplete={onComplete}
      />,
    );

    expect(screen.getByTestId('gooey-preloader')).toBeInTheDocument();

    act(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Skip intro preloader' }));
    });

    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});
