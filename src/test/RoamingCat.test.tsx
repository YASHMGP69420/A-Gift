import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RoamingCat } from '../components/birthday/RoamingCat';

describe('RoamingCat', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('naps on a spot, stretches, then runs off', () => {
    vi.useFakeTimers();
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(
      { top: 300, left: 100, width: 200, height: 40 } as DOMRect,
    );
    render(
      <>
        <main>
          <section id="wish">
            <h2>Make a wish</h2>
          </section>
        </main>
        <RoamingCat />
      </>,
    );
    expect(screen.queryByTestId('roaming-cat')).toBeNull();
    act(() => void vi.advanceTimersByTime(2500));
    const cat = screen.getByTestId('roaming-cat');
    expect(cat.getAttribute('data-state')).toBe('nap');

    fireEvent.click(cat);
    expect(cat.getAttribute('data-state')).toBe('stretch');
    act(() => void vi.advanceTimersByTime(500));
    fireEvent.click(cat);
    expect(cat.getAttribute('data-state')).toBe('flee');
    act(() => void vi.advanceTimersByTime(700));
    expect(screen.queryByTestId('roaming-cat')).toBeNull();
  });
});
