import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BirthdayCat } from '../components/birthday/BirthdayCat';
import { ThemeProvider } from '../context/ThemeContext';
import {
  BELLY_MESSAGE,
  FOLLOW_MAX_LEFT_PX,
  HOLD_BELLY_MS,
  IDLE_MOODS,
  PERSONALITIES,
  STEAL_COOLDOWN_MS,
  SULK_MS,
  SULK_TAPS,
  canSteal,
  clampFollowOffset,
  isBirthdayDay,
  msUntilNextMidnight,
  nextIdleChainStep,
  pickNextIdle,
  pickPersonality,
  pickWanderX,
  poseForMood,
  wallClimbHeightPx,
  wanderDurationMs,
  wanderIntervalMs,
} from '../services/catBehaviour';

describe('catBehaviour rules', () => {
  const ok = { roll: 0.1, now: STEAL_COOLDOWN_MS, lastStealAt: 0, overControl: false };

  it('respects chance, cooldown and controls for cursor stealing', () => {
    expect(canSteal(ok)).toBe(true);
    expect(canSteal({ ...ok, roll: 0.9 })).toBe(false);
    expect(canSteal({ ...ok, now: 1000 })).toBe(false);
    expect(canSteal({ ...ok, overControl: true })).toBe(false);
  });

  it('never repeats the same idle mood twice in a row', () => {
    for (const prev of IDLE_MOODS) {
      expect(pickNextIdle(prev, 0)).not.toBe(prev);
      expect(pickNextIdle(prev, 0.5)).not.toBe(prev);
      expect(pickNextIdle(prev, 0.99)).not.toBe(prev);
    }
  });

  it('detects Sipra’s birthday (7 January)', () => {
    expect(isBirthdayDay(new Date(2027, 0, 7, 0, 1))).toBe(true);
    expect(isBirthdayDay(new Date(2027, 0, 6, 23, 59))).toBe(false);
  });

  it('maps new moods, personalities, idle chains, follow clamp, and midnight rollover', () => {
    expect(poseForMood('loaf')).toBe('loaf');
    expect(poseForMood('yawn')).toBe('yawn');
    expect(poseForMood('chase-tail')).toBe('chase-tail');
    expect(poseForMood('chomp')).toBe('chomp');
    expect(poseForMood('alert')).toBe('sit');

    expect(PERSONALITIES).toContain(pickPersonality(0.2));
    for (const p of PERSONALITIES) {
      for (const prev of IDLE_MOODS) {
        expect(pickNextIdle(prev, 0.4, p)).not.toBe(prev);
      }
    }

    expect(nextIdleChainStep('watch')).toBe('groom');
    expect(nextIdleChainStep('groom')).toBe('loaf');
    expect(nextIdleChainStep('loaf')).toBe('nap');
    expect(clampFollowOffset(-999)).toBe(-FOLLOW_MAX_LEFT_PX);
    expect(clampFollowOffset(50)).toBe(0);
    expect(msUntilNextMidnight(new Date(2027, 0, 6, 23, 59, 0))).toBeGreaterThan(59_000);
  });

  it('picks bounded wander positions outside the Dock zone with calm durations', () => {
    const x = pickWanderX({
      viewportWidth: 1280,
      catWidth: 112,
      rightInset: 22,
      dockLeft: 440,
      dockRight: 840,
      currentX: 0,
      roll: 0.1,
    });
    expect(x).toBeLessThanOrEqual(0);
    // Home left is 1146; stopping on the left side puts cat right edge <= 440 - 14.
    const catLeft = 1146 + x;
    const catRight = catLeft + 112;
    const clearsDock = catRight <= 440 - 10 || catLeft >= 840 + 10;
    expect(clearsDock).toBe(true);
    expect(wanderDurationMs(400)).toBeGreaterThanOrEqual(1_200);
    expect(wanderDurationMs(400)).toBeLessThanOrEqual(4_800);
    expect(wanderIntervalMs('playful', 0.5)).toBeLessThan(wanderIntervalMs('sleepy', 0.5));
  });

  it('maps vscode-pets wallclimb, fall, land, and swipe states cleanly', () => {
    expect(poseForMood('wallclimb')).toBe('run');
    expect(poseForMood('fall')).toBe('jump');
    expect(poseForMood('land')).toBe('crouch');
    expect(poseForMood('swipe')).toBe('paw');
    const h = wallClimbHeightPx(900, 0.5);
    expect(h).toBeGreaterThanOrEqual(80);
    expect(h).toBeLessThanOrEqual(250);
  });
});

describe('BirthdayCat', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('naps, picks a random coat, answers a tap, and omits hide/reset controls', () => {
    vi.useFakeTimers();
    render(
      <ThemeProvider>
        <BirthdayCat />
      </ThemeProvider>,
    );
    const cat = screen.getByTestId('birthday-cat');
    expect(cat.getAttribute('data-mood')).toBe('nap');
    expect(['white', 'ginger', 'gray', 'black']).toContain(cat.getAttribute('data-coat'));

    fireEvent.click(screen.getByRole('button', { name: 'Pet the cat' }));
    expect(screen.getByRole('status').textContent).toBe('Happy birthday, Sipra!');
    act(() => void vi.advanceTimersByTime(3000));
    expect(cat.getAttribute('data-mood')).toBe('nap');

    expect(screen.queryByRole('button', { name: 'Hide the cat' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Change cat coat' })).toBeNull();
  });

  it('keeps belly mood after hold-and-click release', () => {
    vi.useFakeTimers();
    render(
      <ThemeProvider>
        <BirthdayCat />
      </ThemeProvider>,
    );
    const btn = screen.getByRole('button', { name: 'Pet the cat' });
    fireEvent.pointerDown(btn);
    act(() => void vi.advanceTimersByTime(HOLD_BELLY_MS));
    fireEvent.pointerUp(btn);
    fireEvent.click(btn);
    expect(screen.getByTestId('birthday-cat').getAttribute('data-mood')).toBe('belly');
    expect(screen.getByRole('status').textContent).toBe(BELLY_MESSAGE);
  });

  it('sulks after 5 fast taps and cools off', () => {
    vi.useFakeTimers();
    render(
      <ThemeProvider>
        <BirthdayCat />
      </ThemeProvider>,
    );
    const btn = screen.getByRole('button', { name: 'Pet the cat' });
    for (let i = 0; i < SULK_TAPS; i++) {
      fireEvent.click(btn);
    }
    expect(screen.getByTestId('birthday-cat').getAttribute('data-mood')).toBe('offended');
    expect(screen.getByRole('status').textContent).toBe('Hmph.');

    act(() => void vi.advanceTimersByTime(SULK_MS));
    expect(screen.getByTestId('birthday-cat').getAttribute('data-mood')).toBe('nap');
  });

  it('uses portfolio-friendly copy in regular mode', () => {
    vi.useFakeTimers();
    render(
      <ThemeProvider>
        <BirthdayCat mode="regular" />
      </ThemeProvider>,
    );
    const cat = screen.getByTestId('birthday-cat');
    expect(cat.getAttribute('data-mode')).toBe('regular');
    fireEvent.click(screen.getByRole('button', { name: 'Pet the cat' }));
    expect(screen.getByRole('status').textContent).toBe('Meow.');
    expect(screen.queryByRole('button', { name: 'Open birthday gift' })).toBeNull();
  });
});
