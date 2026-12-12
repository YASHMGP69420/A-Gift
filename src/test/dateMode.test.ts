import { createElement } from 'react';
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ModeProvider, useMode } from '../context/ModeContext';
import {
  PREVIEW_STORAGE_KEY,
  detectEditorialMode,
  msUntilNextLocalMidnight,
} from '../services/dateMode';

function ModeProbe() {
  const { mode, setPreviewMode } = useMode();
  return createElement(
    'div',
    null,
    createElement('span', { 'data-testid': 'mode-value' }, mode),
    createElement(
      'button',
      { type: 'button', onClick: () => setPreviewMode('birthday') },
      'Go Birthday',
    ),
    createElement(
      'button',
      { type: 'button', onClick: () => setPreviewMode('regular') },
      'Go Regular',
    ),
  );
}

describe('detectEditorialMode', () => {
  it('returns "birthday" on local January 7 (0-indexed month 0)', () => {
    expect(detectEditorialMode(new Date(2026, 0, 7), '')).toBe('birthday');
  });

  it('returns "regular" on February 7 (guards against off-by-one month bug)', () => {
    expect(detectEditorialMode(new Date(2026, 1, 7), '')).toBe('regular');
  });

  it('returns "regular" on any other regular date', () => {
    expect(detectEditorialMode(new Date(2026, 5, 15), '')).toBe('regular');
  });

  it('applies strict ?preview= allow-list overrides and ignores invalid values', () => {
    expect(detectEditorialMode(new Date(2026, 5, 15), '?preview=birthday')).toBe('birthday');
    expect(detectEditorialMode(new Date(2026, 0, 7), '?preview=regular')).toBe('regular');
    expect(detectEditorialMode(new Date(2026, 5, 15), '?preview=invalid')).toBe('regular');
    expect(detectEditorialMode(new Date(2026, 0, 7), '?preview=invalid')).toBe('birthday');
  });

  it('uses storedPreview when ?preview= query param is absent, and lets ?preview= win', () => {
    expect(detectEditorialMode(new Date(2026, 5, 15), '', 'birthday')).toBe('birthday');
    expect(detectEditorialMode(new Date(2026, 0, 7), '', 'regular')).toBe('regular');
    expect(detectEditorialMode(new Date(2026, 5, 15), '?preview=regular', 'birthday')).toBe('regular');
  });

  it('computes milliseconds until 50ms past next local midnight', () => {
    const almostMidnight = new Date(2026, 0, 6, 23, 59, 30, 0);
    expect(msUntilNextLocalMidnight(almostMidnight)).toBe(30050);
  });
});

describe('ModeProvider persistence, popstate, and midnight rollover', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    window.history.replaceState(null, '', '/');
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    window.sessionStorage.clear();
    window.history.replaceState(null, '', '/');
  });

  it('persists preview mode in sessionStorage across mounts without URL param', () => {
    const { unmount } = render(
      createElement(ModeProvider, null, createElement(ModeProbe)),
    );

    act(() => {
      screen.getByRole('button', { name: 'Go Birthday' }).click();
    });

    expect(window.sessionStorage.getItem(PREVIEW_STORAGE_KEY)).toBe('birthday');
    unmount();

    // Simulate reload with no ?preview= query param
    window.history.replaceState(null, '', '/');
    render(createElement(ModeProvider, null, createElement(ModeProbe)));

    expect(screen.getByTestId('mode-value')).toHaveTextContent('birthday');
  });

  it('syncs mode on browser popstate', () => {
    render(createElement(ModeProvider, null, createElement(ModeProbe)));

    expect(screen.getByTestId('mode-value')).toHaveTextContent('regular');

    act(() => {
      window.history.replaceState(null, '', '/?preview=birthday');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });

    expect(screen.getByTestId('mode-value')).toHaveTextContent('birthday');

    act(() => {
      window.history.replaceState(null, '', '/');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });

    expect(screen.getByTestId('mode-value')).toHaveTextContent('regular');
  });

  it('auto-switches into Birthday Mode at local midnight rollover into Jan 7', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 6, 23, 59, 58, 0));

    render(createElement(ModeProvider, null, createElement(ModeProbe)));

    expect(screen.getByTestId('mode-value')).toHaveTextContent('regular');

    act(() => {
      vi.advanceTimersByTime(2100);
    });

    expect(screen.getByTestId('mode-value')).toHaveTextContent('birthday');
  });
});
