import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BirthdayCat } from '../components/birthday/BirthdayCat';
import { ThemeProvider } from '../context/ThemeContext';
import { STEAL_COOLDOWN_MS, canSteal } from '../services/catBehaviour';

describe('canSteal', () => {
  const ok = { roll: 0.1, now: STEAL_COOLDOWN_MS, lastStealAt: 0, overControl: false };
  it('respects chance, cooldown and controls', () => {
    expect(canSteal(ok)).toBe(true);
    expect(canSteal({ ...ok, roll: 0.9 })).toBe(false);
    expect(canSteal({ ...ok, now: 1000 })).toBe(false);
    expect(canSteal({ ...ok, overControl: true })).toBe(false);
  });
});

describe('BirthdayCat', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('naps, answers a tap, and can be hidden', () => {
    vi.useFakeTimers();
    render(
      <ThemeProvider>
        <BirthdayCat />
      </ThemeProvider>,
    );
    const cat = screen.getByTestId('birthday-cat');
    expect(cat.getAttribute('data-mood')).toBe('nap');

    fireEvent.click(screen.getByRole('button', { name: 'Pet the cat' }));
    expect(screen.getByRole('status').textContent).toBe('Happy birthday, Sipra!');
    act(() => void vi.advanceTimersByTime(3000));
    expect(cat.getAttribute('data-mood')).toBe('nap');

    fireEvent.click(screen.getByRole('button', { name: 'Hide the cat' }));
    expect(screen.queryByTestId('birthday-cat')).toBeNull();
  });
});
