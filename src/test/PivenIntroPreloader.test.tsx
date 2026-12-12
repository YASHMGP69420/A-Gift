import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  INTRO_STORAGE_KEY,
  PivenIntroPreloader,
} from '../components/chrome/PivenIntroPreloader';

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

describe('PivenIntroPreloader', () => {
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

  it('renders SVG goo filter, CRT vignette, and Sipra Mohanty intro on first session visit', () => {
    const onComplete = vi.fn();
    render(<PivenIntroPreloader onComplete={onComplete} />);

    expect(screen.getByTestId('piven-intro-preloader')).toBeInTheDocument();
    expect(screen.getByTestId('piven-crt-vignette')).toBeInTheDocument();
    expect(document.getElementById('piven-goo')).toBeInTheDocument();
    expect(screen.getByText(/Sipra/i)).toBeInTheDocument();
    expect(screen.queryByText(/DEVELOPING/i)).not.toBeInTheDocument();
    expect(onComplete).not.toHaveBeenCalled();

    // Advance through particle/develop phase (2450ms) then exit fade (650ms)
    act(() => {
      vi.advanceTimersByTime(2500);
    });
    act(() => {
      vi.advanceTimersByTime(700);
    });

    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(window.sessionStorage.getItem(INTRO_STORAGE_KEY)).toBe('1');
    expect(screen.queryByTestId('piven-intro-preloader')).not.toBeInTheDocument();
  });

  it('skips immediately when sessionStorage already marks the intro as seen', () => {
    window.sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
    const onComplete = vi.fn();

    render(<PivenIntroPreloader onComplete={onComplete} />);

    expect(screen.queryByTestId('piven-intro-preloader')).not.toBeInTheDocument();
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('skips immediately when prefers-reduced-motion is reduce', () => {
    mockReducedMotion(true);
    const onComplete = vi.fn();

    render(<PivenIntroPreloader onComplete={onComplete} />);

    expect(screen.queryByTestId('piven-intro-preloader')).not.toBeInTheDocument();
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('skips on click or Escape key and persists sessionStorage flag', () => {
    const onComplete = vi.fn();
    render(<PivenIntroPreloader onComplete={onComplete} />);

    fireEvent.keyDown(window, { key: 'Escape' });

    act(() => {
      vi.advanceTimersByTime(700);
    });

    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(window.sessionStorage.getItem(INTRO_STORAGE_KEY)).toBe('1');
    expect(screen.queryByTestId('piven-intro-preloader')).not.toBeInTheDocument();
  });
});
